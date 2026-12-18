import { z } from 'zod';
import { createContextWindow, ContextWindowError } from './context-window.js';
import { readCompaction, setCompaction } from './compaction-policy.js';
import { fitsBudget } from './compaction-threshold.js';
import { preferenceKey, registerNewSessionDefaults } from './preferences.js';
import {
  ACCELERATION_HEADER, ACCELERATION_MODEL_HEADER, accelerationSessionKey,
  registerNewSessionAcceleration, withAccelerationFetch,
} from './acceleration.js';

export const inject = ['connection', 'agents', 'llm', 'settings', 'configEditor', 'storageDomain'];
const path = '/api/local-composer-sliders';
const identifier = z.string().min(1).max(512);
const route = { provider: identifier, model: identifier };
const favoriteEntry = z.object(route);
const common = { sessionId: identifier, ...route };
const accelerationTier = z.enum(['fast', 'ultrafast']);
const requestSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('read'), ...common }),
  z.object({ action: z.literal('context'), ...common, window: z.number().int().positive().nullable() }),
  z.object({ action: z.literal('output'), ...common, maxTokens: z.number().int().positive().nullable() }),
  z.object({ action: z.literal('threshold'), ...common, ratio: z.number().gt(0).lte(1), expectedRatio: z.number().gt(0).lte(1) }),
  z.object({ action: z.literal('rememberEffort'), ...common, effort: identifier.nullable() }),
  z.object({ action: z.literal('acceleration'), ...common, tier: accelerationTier.nullable() }),
  z.object({ action: z.literal('rememberTeam'), sessionId: identifier, enabled: z.boolean() }),
  z.object({ action: z.literal('favorites') }),
  z.object({ action: z.literal('rememberFavorites'), favorites: z.array(favoriteEntry) }),
]);

export async function apply(ctx) {
  const domain = await ctx.storageDomain.open({
    // Keep the inert `fast` table so media written by the removed Fast-mode
    // release still opens; the current feature uses `acceleration` instead.
    name: 'local_composer_sliders', version: 3, compatibleVersions: [1, 2],
    tables: {
      effort: { valueSchema: identifier },
      fast: { valueSchema: z.boolean() },
      acceleration: { valueSchema: accelerationTier },
      session_acceleration: { valueSchema: accelerationTier },
      team: { valueSchema: z.boolean() },
      baseline: { valueSchema: z.record(z.string(), z.json()) },
    },
  });
  ctx.effect(() => () => domain.close());
  const favoritesDomain = await ctx.storageDomain.open({
    name: 'local_model_favorites', version: 1,
    tables: { favorites: { valueSchema: z.array(favoriteEntry) } },
  });
  ctx.effect(() => () => favoritesDomain.close());
  const effort = domain.table('effort');
  const acceleration = domain.table('acceleration');
  const sessionAcceleration = domain.table('session_acceleration');
  const team = domain.table('team');
  const baseline = domain.table('baseline');
  const favorites = favoritesDomain.table('favorites');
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
    const usable = (window, output) => fitsBudget(window, explicit ?? output, compaction.active)
      && fitsBudget(window, output, compaction.next);
    if (input?.action === 'context') await contextWindow.set(provider, model, input.window, usable);
    if (input?.action === 'output') await outputLimit.set(provider, model, input.maxTokens, usable);
    const [context, output] = await Promise.all([
      contextWindow.read(provider, model, usable), outputLimit.read(provider, model, usable),
    ]);
    const configuredOutput = output.current ?? (context.current !== null ? 0 : null);
    const validRatio = policy => context.current !== null && configuredOutput !== null && fitsBudget(context.current, configuredOutput, policy);
    if (input?.action === 'threshold') {
      await setCompaction(ctx, agent, provider, model, input.ratio, input.expectedRatio, validRatio);
      return readLimits(agent, provider, model);
    }
    return { context, output: { ...output, effective: explicit ?? configuredOutput, hasSessionOverride: explicit !== undefined },
      compaction: { ...compaction, choices: compaction.choices.filter(ratio => validRatio({ ...compaction.next, ratio })) } };
  };

  registerNewSessionDefaults(ctx, { effort, team });
  registerNewSessionAcceleration(ctx, { preferences: acceleration, sessions: sessionAcceleration });

  ctx.effect(() => {
    const originalFetch = globalThis.fetch;
    const accelerationFetch = withAccelerationFetch(originalFetch);
    globalThis.fetch = accelerationFetch;
    return () => { if (globalThis.fetch === accelerationFetch) globalThis.fetch = originalFetch; };
  });
  ctx.on('llm-pi-ai/request-headers', (request, headers, next) => {
    const preparedHeaders = next();
    preparedHeaders.delete(ACCELERATION_HEADER);
    preparedHeaders.delete(ACCELERATION_MODEL_HEADER);
    const tier = request.sessionId
      && sessionAcceleration.get(accelerationSessionKey(request.sessionId, request.provider, request.model));
    if (tier) {
      try {
        preparedHeaders.set(ACCELERATION_HEADER, tier);
        preparedHeaders.set(ACCELERATION_MODEL_HEADER, request.model);
      } catch {
        preparedHeaders.delete(ACCELERATION_HEADER);
        preparedHeaders.delete(ACCELERATION_MODEL_HEADER);
      }
    }
    return preparedHeaders;
  });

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
        if (input.action === 'favorites') return json({ favorites: favorites.get('default') ?? [] });
        if (input.action === 'rememberFavorites') {
          if (input.favorites.length === 0) await favorites.delete('default');
          else await favorites.put('default', input.favorites);
          return json({});
        }
        const { provider, model } = input;
        const key = preferenceKey(provider, model);
        const agent = ctx.agents.get(input.sessionId);
        if (input.action === 'read') {
          return json({ ...await readLimits(agent, provider, model),
            effort: effort.get(key) ?? null,
            acceleration: sessionAcceleration.get(accelerationSessionKey(input.sessionId, provider, model)) ?? null,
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
        if (input.action === 'acceleration') {
          const live = agent?.model.current();
          if (live?.provider !== provider || live?.model !== model) {
            return json({ error: 'The acceleration tier did not match the current model.' }, 409);
          }
          const sessionKey = accelerationSessionKey(input.sessionId, provider, model);
          if (input.tier === null) {
            await acceleration.delete(key);
            await sessionAcceleration.delete(sessionKey);
          } else {
            await acceleration.put(key, input.tier);
            await sessionAcceleration.put(sessionKey, input.tier);
          }
          return json({ acceleration: input.tier });
        }
        const live = agent?.model.current();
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
