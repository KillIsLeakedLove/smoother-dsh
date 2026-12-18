export const ACCELERATION_HEADER = 'x-smoother-dsh-acceleration';
export const ACCELERATION_MODEL_HEADER = 'x-smoother-dsh-acceleration-model';
export const ACCELERATION_TIERS = ['fast', 'ultrafast'];

const OPENAI_COMPLETIONS_PATH = /\/chat\/completions\/?$/;
const OPENAI_RESPONSES_PATH = /\/responses\/?$/;

export function accelerationSessionKey(sessionId, provider, model) {
  return JSON.stringify([sessionId, provider, model]);
}

function hasHeader(headers, name) {
  if (headers instanceof Headers) return headers.has(name);
  if (Array.isArray(headers)) return headers.some(([key]) => String(key).toLowerCase() === name);
  if (headers && typeof headers === 'object') {
    return Object.keys(headers).some(key => key.toLowerCase() === name);
  }
  return false;
}

export function withAccelerationFetch(fetchImpl) {
  return async function accelerationFetch(input, init) {
    const request = typeof Request !== 'undefined' && input instanceof Request ? input : null;
    const initMarked = hasHeader(init?.headers, ACCELERATION_HEADER) || hasHeader(init?.headers, ACCELERATION_MODEL_HEADER);
    const requestMarked = hasHeader(request?.headers, ACCELERATION_HEADER) || hasHeader(request?.headers, ACCELERATION_MODEL_HEADER);
    if (!initMarked && !requestMarked) {
      return fetchImpl.call(globalThis, input, init);
    }

    let prepared;
    try {
      prepared = new Request(input, init);
    } catch {
      const headers = new Headers(init?.headers ?? request?.headers);
      headers.delete(ACCELERATION_HEADER);
      headers.delete(ACCELERATION_MODEL_HEADER);
      return fetchImpl.call(globalThis, input, { ...init, headers });
    }
    const headers = new Headers(prepared.headers);
    const tier = headers.get(ACCELERATION_HEADER);
    const model = headers.get(ACCELERATION_MODEL_HEADER);
    headers.delete(ACCELERATION_HEADER);
    headers.delete(ACCELERATION_MODEL_HEADER);
    const forward = body => fetchImpl.call(globalThis, input, {
      ...init, headers, ...(body === undefined ? {} : { body }),
    });
    if (tier === null || model === null) return forward();

    let path;
    try { path = new URL(prepared.url).pathname; } catch { return forward(); }
    const supportedPath = OPENAI_COMPLETIONS_PATH.test(path) || OPENAI_RESPONSES_PATH.test(path);
    if (prepared.method !== 'POST' || !supportedPath || !ACCELERATION_TIERS.includes(tier)) {
      return forward();
    }

    let body;
    try {
      body = JSON.parse(await prepared.clone().text());
    } catch {
      return forward();
    }
    if (!body || typeof body !== 'object' || Array.isArray(body) || body.model !== model) return forward();

    headers.delete('content-length');
    return forward(JSON.stringify({ ...body, service_tier: tier }));
  };
}

export function registerNewSessionAcceleration(ctx, { preferences, sessions }) {
  ctx.on('agent/created', async ({ agent, source, signal }) => {
    try {
      if (source !== 'startup' || signal?.aborted) return;
      const { origin, isSeeded } = agent.session?.header ?? {};
      if (origin === 'subagent' || isSeeded) return;
      const sessionId = agent.session?.id ?? agent.session?.header?.id;
      if (!sessionId) return;
      for (const [key, tier] of preferences.entries()) {
        if (signal?.aborted) return;
        let provider; let model;
        try { [provider, model] = JSON.parse(key); } catch { continue; }
        if (typeof provider !== 'string' || typeof model !== 'string') continue;
        const target = accelerationSessionKey(sessionId, provider, model);
        if (sessions.get(target) === undefined) await sessions.put(target, tier);
      }
    } catch {
      if (!signal?.aborted) ctx.logger.warn('Composer sliders: could not apply a saved acceleration tier.');
    }
  });
}
