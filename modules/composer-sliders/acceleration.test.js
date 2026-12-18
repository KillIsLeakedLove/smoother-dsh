import test from 'node:test';
import assert from 'node:assert/strict';
import { apply } from './host.js';
import {
  ACCELERATION_HEADER, ACCELERATION_MODEL_HEADER, accelerationSessionKey, withAccelerationFetch,
} from './acceleration.js';
import { preferenceKey } from './preferences.js';

function captureFetch() {
  const calls = [];
  const fetch = async (input, init) => {
    const request = input instanceof Request ? input : null;
    const hasInitBody = init != null && 'body' in init;
    calls.push({
      url: request?.url ?? String(input),
      method: init?.method ?? request?.method,
      headers: new Headers(init?.headers ?? request?.headers),
      body: hasInitBody ? (init.body == null ? init.body : String(init.body))
        : await request?.clone().text().catch(() => undefined),
    });
    return new Response(null, { status: 204 });
  };
  return { calls, fetch };
}

test('adds fast or ultrafast service_tier to matching OpenAI request bodies and strips internal markers', async () => {
  for (const tier of ['fast', 'ultrafast']) {
    const { calls, fetch } = captureFetch();
    const wrapped = withAccelerationFetch(fetch);
    await wrapped('https://gateway.test/v1/chat/completions', {
      method: 'POST',
      headers: {
        'content-type': 'application/json', 'content-length': '99', 'x-test': 'kept',
        [ACCELERATION_HEADER]: tier, [ACCELERATION_MODEL_HEADER]: 'gpt-6-astra',
      },
      body: JSON.stringify({ model: 'gpt-6-astra', messages: [{ role: 'user', content: 'Hello' }], service_tier: 'priority' }),
    });
    assert.equal(calls.length, 1);
    assert.deepEqual(JSON.parse(calls[0].body), {
      model: 'gpt-6-astra', messages: [{ role: 'user', content: 'Hello' }], service_tier: tier,
    });
    assert.equal(calls[0].headers.has(ACCELERATION_HEADER), false);
    assert.equal(calls[0].headers.has(ACCELERATION_MODEL_HEADER), false);
    assert.equal(calls[0].headers.has('content-length'), false);
    assert.equal(calls[0].headers.get('x-test'), 'kept');
  }

  const { calls, fetch } = captureFetch();
  const wrapped = withAccelerationFetch(fetch);
  const request = new Request('https://gateway.test/v1/responses', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      [ACCELERATION_HEADER]: 'fast', [ACCELERATION_MODEL_HEADER]: 'gpt-6-astra',
    },
    body: JSON.stringify({ model: 'gpt-6-astra', input: 'Hello' }),
  });
  await wrapped(request);
  assert.deepEqual(JSON.parse(calls[0].body), { model: 'gpt-6-astra', input: 'Hello', service_tier: 'fast' });
  assert.equal(calls[0].headers.has(ACCELERATION_HEADER), false);
  assert.equal(calls[0].headers.has(ACCELERATION_MODEL_HEADER), false);
});

test('leaves unmarked and non-matching requests unchanged while stripping internal markers', async () => {
  const { calls, fetch } = captureFetch();
  const wrapped = withAccelerationFetch(fetch);
  const body = JSON.stringify({ model: 'gpt-6-astra', messages: [] });
  const marked = { 'content-type': 'application/json', [ACCELERATION_HEADER]: 'fast', [ACCELERATION_MODEL_HEADER]: 'gpt-6-astra' };

  await wrapped('https://gateway.test/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json' }, body });
  await wrapped('https://gateway.test/v1/chat/completions', {
    method: 'POST', headers: { ...marked, [ACCELERATION_MODEL_HEADER]: 'gpt-6-astra' }, body: JSON.stringify({ model: 'other-model', messages: [] }),
  });
  await wrapped('https://gateway.test/v1/messages', { method: 'POST', headers: marked, body });
  await wrapped('https://gateway.test/v1/responses', { method: 'GET', headers: marked });
  await wrapped('https://gateway.test/v1/chat/completions', {
    method: 'POST', headers: { ...marked, [ACCELERATION_HEADER]: 'priority' }, body,
  });
  await wrapped('https://gateway.test/v1/chat/completions', { method: 'POST', headers: marked, body: 'not json' });
  await wrapped('https://gateway.test/v1/chat/completions', {
    method: 'POST', headers: { [ACCELERATION_HEADER]: 'fast' }, body,
  });
  await wrapped('https://gateway.test/v1/chat/completions', {
    method: 'POST', headers: { [ACCELERATION_MODEL_HEADER]: 'gpt-6-astra' }, body,
  });

  assert.equal(calls.length, 8);
  assert.equal(calls[0].body, body);
  assert.deepEqual(JSON.parse(calls[1].body), { model: 'other-model', messages: [] });
  assert.equal(calls[2].body, body);
  assert.equal(calls[3].body, undefined);
  assert.equal(calls[4].body, body);
  assert.equal(calls[5].body, 'not json');
  assert.equal(calls[6].body, body);
  for (const call of calls) {
    assert.equal(call.headers.has(ACCELERATION_HEADER), false);
    assert.equal(call.headers.has(ACCELERATION_MODEL_HEADER), false);
  }
});

function createHostFixture() {
  const tables = new Map();
  const table = name => {
    if (!tables.has(name)) {
      const records = new Map();
      records.put = async (key, value) => { records.set(key, value); };
      tables.set(name, records);
    }
    return tables.get(name);
  };
  const handlers = new Map();
  const disposers = [];
  const agents = new Map();
  let route;
  let opened;
  const ctx = {
    storageDomain: { open: async spec => {
      if (spec.name === 'local_composer_sliders') {
        for (const name of Object.keys(spec.tables)) assert.match(name, /^[a-z][a-z0-9_]*$/);
        opened = { version: spec.version, compatibleVersions: spec.compatibleVersions };
      }
      return { table: name => table(name), close: () => {} };
    } },
    connection: { fetch: { register: ({ fetch }) => { route = fetch; return () => { route = undefined; }; } } },
    llm: { resolveModelInfo: async () => ({ reasoning: { efforts: [{ id: 'low' }] } }) },
    agents,
    effect: initialize => { disposers.push(initialize()); },
    inject: () => {},
    on: (name, listener) => {
      if (!handlers.has(name)) handlers.set(name, []);
      handlers.get(name).push(listener);
    },
    logger: { warn: () => {} },
  };
  return {
    tables, agents, opened: () => opened,
    async start() { await apply(ctx); },
    async close() { for (const dispose of disposers.reverse()) await dispose(); },
    send(input) {
      return route(new Request('http://localhost/api/local-composer-sliders', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(input),
      }));
    },
    async created(agent, source = 'startup', signal) {
      for (const listener of handlers.get('agent/created') ?? []) await listener({ agent, source, signal });
    },
    requestHeaders(request) {
      const listeners = handlers.get('llm-pi-ai/request-headers') ?? [];
      const initial = new Headers({ 'x-test': 'kept' });
      const run = (index, headers) => index >= listeners.length ? headers : listeners[index](request, headers, () => run(index + 1, headers));
      return run(0, initial);
    },
  };
}

function makeAgent(id, model, header = {}) {
  return {
    session: { id, header: { origin: undefined, isSeeded: false, ...header } },
    model: { current: () => model, select: async () => {} },
    options: {},
    ctx: { get: () => undefined },
  };
}

test('host saves acceleration per model for the current and new sessions without changing existing sessions', async () => {
  const originalFetch = globalThis.fetch;
  const host = createHostFixture();
  await host.start();
  assert.deepEqual(host.opened(), { version: 3, compatibleVersions: [1, 2] });

  const model = { provider: 'gateway', model: 'gpt-6-astra' };
  let live = { ...model };
  const s1 = makeAgent('s1', model);
  s1.model.current = () => live;
  host.agents.set('s1', s1);
  const send = (sessionId, action, values = {}, target = model) => host.send({ sessionId, action, ...target, ...values });
  const read = async (sessionId, target = model) => (await send(sessionId, 'read', {}, target)).json();
  const setTier = (sessionId, tier, target = model) => send(sessionId, 'acceleration', { tier }, target);
  const headersFor = (sessionId, target = model) => host.requestHeaders({
    sessionId, provider: target.provider, model: target.model,
  });
  const modelKey = preferenceKey('gateway', 'gpt-6-astra');
  const sessionKey = (sessionId, target = model) => accelerationSessionKey(sessionId, target.provider, target.model);

  assert.equal((await read('s1')).acceleration, null);
  assert.equal((await read('old')).acceleration, null);

  let response = await setTier('s1', 'fast');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { acceleration: 'fast' });
  assert.equal(host.tables.get('acceleration').get(modelKey), 'fast');
  assert.equal(host.tables.get('session_acceleration').get(sessionKey('s1')), 'fast');
  assert.equal((await read('s1')).acceleration, 'fast');
  assert.equal((await read('old')).acceleration, null);
  assert.equal(headersFor('old').has(ACCELERATION_HEADER), false);
  assert.equal(headersFor('s1').get(ACCELERATION_HEADER), 'fast');
  assert.equal(headersFor('s1').get(ACCELERATION_MODEL_HEADER), 'gpt-6-astra');

  await host.created(makeAgent('s2', model));
  assert.equal((await read('s2')).acceleration, 'fast');
  assert.equal(headersFor('s2').get(ACCELERATION_HEADER), 'fast');

  response = await setTier('s1', 'ultrafast');
  assert.equal(response.status, 200);
  assert.equal(host.tables.get('acceleration').get(modelKey), 'ultrafast');
  assert.equal((await read('s1')).acceleration, 'ultrafast');
  assert.equal((await read('s2')).acceleration, 'fast');
  assert.equal(headersFor('s1').get(ACCELERATION_HEADER), 'ultrafast');
  assert.equal(headersFor('s2').get(ACCELERATION_HEADER), 'fast');
  assert.equal(headersFor('old').has(ACCELERATION_HEADER), false);

  await host.created(makeAgent('s3', model));
  assert.equal((await read('s3')).acceleration, 'ultrafast');
  assert.equal(headersFor('s3').get(ACCELERATION_HEADER), 'ultrafast');

  await host.created(makeAgent('resumed', model), 'resume');
  await host.created(makeAgent('child', model, { origin: 'subagent' }));
  await host.created(makeAgent('seeded', model, { isSeeded: true }));
  for (const id of ['resumed', 'child', 'seeded']) {
    assert.equal((await read(id)).acceleration, null);
    assert.equal(headersFor(id).has(ACCELERATION_HEADER), false);
  }

  const other = { provider: 'gateway', model: 'gpt-6.1-sol' };
  response = await setTier('s1', 'fast', other);
  assert.equal(response.status, 409);
  live = { ...other };
  response = await setTier('s1', 'fast', other);
  assert.equal(response.status, 200);
  assert.equal(host.tables.get('acceleration').get(preferenceKey('gateway', 'gpt-6.1-sol')), 'fast');
  assert.equal((await read('s1')).acceleration, 'ultrafast');
  assert.equal((await read('s1', other)).acceleration, 'fast');
  await host.created(makeAgent('s4', other));
  assert.equal((await read('s4')).acceleration, 'ultrafast');
  assert.equal((await read('s4', other)).acceleration, 'fast');

  live = { ...model };
  response = await setTier('s1', null);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { acceleration: null });
  assert.equal(host.tables.get('acceleration').has(modelKey), false);
  assert.equal((await read('s1')).acceleration, null);
  assert.equal(headersFor('s1').has(ACCELERATION_HEADER), false);
  assert.equal((await read('s2')).acceleration, 'fast');
  assert.equal((await read('s3')).acceleration, 'ultrafast');
  await host.created(makeAgent('s5', model));
  assert.equal((await read('s5')).acceleration, null);
  assert.equal(headersFor('s5').has(ACCELERATION_HEADER), false);

  response = await setTier('s1', 'priority');
  assert.equal(response.status, 400);
  response = await send('s1', 'acceleration', {}, other);
  assert.equal(response.status, 400);
  response = await setTier('missing', 'fast');
  assert.equal(response.status, 409);

  await host.close();
  assert.equal(globalThis.fetch, originalFetch);
});
