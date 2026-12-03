export const FAST_MODE_HEADER = 'x-smoother-dsh-fast-model';

const GPT_MODEL = /(?:^|[/:._\s-])gpt(?:$|[/:._\s-])/i;
const OPENAI_COMPLETIONS_PATH = /\/chat\/completions\/?$/;
const OPENAI_RESPONSES_PATH = /\/responses\/?$/;

export function isGptModel(...values) {
  return values.some(value => typeof value === 'string' && GPT_MODEL.test(value));
}

function hasHeader(headers, name) {
  if (headers instanceof Headers) return headers.has(name);
  if (Array.isArray(headers)) return headers.some(([key]) => String(key).toLowerCase() === name);
  if (headers && typeof headers === 'object') {
    return Object.keys(headers).some(key => key.toLowerCase() === name);
  }
  return false;
}

export function withFastModeFetch(fetchImpl) {
  return async function fastModeFetch(input, init) {
    const request = typeof Request !== 'undefined' && input instanceof Request ? input : null;
    if (!hasHeader(init?.headers, FAST_MODE_HEADER) && !hasHeader(request?.headers, FAST_MODE_HEADER)) {
      return fetchImpl.call(globalThis, input, init);
    }

    let prepared;
    try {
      prepared = new Request(input, init);
    } catch {
      const headers = new Headers(init?.headers ?? request?.headers);
      headers.delete(FAST_MODE_HEADER);
      return fetchImpl.call(globalThis, input, { ...init, headers });
    }
    const headers = new Headers(prepared.headers);
    const model = headers.get(FAST_MODE_HEADER);
    if (model === null) return fetchImpl.call(globalThis, input, init);
    headers.delete(FAST_MODE_HEADER);
    const forward = body => fetchImpl.call(globalThis, input, {
      ...init, headers, ...(body === undefined ? {} : { body }),
    });

    const path = new URL(prepared.url).pathname;
    const supportedPath = OPENAI_COMPLETIONS_PATH.test(path) || OPENAI_RESPONSES_PATH.test(path);
    if (prepared.method !== 'POST' || !supportedPath || !isGptModel(model)) return forward();

    let body;
    try {
      body = JSON.parse(await prepared.clone().text());
    } catch {
      return forward();
    }
    if (!body || typeof body !== 'object' || Array.isArray(body) || body.model !== model) return forward();

    headers.delete('content-length');
    return forward(JSON.stringify({ ...body, service_tier: 'fast' }));
  };
}
