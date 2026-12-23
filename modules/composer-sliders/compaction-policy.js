import { ContextWindowError } from './context-window.js'
import { isRatio, isTokens } from './compaction-threshold.js'

const PRESET = '@deepseek-ai/dsh-agent-preset'
const BASIC = '@deepseek-ai/dsh-compaction-basic'
const ORIGINAL = Symbol.for('cordis.original')
const STOPS = Array.from({ length: 51 }, (_, index) => (50 + index) / 100)

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  && !Object.hasOwn(value, '__jsExpr')
const nonempty = value => typeof value === 'string' && value.length > 0
const enabled = row => row.disabled == null || row.disabled === false

const DEFAULT_MIN_SUMMARY_TOKENS = 16384
const DEFAULT_TOOL_RESULT_LIMITS = { thresholdChars: 2048, headChars: 1536, tailChars: 448 }
const PRUNE_MARKER_CHARS = 39
const isPositiveTokens = value => isTokens(value) && value > 0
const isBoolean = value => typeof value === 'boolean'
const isToolResultLimits = value => {
  if (!record(value)) return false
  const allowed = ['thresholdChars', 'headChars', 'tailChars']
  if (!Object.keys(value).every(key => allowed.includes(key))) return false
  return (value.thresholdChars === undefined || isPositiveTokens(value.thresholdChars))
    && (value.headChars === undefined || isTokens(value.headChars))
    && (value.tailChars === undefined || isTokens(value.tailChars))
}
const mergeLimits = (base, override) => ({
  thresholdChars: override?.thresholdChars ?? base.thresholdChars,
  headChars: override?.headChars ?? base.headChars,
  tailChars: override?.tailChars ?? base.tailChars,
})
const limitsFit = limits => limits.headChars + PRUNE_MARKER_CHARS + limits.tailChars <= limits.thresholdChars
const minSummaryFits = (configured, maxTokens) => configured === undefined || configured <= maxTokens

const fields = new Map(Object.entries({
  thresholdRatio: isRatio,
  headroomTokens: isTokens,
  retainTail: isBoolean,
  retainRatio: isRatio,
  retainTokens: isTokens,
  quoteRatio: isRatio,
  quoteTokens: isTokens,
  quoteBeforeSummary: isBoolean,
  includeFailedToolCalls: isBoolean,
  summarizationProvider: value => typeof value === 'string',
  summarizationModel: value => typeof value === 'string',
  maxTokens: isPositiveTokens,
  minSummaryTokens: isPositiveTokens,
  maxSummaryOmissions: isTokens,
  summaryToolResultLimits: isToolResultLimits,
  maxPressureFailures: isPositiveTokens,
  compactionRetries: isTokens,
  maxOverflowRetries: isTokens,
}))

function validFields(config, extra) {
  if (!record(config) || !Object.keys(config).every(key => extra.includes(key) || (
    fields.has(key) && (config[key] === undefined || fields.get(key)(config[key]))
  ))) return false
  if (config.retainRatio !== undefined && config.retainTokens !== undefined) return false
  const { summarizationProvider: provider, summarizationModel: model } = config
  return (provider === undefined && model === undefined)
    || (provider !== undefined && model !== undefined && (provider === '') === (model === ''))
}

function retention(config, fallback) {
  if (config.retainTokens !== undefined) return { retainTokens: config.retainTokens }
  if (config.retainRatio !== undefined) return { retainRatio: config.retainRatio }
  return fallback
}

// Mirror the native load-time constraints without evaluating raw Loader expressions.
function locatePolicy(config, provider, model, defaultRetainTail = true) {
  if (!validFields(config, ['auto', 'modelPolicies'])) return null
  const { auto = true, modelPolicies = [], thresholdRatio: ratio = 0.8, headroomTokens: headroom = 65536 } = config
  const maxTokens = config.maxTokens ?? headroom
  const limits = mergeLimits(DEFAULT_TOOL_RESULT_LIMITS, config.summaryToolResultLimits)
  if (typeof auto !== 'boolean' || !Array.isArray(modelPolicies) || !maxTokens
    || !minSummaryFits(config.minSummaryTokens, maxTokens) || !limitsFit(limits)) return null
  const baseMinSummary = config.minSummaryTokens ?? Math.min(DEFAULT_MIN_SUMMARY_TOKENS, maxTokens)
  const retainTail = config.retainTail ?? defaultRetainTail
  const kept = retention(config, { retainRatio: 0.16 })
  const hasRetainTail = defaultRetainTail === false || config.retainTail !== undefined
  if (retainTail && kept.retainRatio >= ratio) return null
  let policy = { ratio, headroom, ...kept, auto, ...(hasRetainTail ? { retainTail } : {}) }
  let exact
  const seen = new Set()
  for (const row of modelPolicies) {
    if (!validFields(row, ['provider', 'model']) || !nonempty(row.provider) || !nonempty(row.model)) return null
    const key = `${row.provider}\u0000${row.model}`
    const rowMaxTokens = row.maxTokens ?? config.maxTokens ?? row.headroomTokens ?? headroom
    const rowLimits = mergeLimits(limits, row.summaryToolResultLimits)
    const rowMinSummary = row.minSummaryTokens ?? baseMinSummary
    if (seen.has(key) || !rowMaxTokens || !minSummaryFits(rowMinSummary, rowMaxTokens)
      || !limitsFit(rowLimits)) return null
    seen.add(key)
    const rowRatio = row.thresholdRatio ?? ratio
    const rowKept = retention(row, kept)
    const rowRetainTail = row.retainTail ?? retainTail
    if (rowRetainTail && rowKept.retainRatio >= rowRatio) return null
    if (row.provider === provider && row.model === model) {
      exact = row
      policy = { ratio: rowRatio, headroom: row.headroomTokens ?? headroom, ...rowKept, auto,
        ...(hasRetainTail || row.retainTail !== undefined ? { retainTail: rowRetainTail } : {}) }
    }
  }
  return { exact, policy }
}

function presetEntry(editor, preset) {
  const declarations = editor?.entries().filter(entry => entry.options.name === PRESET
    && entry.parent && entry.parent === entry.parent.tree.root) ?? []
  if (declarations.some(({ options }) => !record(options.config) || !nonempty(options.config.id))) return null
  const matches = declarations.filter(({ options }) => options.config.id === preset)
  const entry = matches.length === 1 ? matches[0] : null
  return entry?.fiber && nonempty(entry.options.id) && enabled(entry.options) && !entry.disabled ? entry : null
}

function compactionRow(raw, preset) {
  if (!record(raw) || raw.id !== preset || !Array.isArray(raw.plugins)) return null
  const groups = raw.plugins.filter(row => row?.id === 'compaction')
  if (groups.length !== 1) return null
  const [group] = groups
  if (!record(group) || group.name !== 'cordis:group' || group.group !== true || !enabled(group)
    || !record(group.isolate) || group.isolate.compaction !== true || !Array.isArray(group.config)) return null

  const candidates = []
  function scan(rows) {
    return Array.isArray(rows) && rows.every(row => {
      if (!record(row) || !nonempty(row.name) || (row.group != null && typeof row.group !== 'boolean')) return false
      if (row.id === 'compaction-basic' || row.name === BASIC) candidates.push(row)
      return row.group !== true || scan(row.config)
    })
  }
  if (!scan(raw.plugins) || candidates.length !== 1) return null
  const [row] = candidates
  // Another plugin can gate the native row with a literal `disabled: true`; the ratio it declares
  // still applies once that plugin lets go. Expressions cannot be evaluated from here.
  const off = row.disabled === undefined || typeof row.disabled === 'boolean'
  return group.config.includes(row) && row.id === 'compaction-basic' && row.name === BASIC
    && !row.group && off ? { group, row } : null
}

function inspect(ctx, agent, provider, model) {
  const state = { active: null, next: null, choices: [] }
  if (!agent || !nonempty(provider) || !nonempty(model)) return { state }
  const presets = ctx.get?.('agentPresets')
  const preset = presets?.composedPreset(agent.ctx)
  const service = preset === undefined ? ctx.get?.('compaction') : presets.serviceFor(agent, 'compaction')
  const engine = service?.[ORIGINAL] ?? service
  const backend = engine?.ctx?.fiber?.entry?.options?.name
  // A missing engine means another plugin switched native compaction off for this preset; the
  // declaration still names the policy it would run with, so keep it readable and editable.
  const native = engine === undefined || backend === BASIC
    || (backend === undefined && engine?.constructor?.name === 'BasicCompactionEngine')
  if (!native) return { state }
  const defaultRetainTail = typeof engine?.config?.retainTail === 'boolean' ? false : true
  state.active = engine === undefined ? preset === undefined ? null : { auto: false }
    : locatePolicy(engine.config, provider, model, defaultRetainTail)?.policy ?? null
  if (!state.active || preset === undefined) return { state }
  const editor = ctx.configEditor
  const entry = presetEntry(editor, preset)
  const location = compactionRow(entry?.options.config, preset)
  const target = location && locatePolicy(location.row.config === undefined ? {} : location.row.config, provider, model, defaultRetainTail)
  state.next = target?.policy ?? null
  if (state.next?.auto) state.choices = STOPS.filter(ratio => state.next.retainTail === false || ratio > (state.next.retainRatio ?? 0))
  return { state, entry, editor, engine, preset, presets, target, defaultRetainTail }
}

export function readCompaction(ctx, agent, provider, model) {
  try { return inspect(ctx, agent, provider, model).state } catch {
    return { active: null, next: null, choices: [] }
  }
}

export async function setCompaction(ctx, agent, provider, model, ratio, expectedRatio, usable) {
  const stale = () => new ContextWindowError('The preset compaction policy changed. Reload before editing.')
  try {
    const initial = inspect(ctx, agent, provider, model)
    if (!initial.state.next?.auto) throw new ContextWindowError('Automatic compaction cannot be changed for this preset.')
    if (initial.state.next.ratio !== expectedRatio) throw stale()
    const percent = Math.round(ratio * 100)
    const minRatio = initial.state.next.retainTail === false ? 0 : (initial.state.next.retainRatio ?? 0)
    if (!Number.isFinite(ratio) || percent / 100 !== ratio
      || ratio < 0.5 || ratio > 1 || ratio <= minRatio) {
      throw new ContextWindowError('Choose a valid compaction ratio in 1% increments.')
    }
    const { editor, entry, preset, presets, engine } = initial
    async function checkPreset() {
      const availability = await presets.resolve(preset)
      // A registered declaration can still have a failed child composition.
      if (availability.id !== preset || availability.broken !== undefined) {
        throw new ContextWindowError('This preset could not activate. Check the preset settings.')
      }
    }
    function checkBudget(policy) {
      if (usable && usable({ ...policy, ratio }) !== true) {
        throw new ContextWindowError('This compaction ratio does not fit the current token budgets.')
      }
    }
    await checkPreset()
    const unchanged = initial.target.exact?.thresholdRatio === ratio
    if (!unchanged) await editor.edit(entry, raw => {
      const live = inspect(ctx, agent, provider, model)
      const location = compactionRow(raw, preset)
      const config = location?.row.config
      const fresh = location && locatePolicy(config === undefined ? {} : config, provider, model, initial.defaultRetainTail)
      if (live.entry !== entry || live.engine !== engine || live.preset !== preset || live.state.next?.ratio !== expectedRatio
        || !fresh?.policy.auto || fresh.policy.ratio !== expectedRatio
        || (fresh.policy.retainTail !== false && fresh.policy.retainRatio >= ratio)) throw stale()
      checkBudget(fresh.policy)
      const { group, row } = location
      const modelPolicies = fresh.exact
        ? config.modelPolicies.map(policy => policy === fresh.exact ? { ...policy, thresholdRatio: ratio } : policy)
        : [...config?.modelPolicies ?? [], { provider, model, thresholdRatio: ratio }]
      const updatedGroup = { ...group, config: group.config.map(plugin => plugin === row
        ? { ...row, config: { ...config, modelPolicies } } : plugin) }
      return { ...raw, plugins: raw.plugins.map(plugin => plugin === group ? updatedGroup : plugin) }
    })
    if (!unchanged) await checkPreset()
    const updated = inspect(ctx, agent, provider, model)
    if (updated.entry !== entry || updated.engine !== engine || updated.preset !== preset
      || !updated.state.next?.auto || updated.target?.exact?.thresholdRatio !== ratio) {
      throw new ContextWindowError('DeepSeek Harness could not confirm the saved compaction ratio. Reload before editing.')
    }
    if (unchanged) checkBudget(updated.state.next)
    return updated.state
  } catch (error) {
    if (error instanceof ContextWindowError) throw error
    throw new ContextWindowError('DeepSeek Harness could not save the compaction ratio. Check the preset settings.')
  }
}
