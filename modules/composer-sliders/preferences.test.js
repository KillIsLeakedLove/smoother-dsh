import test from 'node:test';
import assert from 'node:assert/strict';
import { apply } from './host.js';
import { preferenceKey, registerNewSessionDefaults } from './preferences.js';

function fixture({ source = 'startup', origin, isSeeded, signal, savedEffort = 'high', fail } = {}) {
  const selected = { provider: 'gateway', model: 'reasoner', reasoningEffort: 'low' };
  const effects = [];
  const handlers = [];
  const warnings = [];
  const teams = {
    isEnabled: () => true,
    async setEnabled(_agent, enabled) {
      if (fail === 'team') throw new Error('session flush failed');
      effects.push(['team', enabled]);
    },
  };
  const agent = {
    ctx: { get: name => name === 'agentTeams' ? teams : undefined },
    session: { header: { origin, isSeeded } },
    model: { current: () => selected, select: value => effects.push(['reasoning', value]) },
  };
  const ctx = {
    llm: { resolveModelInfo: async () => {
      if (fail === 'reasoning') throw new Error('model lost');
      return { reasoning: { efforts: [{ id: 'low' }, { id: 'high' }] } };
    } },
    on: (name, handle) => { assert.equal(name, 'agent/created'); handlers.push(handle); },
    inject: (deps, apply) => {
      assert.deepEqual(deps, ['agentTeams']);
      apply(ctx);
    },
    logger: { warn: text => warnings.push(text) },
  };
  const prefs = { team: new Map([['default', false]]), effort: new Map([[preferenceKey('gateway', 'reasoner'), savedEffort]]) };
  registerNewSessionDefaults(ctx, prefs);
  return { selected, effects, warnings, async run() {
    for (const handler of handlers) await handler({ agent, source, signal });
  } };
}

test('new sessions apply independent Team and supported per-model defaults', async () => {
  const { selected, effects, run } = fixture();
  await run();
  assert.deepEqual(effects, [['reasoning', { ...selected, reasoningEffort: 'high' }], ['team', false]]);
});

test('resume, clear, compact, child, seeded and cancelled startups do not apply defaults', async () => {
  for (const options of [{ source: 'resume' }, { source: 'clear' }, { source: 'compact' }, { origin: 'subagent' },
    { isSeeded: true }, { signal: AbortSignal.abort() }]) {
    const { effects, warnings, run } = fixture(options);
    await run();
    assert.deepEqual(effects, []);
    assert.deepEqual(warnings, []);
  }
});

test('stale effort does not override a valid selection', async () => {
  const { effects, run } = fixture({ savedEffort: 'no-longer-supported' });
  await run();
  assert.deepEqual(effects, [['team', false]]);
});

test('either default can fail without failing startup or blocking the other', async () => {
  for (const [fail, other] of [['team', 'reasoning'], ['reasoning', 'team']]) {
    const { effects, warnings, run } = fixture({ fail });
    await run();
    assert.deepEqual(effects.map(([kind]) => kind), [other]);
    assert.equal(warnings.length, 1);
  }
});

test('model preference keys cannot collide across providers', () => {
  assert.notEqual(preferenceKey('a/b', 'c'), preferenceKey('a', 'b/c'));
});

async function openHost(tables, agents, teams) {
  const created = [];
  const dispose = [];
  const requestHeaders = [];
  let handler;
  const ctx = {
    storageDomain: { open: async ({ name, version, compatibleVersions }) => {
      assert.equal(name, 'local_composer_sliders');
      assert.equal(version, 2);
      assert.deepEqual(compatibleVersions, [1]);
      return {
        table: name => {
          if (!tables.has(name)) tables.set(name, new Map());
          const table = tables.get(name);
          return { get: key => table.get(key), put: async (key, value) => table.set(key, value), delete: key => table.delete(key) };
        },
        close: () => {},
      };
    } },
    connection: { fetch: { register: ({ path, methods, fetch }) => {
      assert.equal(path, '/api/local-composer-sliders');
      assert.deepEqual(methods, ['POST']);
      handler = fetch;
      return () => { handler = undefined; };
    } } },
    llm: {
      resolveModelInfo: async (provider, id) => ({ provider, id, context: { contextWindow: 400000 } }),
      listConfigurableProviders: () => [],
    },
    agents,
    effect: initialize => dispose.push(initialize()),
    inject: (_deps, apply) => { if (teams) apply({ ...ctx, agentTeams: teams }); },
    on: (name, listener) => {
      if (name === 'agent/created') created.push(listener);
      if (name === 'llm-pi-ai/request-headers') requestHeaders.push(listener);
    },
    logger: { warn: () => {} },
  };
  await apply(ctx);
  return {
    send(input) {
      return handler(new Request('http://localhost/api/local-composer-sliders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      }));
    },
    prepareHeaders(request) {
      let headers = new Headers();
      for (const listener of requestHeaders) headers = listener(request, headers, () => headers);
      return headers;
    },
    async start(agent, source = 'startup') {
      for (const listener of created) await listener({ agent, source });
    },
    async close() {
      for (const end of dispose.reverse()) await end();
    },
  };
}

test('host opens the compatible storage unit and serves context and preferences', async () => {
  const tables = new Map();
  let selected = { provider: 'gateway', model: 'reasoner', reasoningEffort: 'low' };
  const host = await openHost(tables, { get: () => ({ model: { current: () => selected }, options: { maxTokens: 64000 } }) });
  const send = input => host.send({ sessionId: 's', provider: 'gateway', model: 'reasoner', ...input });
  const read = await send({ action: 'read' });
  assert.equal(read.status, 200);
  const limits = await read.json();
  assert.equal(limits.context.current, 400000);
  assert.equal(limits.output.current, null);
  assert.equal(limits.output.effective, 64000);
  assert.equal(limits.output.hasSessionOverride, true);
  assert.equal((await send({ action: 'output', model: 'other', maxTokens: 32000, expectedCurrent: 64000 })).status, 409);
  assert.equal((await send({ action: 'threshold', ratio: 1.1, expectedRatio: 0.8 })).status, 400);
  assert.equal((await send({ action: 'context', window: 272000 })).status, 400);
  const stale = await send({ action: 'context', window: 272000, expectedCurrent: 500000 });
  assert.equal(stale.status, 409);
  assert.match((await stale.json()).error, /changed outside/);
  const remember = effort => send({ action: 'rememberEffort', effort });
  const key = preferenceKey('gateway', 'reasoner');
  assert.equal((await remember('high')).status, 409);
  assert.equal((await remember('low')).status, 200);
  assert.equal(tables.get('effort').get(key), 'low');
  selected = { provider: 'gateway', model: 'reasoner' };
  assert.equal((await remember(null)).status, 200);
  assert.equal(tables.get('effort').has(key), false);
  await host.close();
});

test('Fast mode is off by default and marks only the matching GPT request', async () => {
  const tables = new Map();
  let selected = { provider: 'gateway', model: 'gpt-6.2-sol' };
  const agent = { model: { current: () => selected } };
  const originalFetch = globalThis.fetch;
  const host = await openHost(tables, new Map([['root', agent]]));
  assert.notEqual(globalThis.fetch, originalFetch);
  const send = input => host.send({ sessionId: 'root', provider: 'gateway', model: 'gpt-6.2-sol', ...input });
  const key = JSON.stringify(['root', 'gateway', 'gpt-6.2-sol']);

  assert.equal((await (await send({ action: 'read' })).json()).fast, false);
  assert.equal((await send({ action: 'rememberFast', enabled: true })).status, 200);
  assert.equal(tables.get('fast').get(key), true);
  assert.equal(host.prepareHeaders({ sessionId: 'root', provider: 'gateway', model: 'gpt-6.2-sol' })
    .get('x-smoother-dsh-fast-model'), 'gpt-6.2-sol');

  selected = { provider: 'gateway', model: 'claude-sonnet-4' };
  const unsupported = await host.send({ action: 'rememberFast', sessionId: 'root', provider: 'gateway', model: 'claude-sonnet-4', enabled: true });
  assert.equal(unsupported.status, 409);
  assert.equal(host.prepareHeaders({ sessionId: 'root', provider: 'gateway', model: 'claude-sonnet-4' })
    .has('x-smoother-dsh-fast-model'), false);

  selected = { provider: 'gateway', model: 'gpt-6.2-sol' };
  assert.equal((await send({ action: 'rememberFast', enabled: false })).status, 200);
  assert.equal(tables.get('fast').has(key), false);
  await host.close();
  assert.equal(globalThis.fetch, originalFetch);
});

test('Team route saves only a matching live root mode and reopens both remembered values', async () => {
  const tables = new Map();
  const isEnabled = agent => agent.enabled;
  const teams = { isEnabled, async setEnabled(agent, enabled) { agent.enabled = enabled; } };
  const makeAgent = (enabled, header = {}) => ({
    enabled, session: { header }, ctx: { get: () => teams }, model: { current: () => null },
  });
  const root = makeAgent(false);
  const child = makeAgent(true, { origin: 'subagent' });
  const agents = new Map([['root', root], ['child', child]]);
  let host = await openHost(tables, agents, teams);
  const remember = (enabled, sessionId = 'root') => host.send({ action: 'rememberTeam', sessionId, enabled });
  assert.equal((await remember('true')).status, 400);
  assert.equal((await remember(true, 'missing')).status, 409);
  assert.equal((await remember(true, 'child')).status, 409);
  assert.equal((await remember(true)).status, 409);
  assert.equal(tables.get('team').has('default'), false);
  const first = makeAgent(false);
  await host.start(first);
  assert.equal(first.enabled, false);

  for (const enabled of [true, false]) {
    // The Client calls the native setter before posting the request to remember it.
    await teams.setEnabled(root, enabled);
    assert.equal((await remember(enabled)).status, 200);
    assert.equal((await remember(!enabled)).status, 409);
    await host.close();
    host = await openHost(tables, agents, teams);
    const fresh = makeAgent(!enabled);
    // When enabled is false, true models a preset whose native default ran first.
    await host.start(fresh);
    assert.equal(fresh.enabled, enabled);
    const existing = makeAgent(!enabled);
    await host.start(existing, 'resume');
    assert.equal(existing.enabled, !enabled);
    assert.equal(tables.get('team').get('default'), enabled);
  }
  await host.close();
});
