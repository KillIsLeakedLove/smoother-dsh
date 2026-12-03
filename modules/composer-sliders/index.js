import { z } from 'zod';
import { createContextWindow, ContextWindowError } from './context-window.js';
import { pressureThreshold, readCompaction, setCompaction } from './compaction-policy.js';
import { preferenceKey, registerNewSessionDefaults } from './preferences.js';
import { FAST_MODE_HEADER, isGptModel, withFastModeFetch } from './fast-mode.js';

export const inject = ['connection', 'agents', 'llm', 'settings', 'configEditor', 'storageDomain'];
const path = '/api/local-composer-sliders';
const identifier = z.string().min(1).max(512);
const route = { provider: identifier, model: identifier };
const common = { sessionId: identifier, ...route };
const requestSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('read'), ...common }),
  z.object({ action: z.literal('context'), ...common, window: z.number().int().positive().nullable(), expectedCurrent: z.number().int().positive() }),
  z.object({ action: z.literal('output'), ...common, maxTokens: z.number().int().positive().nullable(), expectedCurrent: z.number().int().positive() }),
  z.object({ action: z.literal('threshold'), ...common, ratio: z.number().gt(0).lte(1), expectedRatio: z.number().gt(0).lte(1) }),
  z.object({ action: z.literal('rememberEffort'), ...common, effort: identifier.nullable() }),
  z.object({ action: z.literal('rememberFast'), ...common, enabled: z.boolean() }),
  z.object({ action: z.literal('rememberTeam'), sessionId: identifier, enabled: z.boolean() }),
]);

export async function apply(ctx) {
  const domain = await ctx.storageDomain.open({
    name: 'local_composer_sliders', version: 2, compatibleVersions: [1],
    tables: {
      effort: { valueSchema: identifier },
      fast: { valueSchema: z.boolean() },
      team: { valueSchema: z.boolean() },
      baseline: { valueSchema: z.record(z.string(), z.json()) },
    },
  });
  ctx.effect(() => () => domain.close());
  const effort = domain.table('effort');
  const team = domain.table('team');
  const baseline = domain.table('baseline');
  const fast = domain.table('fast');
  const fastKey = (sessionId, provider, model) => JSON.stringify([sessionId, provider, model]);

  ctx.effect(() => {
    const originalFetch = globalThis.fetch;
    const fastFetch = withFastModeFetch(originalFetch);
    globalThis.fetch = fastFetch;
    return () => { if (globalThis.fetch === fastFetch) globalThis.fetch = originalFetch; };
  });
  ctx.on('llm-pi-ai/request-headers', (request, headers, next) => {
    const preparedHeaders = next();
    preparedHeaders.delete(FAST_MODE_HEADER);
    if (request.sessionId && isGptModel(request.model)
      && fast.get(fastKey(request.sessionId, request.provider, request.model)) === true) {
      preparedHeaders.set(FAST_MODE_HEADER, request.model);
    }
    return preparedHeaders;
  });
  const outputKey = (provider, model) => JSON.stringify([provider, model, 'output']);
  const limitControl = (field, keyFor, siblingKey) => createContextWindow(ctx,
    (provider, model) => baseline.get(keyFor(provider, model)),
    (provider, model, value) => value === null
      ? baseline.delete(keyFor(provider, model))
      : baseline.put(keyFor(provider, model), value),
    field,
    (provider, model) => baseline.get(siblingKey(provider, model)),
  );
  const contextWindow = limitControl('contextWindow', preferenceKey, outputKey);
  const outputLimit = limitControl('maxTokens', outputKey, preferenceKey);
  let modelWrites = Promise.resolve();
  const saveModel = work => {
    const next = modelWrites.then(work);
    modelWrites = next.catch(() => {});
    return next;
  };
  const readLimits = async (agent, provider, model, input) => {
    const compaction = readCompaction(ctx, agent, provider, model);
    const explicit = agent?.options?.maxTokens;
    const fits = (window, output, policy) => window > output
      && (!policy?.auto || pressureThreshold(window, output, policy) !== null);
    const usable = (window, output) => fits(window, explicit ?? output, compaction.active)
      && fits(window, output, compaction.next);
    if (input?.action === 'context') await contextWindow.set(provider, model, input.window, input.expectedCurrent, usable);
    if (input?.action === 'output') await outputLimit.set(provider, model, input.maxTokens, input.expectedCurrent, usable);
    const [context, output] = await Promise.all([
      contextWindow.read(provider, model, usable), outputLimit.read(provider, model, usable),
    ]);
    const configuredOutput = output.current ?? (context.current !== null ? 0 : null);
    const validRatio = policy => context.current !== null && configuredOutput !== null && fits(context.current, configuredOutput, policy);
    if (input?.action === 'threshold') {
      await setCompaction(ctx, agent, provider, model, input.ratio, input.expectedRatio, validRatio);
      return readLimits(agent, provider, model);
    }
    return { context, output: { ...output, effective: explicit ?? configuredOutput, hasSessionOverride: explicit !== undefined },
      compaction: { ...compaction, choices: compaction.choices.filter(ratio => validRatio({ ...compaction.next, ratio })) } };
  };

  registerNewSessionDefaults(ctx, { effort, team });

  const json = (body, status = 200) => Response.json(body, {
    status, headers: { 'Cache-Control': 'no-store' },
  });
  ctx.effect(() => ctx.connection.fetch.register({
    path, methods: ['POST'], requestBody: 'buffered',
    async fetch(request) {
      if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
        return json({ error: 'Expected a JSON request.' }, 415);
      }
      const parsed = requestSchema.safeParse(await request.json().catch(() => undefined));
      if (!parsed.success) return json({ error: 'Invalid composer settings request.' }, 400);
      const input = parsed.data;
      try {
        if (input.action === 'rememberTeam') {
          const agent = ctx.agents.get(input.sessionId);
          const teams = agent?.ctx.get('agentTeams');
          if (!agent || !teams || agent.session.header.origin === 'subagent' || teams.isEnabled(agent) !== input.enabled) {
            return json({ error: 'The Team mode did not match the current session.' }, 409);
          }
          await team.put('default', input.enabled);
          return json({});
        }
        const { provider, model } = input;
        const key = preferenceKey(provider, model);
        const agent = ctx.agents.get(input.sessionId);
        if (input.action === 'read') {
          return json({ ...await readLimits(agent, provider, model),
            effort: effort.get(key) ?? null, fast: fast.get(fastKey(input.sessionId, provider, model)) === true,
            teamDefault: team.get('default') ?? null });
        }
        if (input.action === 'context' || input.action === 'output' || input.action === 'threshold') {
          return await saveModel(async () => {
            const currentAgent = ctx.agents.get(input.sessionId);
            const live = currentAgent?.model.current();
            if (live?.provider !== provider || live?.model !== model) {
              return json({ error: 'Model settings no longer match the selected session.' }, 409);
            }
            return json(await readLimits(currentAgent, provider, model, input));
          });
        }
        const live = agent?.model.current();
        if (input.action === 'rememberFast') {
          if (live?.provider !== provider || live?.model !== model || (input.enabled && !isGptModel(model))) {
            return json({ error: 'Fast mode did not match the current GPT model.' }, 409);
          }
          const modelKey = fastKey(input.sessionId, provider, model);
          if (input.enabled) await fast.put(modelKey, true);
          else await fast.delete(modelKey);
          return json({});
        }
        if (live?.provider !== provider || live?.model !== model || (live.reasoningEffort ?? null) !== input.effort) {
          return json({ error: 'The reasoning level did not match the current session.' }, 409);
        }
        if (input.effort === null) await effort.delete(key);
        else await effort.put(key, input.effort);
        return json({});
      } catch (error) {
        if (error instanceof ContextWindowError) return json({ error: error.message }, 409);
        ctx.logger.warn(`Composer sliders: ${input.action} failed.`);
        return json({ error: 'DSH could not read or save the requested composer setting.' }, 500);
      }
    },
  }));
}
