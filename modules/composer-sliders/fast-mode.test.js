import test from 'node:test';
import assert from 'node:assert/strict';
import { FAST_MODE_HEADER, isGptModel, withFastModeFetch } from './fast-mode.js';

function captureFetch() {
  const calls = [];
  const fetch = async (input, init) => {
    const request = input instanceof Request ? input : null;
    calls.push({
      url: request?.url ?? String(input),
      method: init?.method ?? request?.method,
      headers: new Headers(init?.headers ?? request?.headers),
      body: init?.body === undefined ? await request?.clone().text() : String(init.body),
    });
    return new Response(null, { status: 204 });
  };
  return { calls, fetch };
}

test('recognizes GPT family IDs and labels without matching unrelated model names', () => {
  assert.equal(isGptModel('gpt-6.2-sol'), true);
  assert.equal(isGptModel('bearlab/gpt-5.6-sol'), true);
  assert.equal(isGptModel('GPT 6.2 Sol'), true);
  assert.equal(isGptModel('notgpt-model'), false);
  assert.equal(isGptModel('claude-sonnet-4'), false);
});

test('adds service_tier only to the marked matching OpenAI request and strips the marker', async () => {
  const { calls, fetch } = captureFetch();
  const wrapped = withFastModeFetch(fetch);
  await wrapped('https://bearlab.ai/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'content-length': '99', [FAST_MODE_HEADER]: 'gpt-6.2-sol', 'x-test': 'kept' },
    body: JSON.stringify({ model: 'gpt-6.2-sol', messages: [{ role: 'user', content: 'Hello' }] }),
  });
  assert.equal(calls.length, 1);
  assert.deepEqual(JSON.parse(calls[0].body), {
    model: 'gpt-6.2-sol',
    messages: [{ role: 'user', content: 'Hello' }],
    service_tier: 'fast',
  });
  assert.equal(calls[0].headers.has(FAST_MODE_HEADER), false);
  assert.equal(calls[0].headers.has('content-length'), false);
  assert.equal(calls[0].headers.get('x-test'), 'kept');
});

test('leaves unmarked, mismatched, non-GPT, and non-inference requests unchanged', async () => {
  const { calls, fetch } = captureFetch();
  const wrapped = withFastModeFetch(fetch);
  const body = JSON.stringify({ model: 'gpt-6.2-sol', messages: [] });
  await wrapped('https://bearlab.ai/v1/chat/completions', { method: 'POST', body });
  await wrapped('https://bearlab.ai/v1/chat/completions', {
    method: 'POST', headers: { [FAST_MODE_HEADER]: 'gpt-6.2-sol' }, body: JSON.stringify({ model: 'gpt-5.6-sol' }),
  });
  await wrapped('https://bearlab.ai/v1/chat/completions', {
    method: 'POST', headers: { [FAST_MODE_HEADER]: 'claude-sonnet-4' }, body: JSON.stringify({ model: 'claude-sonnet-4' }),
  });
  await wrapped('https://bearlab.ai/v1/models', {
    method: 'POST', headers: { [FAST_MODE_HEADER]: 'gpt-6.2-sol' }, body,
  });
  assert.equal(calls.length, 4);
  assert.deepEqual(calls.map(call => call.body), [body, JSON.stringify({ model: 'gpt-5.6-sol' }), JSON.stringify({ model: 'claude-sonnet-4' }), body]);
  assert.ok(calls.every(call => !call.headers.has(FAST_MODE_HEADER)));
});

test('modifies a Request input while preserving its other headers', async () => {
  const { calls, fetch } = captureFetch();
  const wrapped = withFastModeFetch(fetch);
  const request = new Request('https://bearlab.ai/v1/responses', {
    method: 'POST',
    headers: { 'content-type': 'application/json', [FAST_MODE_HEADER]: 'gpt-6.2-sol' },
    body: JSON.stringify({ model: 'gpt-6.2-sol', input: 'Hello' }),
  });
  await wrapped(request);
  assert.deepEqual(JSON.parse(calls[0].body), { model: 'gpt-6.2-sol', input: 'Hello', service_tier: 'fast' });
  assert.equal(calls[0].headers.has(FAST_MODE_HEADER), false);
});
