import test from 'node:test';
import assert from 'node:assert/strict';
import { apply } from './host.js';
import { preferenceKey, registerNewSessionDefaults } from './preferences.js';

function fixture({ source = 'startup', origin, isSeeded, signal, savedEffort = 'high', fail, duringResolve } = {}) {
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
    model: { current: () => ({ ...selected }), select: value => effects.push(['reasoning', value]) },
  };
  const ctx = {
    llm: { resolveModelInfo: async () => {
      if (fail === 'reasoning') throw new Error('model lost');
      duringResolve?.(selected);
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

test('startup defaults do not overwrite a choice made while the model was resolving', async () => {
  for (const change of [
    selected => { selected.reasoningEffort = 'medium'; },
    selected => { selected.provider = 'other'; selected.model = 'different'; selected.reasoningEffort = undefined; },
  ]) {
    const { effects, run } = fixture({ duringResolve: change });
    await run();
    assert.deepEqual(effects, [['team', false]]);
  }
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
  let handler;
  const ctx = {
    storageDomain: { open: async ({ name, version, compatibleVersions, tables: tableSpecs }) => {
      if (name === 'local_composer_sliders') {
        assert.equal(version, 3);
        assert.deepEqual(compatibleVersions, [1, 2]);
        for (const table of Object.keys(tableSpecs)) assert.match(table, /^[a-z][a-z0-9_]*$/);
        assert.equal(tableSpecs.fast.valueSchema.parse(true), true);
        assert.equal(tableSpecs.acceleration.valueSchema.parse('fast'), 'fast');
        assert.equal(tableSpecs.session_acceleration.valueSchema.parse('ultrafast'), 'ultrafast');
      } else {
        assert.equal(name, 'local_model_favorites');
        assert.equal(version, 1);
        assert.equal(compatibleVersions, undefined);
      }
      return {
        table: tableName => {
          assert.ok(!['fast', 'acceleration', 'session_acceleration'].includes(tableName));
          if (!tables.has(tableName)) {
            const table = new Map();
            table.put = async (key, value) => { table.set(key, value); };
            tables.set(tableName, table);
          }
          return tables.get(tableName);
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
    on: (name, listener) => { assert.equal(name, 'agent/created'); created.push(listener); },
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
  const originalFetch = globalThis.fetch;
  const host = await openHost(tables, { get: () => ({ model: { current: () => selected }, options: { maxTokens: 64000 } }) });
  assert.equal(globalThis.fetch, originalFetch);
  const send = input => host.send({ sessionId: 's', provider: 'gateway', model: 'reasoner', ...input });
  const read = await send({ action: 'read' });
  assert.equal(read.status, 200);
  const limits = await read.json();
  assert.equal(limits.context.current, 400000);
  assert.equal(limits.output.current, null);
  assert.equal(limits.output.effective, 64000);
  assert.equal(limits.output.hasSessionOverride, true);
  assert.equal(Object.hasOwn(limits, 'acceleration'), false);
  assert.equal((await send({ action: 'acceleration', tier: 'fast' })).status, 400);
  assert.equal((await send({ action: 'output', model: 'other', maxTokens: 32000 })).status, 409);
  assert.equal((await send({ action: 'threshold', ratio: 1.1, expectedRatio: 0.8 })).status, 400);
  const unavailable = await send({ action: 'context', window: 272000 });
  assert.equal(unavailable.status, 409);
  assert.match((await unavailable.json()).error, /cannot be changed here/);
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

test('favorites route stores an ordered list in its own domain and serves it back', async () => {
  const tables = new Map();
  const agents = { get: () => undefined };
  let host = await openHost(tables, agents);
  assert.deepEqual(await (await host.send({ action: 'favorites' })).json(), { favorites: [] });
  const entries = [
    { provider: 'openlux', model: 'gpt-6.2-astra' },
    { provider: 'deepseek-account', model: 'deepseek-v4-flash' },
  ];
  assert.equal((await host.send({ action: 'rememberFavorites', favorites: entries })).status, 200);
  assert.deepEqual(tables.get('favorites').get('default'), entries);
  assert.deepEqual(await (await host.send({ action: 'favorites' })).json(), { favorites: entries });
  for (const favorites of [[{ provider: 'openlux' }], [{ provider: 'openlux', model: '' }], 'no']) {
    assert.equal((await host.send({ action: 'rememberFavorites', favorites })).status, 400);
  }
  await host.close();
  host = await openHost(tables, agents);
  assert.deepEqual(await (await host.send({ action: 'favorites' })).json(), { favorites: entries });
  assert.equal((await host.send({ action: 'rememberFavorites', favorites: [] })).status, 200);
  assert.equal(tables.get('favorites').has('default'), false);
  await host.close();
});
