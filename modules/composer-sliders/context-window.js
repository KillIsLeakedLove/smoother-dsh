const STEP = 1000
const STOPS = [272000, 400000, 500000, 600000, 700000, 800000, 900000, 1000000]
const OUTPUT_STOPS = [32000, 64000, 128000, 256000]
const PI_AI = '@deepseek-ai/dsh-llm-pi-ai'
const ACCOUNT = '@deepseek-ai/dsh-llm-deepseek-account'
const UNSAFE_KEYS = new Set(['__proto__', 'prototype', 'constructor', '__jsExpr'])

export class ContextWindowError extends Error {}

function record(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && !Object.hasOwn(value, '__jsExpr')
}

function own(value, key) {
  return record(value) && Object.hasOwn(value, key) ? value[key] : undefined
}

function capacity(value) {
  return Number.isSafeInteger(value) && value > 0 ? value : null
}

function scopeOf(raw, family, provider) {
  return family === PI_AI ? own(own(raw, 'providers'), provider) : raw
}

function locate(raw, owner, provider, model, field) {
  const scope = scopeOf(raw, owner.family, provider)
  if (!record(scope)) return null
  const models = own(scope, 'models')
  const overrides = own(scope, 'modelOverrides')
  if (models !== undefined && !Array.isArray(models)) return null
  if (overrides !== undefined && !record(overrides)) return null
  if (owner.mode === 'models') {
    if (overrides && Object.keys(overrides).length) return null
    const exact = models?.filter(row => own(row, 'id') === model)
    if (exact?.length !== 1) return null
    return { scope, row: exact[0], value: own(exact[0], field) }
  }
  if (models?.length) return null
  const row = own(overrides, model)
  if (row !== undefined && !record(row)) return null
  return { scope, overrides, row, value: own(row, field) }
}

function originalOf(target) {
  return {
    ...(target.value === undefined ? {} : { value: target.value }),
    ...(target.row === undefined ? { missingModel: true } : {}),
    ...(Object.hasOwn(target, 'overrides') && target.overrides === undefined ? { missingOverrides: true } : {}),
  }
}

function supportedField(value) {
  return value === undefined || value === null || capacity(value) !== null
}

function sameOwner(a, b) {
  return a?.ns === b.ns && a.family === b.family && a.mode === b.mode
}

function restoreValue(baseline, inherited, provider, model, field) {
  const base = baseline.restoreFromBase ? locate(inherited, baseline.owner, provider, model, field) : null
  return base ? base.value : baseline.original.value
}

function restoreBudget(value, baseline, descriptor, route, field) {
  const explicit = capacity(value)
  if (explicit !== null) return explicit
  const { family, mode } = baseline.owner
  const scope = scopeOf(descriptor.value, family, route.provider)
  if (family === PI_AI && field === 'maxTokens') return 0
  if (family === PI_AI && mode === 'models') {
    const fallback = capacity(own(scope, 'defaultContextWindow'))
    if (fallback === null) return null
    // For a shipped route, the installed model (if present) still takes precedence.
    return route.declared === true ? fallback : Math.min(fallback, baseline.max)
  }
  if (family === ACCOUNT && field === 'maxTokens') return capacity(own(scope, field)) ?? baseline.max
  // shortcut: use the saved catalog ceiling until DSH exposes unoverridden catalog context metadata.
  return baseline.max
}

function writeField(target, model, field, value, original) {
  if (value !== undefined) {
    const row = target.row ?? ((target.scope.modelOverrides ??= {})[model] = {})
    row[field] = value
    return
  }
  delete target.row[field]
  if (original.missingModel && Object.keys(target.row).length === 0) delete target.overrides[model]
  if (target.overrides && Object.keys(target.overrides).length === 0 && original.missingOverrides) delete target.scope.modelOverrides
}

export function createContextWindow(ctx, getBaseline, saveBaseline, field = 'contextWindow', siblingBaseline = () => undefined) {
  const output = field === 'maxTokens'
  const label = output ? 'maximum output tokens' : 'context window'
  // Config edits and their write-ahead baseline span two native writes.
  let queue = Promise.resolve()
  function serialized(work) {
    const next = queue.then(work)
    queue = next.catch(() => {})
    return next
  }

  function routeEntry(provider) {
    const routes = ctx.llm.listConfigurableProviders().filter(route => route.provider === provider)
    const route = routes.length === 1 ? routes[0] : null
    if (!route || route.error) return null
    const entries = ctx.configEditor.entries().filter(({ options }) => options.id === route.settingsNs)
    if (entries.length !== 1) return null
    const entry = entries[0]
    const family = entry.options.name
    if (family === PI_AI && route.settingsPath?.length === 2 && route.settingsPath[0] === 'providers'
      && route.settingsPath[1] === provider) return { route, entry, family }
    if (family === ACCOUNT && provider === 'deepseek-account' && route.settingsPath?.length === 0) {
      return { route, entry, family }
    }
    return null
  }

  async function inspect(provider, model, usable) {
    const empty = { max: null, current: null, stops: [], sliderMin: null, sliderMax: null, canEdit: false, canRestore: false }
    if (typeof provider !== 'string' || !provider || typeof model !== 'string' || !model) return { state: empty }
    let info
    try { info = await ctx.llm.resolveModelInfo(provider, model) } catch { return { state: empty } }
    if (info?.provider !== provider || info.id !== model) return { state: empty }
    const window = capacity(info.context?.contextWindow)
    const reservation = capacity(info.defaultMaxTokens) ?? 0
    const current = output ? capacity(info.defaultMaxTokens) : window
    const fits = stop => output ? window !== null && usable(window, stop) : usable(stop, reservation)
    if (current === null) return { state: empty, fits }
    const state = { ...empty, current, max: current }
    if (UNSAFE_KEYS.has(provider) || UNSAFE_KEYS.has(model)) return { state }
    const match = routeEntry(provider)
    if (!match) return { state }
    const { entry, family, route } = match
    const descriptor = ctx.settings.describe({ redactSecrets: true }).find(row => row.ns === route.settingsNs)
    if (!descriptor) return { state }
    const mode = family === PI_AI && own(scopeOf(descriptor.value, family, provider), 'models')?.length
      ? 'models' : 'modelOverrides'
    if (mode === 'modelOverrides' && family === PI_AI && route.declared !== false) return { state }
    const owner = { ns: route.settingsNs, family, mode }
    const target = locate(entry.options.config ?? {}, owner, provider, model, field)
    if (!target || !supportedField(target.value) || (typeof target.value === 'number' && target.value !== current)) {
      return { state }
    }
    if (family === ACCOUNT) {
      // Exact resolution alone admits unknown IDs via a generic protocol fallback.
      let listed
      try { listed = await ctx.llm.listModels(provider) } catch { return { state } }
      if (!listed.some(row => row.provider === provider && row.id === model)) return { state }
    }
    const baseline = getBaseline(provider, model)
    let lastApplied = null
    if (baseline !== undefined) {
      if (capacity(baseline?.max) === null || !sameOwner(baseline.owner, owner) || !record(baseline.original)
        || !supportedField(baseline.original.value)) return { state }
      if (typeof baseline.pending === 'number' && target.value === baseline.pending && current === baseline.pending) {
        lastApplied = baseline.pending
      } else if (typeof baseline.lastApplied === 'number'
        && target.value === baseline.lastApplied && current === baseline.lastApplied) {
        lastApplied = baseline.lastApplied
      }
    }
    // A manual change supersedes the saved ceiling and restore point until the next slider write.
    const max = lastApplied === null ? current : baseline.max
    if (!output && lastApplied === null && typeof target.value !== 'number') {
      const configuredDefault = own(target.scope, 'defaultContextWindow') === current
      const catalogCapacity = mode === 'modelOverrides' && (family === PI_AI
        || current !== own(descriptor.value, 'defaultContextWindow'))
      if (!configuredDefault && !catalogCapacity) return { state: { ...state, max: null } }
    }
    const units = Math.floor(max / STEP)
    let low = 1
    let high = units
    let first = output ? (fits(STEP) ? 1 : units + 1) : units + 1
    if (!output) {
      while (low <= high) {
        const middle = Math.floor((low + high) / 2)
        if (fits(middle * STEP)) { first = middle; high = middle - 1 }
        else low = middle + 1
      }
    }
    low = output ? 1 : Math.max(1, first)
    high = units
    let last = output ? 0 : (fits(units * STEP) ? units : 0)
    if (output) {
      while (low <= high) {
        const middle = Math.floor((low + high) / 2)
        if (fits(middle * STEP)) { last = middle; low = middle + 1 }
        else high = middle - 1
      }
    }
    const sliderMin = first <= last ? first * STEP : null
    const sliderMax = first <= last ? last * STEP : null
    const stops = (output ? OUTPUT_STOPS : STOPS).filter(stop => stop <= max && fits(stop))
    const restored = lastApplied === null ? undefined : restoreValue(baseline, descriptor.base, provider, model, field)
    const budget = lastApplied === null ? null : restoreBudget(restored, baseline, descriptor, route, field)
    const canRestore = lastApplied !== null && supportedField(restored) && budget !== null && fits(budget)
    return {
      state: { max, current, stops, sliderMin, sliderMax, canEdit: sliderMin !== null, canRestore },
      entry, owner, target, baseline, lastApplied, descriptor, fits,
    }
  }

  async function safeInspect(provider, model, usable) {
    try { return await inspect(provider, model, usable) } catch {
      throw new ContextWindowError(`Unable to read the model ${label}.`)
    }
  }

  async function persist(provider, model, baseline) {
    try { await saveBaseline(provider, model, baseline) } catch {
      throw new ContextWindowError(`Unable to save the ${label} restore information.`)
    }
  }

  const leavesInput = (window, reservation) => window > reservation
  return {
    read(provider, model, usable = leavesInput) {
      return serialized(async () => (await safeInspect(provider, model, usable)).state)
    },
    set(provider, model, limit, expectedCurrent, usable = leavesInput) {
      return serialized(async () => {
        const view = await safeInspect(provider, model, usable)
        const { state, entry, owner, target, baseline, lastApplied, descriptor, fits } = view
        if (expectedCurrent !== undefined && expectedCurrent !== state.current) {
          throw new ContextWindowError('Model settings changed outside this control. Reload before editing.')
        }
        if (limit === null ? !state.canRestore : !state.canEdit) {
          throw new ContextWindowError(`The model ${label} cannot be changed here. Check the model settings.`)
        }
        if (limit !== null && (!Number.isSafeInteger(limit) || limit % STEP !== 0 || limit < state.sliderMin
          || limit > state.sliderMax || !fits(limit))) {
          throw new ContextWindowError(`Choose a valid ${label} value in 1,000-token increments.`)
        }
        if (limit === state.current) return state
        const saved = lastApplied !== null ? baseline : null
        const other = siblingBaseline(provider, model)
        const otherValue = own(target.row, output ? 'contextWindow' : 'maxTokens')
        const sharedOrigin = typeof otherValue === 'number' && sameOwner(other?.owner, owner)
          && (otherValue === other.pending || otherValue === other.lastApplied) ? other.original : null
        const original = saved?.original ?? {
          ...originalOf(target),
          ...(sharedOrigin?.missingModel ? { missingModel: true } : {}),
          ...(sharedOrigin?.missingOverrides ? { missingOverrides: true } : {}),
        }
        const restoreFromBase = saved?.restoreFromBase ?? (
          locate(descriptor.user, owner, provider, model, field)?.value !== target.value
            && locate(descriptor.base, owner, provider, model, field)?.value === target.value
        )
        const journal = { owner, max: state.max, original, restoreFromBase, lastApplied, pending: limit }
        await persist(provider, model, journal)
        let candidate
        try {
          await ctx.configEditor.edit(entry, (raw, inherited) => {
            const live = routeEntry(provider)
            const liveDescriptor = ctx.settings.describe({ redactSecrets: true }).find(row => row.ns === owner.ns)
            const fresh = locate(raw, owner, provider, model, field)
            if (live?.entry !== entry || liveDescriptor?.revision !== descriptor.revision || !fresh || fresh.value !== target.value
              || (fresh.row === undefined) !== (target.row === undefined)) {
              throw new ContextWindowError('Model settings changed outside this control. Reload before editing.')
            }
            // An exact match to inherited config removes the redundant profile override.
            const value = limit === null ? restoreValue(journal, inherited, provider, model, field) : limit
            const budget = limit === null ? restoreBudget(value, journal, liveDescriptor, live.route, field) : limit
            if (!supportedField(value) || budget === null || !fits(budget)) {
              throw new ContextWindowError(`The model ${label} would leave insufficient input budget.`)
            }
            writeField(fresh, model, field, value, original)
            candidate = { value }
            return raw
          })
        } catch (error) {
          const active = locate(entry.options.config, owner, provider, model, field)
          if (!candidate || (active && active.value !== candidate.value)) {
            await persist(provider, model, baseline ?? null)
          }
          if (error instanceof ContextWindowError) throw error
          throw new ContextWindowError(`DeepSeek Harness could not save the model ${label}. Check the model settings.`)
        }
        if (limit === null) {
          const restored = await safeInspect(provider, model, usable)
          const active = locate(entry.options.config, owner, provider, model, field)
          const current = restored.state.current
          const noDefault = output && owner.family === PI_AI && candidate?.value === undefined && restored.fits
          if (!candidate || !active || active.value !== candidate.value
            || (current === null && !noDefault) || (typeof candidate.value === 'number' && current !== candidate.value)
            || !(restored.fits ?? fits)(current ?? 0)) {
            throw new ContextWindowError(`DeepSeek Harness could not confirm the restored ${label}. Check the model settings.`)
          }
          await persist(provider, model, null)
          return restored.state
        }
        const verified = await safeInspect(provider, model, usable)
        const updated = verified.state
        if (updated.current !== limit || verified.lastApplied !== limit) {
          throw new ContextWindowError(`The saved ${label} is not active on this model. Check the model settings.`)
        }
        await persist(provider, model, { owner, max: state.max, original, restoreFromBase, lastApplied: limit })
        return updated
      })
    },
  }
}
