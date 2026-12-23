import assert from 'node:assert/strict'
import test from 'node:test'
import { ContextWindowError } from './context-window.js'
import { readCompaction, setCompaction } from './compaction-policy.js'
import { fitsBudget } from './compaction-threshold.js'

const PRESET = '@deepseek-ai/dsh-agent-preset'
const BASIC = '@deepseek-ai/dsh-compaction-basic'
const defaults = { ratio: 0.8, headroom: 65536, retainRatio: 0.16, auto: true }
const choices = Array.from({ length: 51 }, (_, index) => (50 + index) / 100)
const closed = { active: null, next: null, choices: [] }

function declaration(id, config) {
  return { id, name: 'Local preset', plugins: [
    { id: 'shell', name: '@local/shell', disabled: { __jsExpr: 'process.platform !== "win32"' } },
    { id: 'compaction', name: 'cordis:group', group: true, isolate: { compaction: true }, config: [
      { id: 'compaction-basic', name: BASIC, ...(config === undefined ? {} : { config }) },
      { id: 'compact', name: '@deepseek-ai/dsh-command-compact' },
    ] },
  ] }
}

const backend = raw => raw.plugins[1].config[0]
const engine = (config = {}, name = BASIC) => Object.freeze({
  ctx: { fiber: { entry: { options: { name } } } },
  config: Object.freeze({ thresholdRatio: 0.8, headroomTokens: 65536,
    ...config.retainTokens === undefined ? { retainRatio: 0.16 } : {},
    maxTokens: config.headroomTokens ?? 65536, auto: true, modelPolicies: Object.freeze([]), ...config }),
})

function fixture(config, active) {
  const root = { tree: {} }
  root.tree.root = root
  const entry = (id, opts) => ({ parent: root, fiber: { state: 2 }, options: {
    name: PRESET, id: `row-${id}`, config: declaration(id, opts),
  } })
  const chosen = entry('standard', config)
  const sibling = entry('alternate', { thresholdRatio: 0.95 })
  const bound = { preset: 'standard', engine: engine(active) }
  const unscoped = engine({ thresholdRatio: 0.55 })
  const entries = [sibling, chosen]
  const inherited = structuredClone(chosen.options.config)
  const overrides = new Map([['untouched', { config: true }]])
  const state = { beforeEdit: null, transform: null, failure: null, dropEdit: false, broken: undefined }
  const agent = { ctx: {} }
  const registry = {
    composedPreset(ctx) { assert.equal(ctx, agent.ctx); return bound.preset },
    serviceFor(requested, name) { assert.equal(requested, agent); assert.equal(name, 'compaction'); return bound.engine },
    async resolve(id) { return { id, broken: state.broken } },
  }
  const configEditor = {
    entries: () => entries,
    async edit(target, transform) {
      assert.equal(target, chosen)
      state.beforeEdit?.()
      if (state.failure) throw state.failure
      const raw = structuredClone(chosen.options.config)
      state.transform?.(raw)
      const next = transform(raw, structuredClone(inherited))
      if (state.dropEdit) return
      overrides.set(target.options.id, structuredClone(next))
      chosen.options.config = next
    },
  }
  const ctx = { configEditor, get: name => name === 'agentPresets' ? registry : unscoped }
  const read = (provider = 'BearLab', model = 'nova') => readCompaction(ctx, agent, provider, model)
  const set = (ratio, expectedRatio, usable) => setCompaction(ctx, agent, 'BearLab', 'nova', ratio, expectedRatio, usable)
  return { ctx, agent, chosen, sibling, entries, bound, inherited, overrides, state, read, set }
}

test('separates the mounted engine from the editable preset and uses exact provider/model matching', () => {
  const { ctx, agent, read, bound } = fixture({
    thresholdRatio: 0.83, headroomTokens: 50000, retainRatio: 0.6,
    modelPolicies: [{ provider: 'BearLab', model: 'nova', retainTokens: 512, thresholdRatio: 1 }],
  }, { modelPolicies: [{ provider: 'BearLab', model: 'nova', thresholdRatio: 0.74, headroomTokens: 0 }] })
  assert.deepEqual(read(), {
    active: { ...defaults, ratio: 0.74, headroom: 0 },
    next: { ratio: 1, headroom: 50000, retainTokens: 512, auto: true }, choices,
  })
  assert.deepEqual(read('bearlab', 'nova'), {
    active: defaults, next: { ratio: 0.83, headroom: 50000, retainRatio: 0.6, auto: true },
    choices: choices.filter(value => value > 0.6),
  })
  bound.engine = undefined
  assert.deepEqual(read(), {
    active: { auto: false }, next: { ratio: 1, headroom: 50000, retainTokens: 512, auto: true }, choices,
  }, 'a preset without a mounted engine keeps its declared policy and does not inherit the host one')
  bound.preset = undefined
  assert.deepEqual(read(), { ...closed, active: { ...defaults, ratio: 0.55 } })
  assert.deepEqual(readCompaction(ctx, undefined, 'BearLab', 'nova'), closed)
  assert.deepEqual(readCompaction({}, agent, 'BearLab', 'nova'), closed)
})

test('writes only one exact override in the bound preset and leaves already-bound sessions unchanged', async () => {
  const config = {
    compactionRetries: 7, headroomTokens: 50000, retainTokens: 1234,
    modelPolicies: [
      { provider: 'BearLab', model: 'nova', maxTokens: 32768, summarizationProvider: 'summarizer', summarizationModel: 'summary' },
      { provider: 'BearLab', model: 'nova-mini', thresholdRatio: 0.65 },
      { provider: 'Other', model: 'nova', thresholdRatio: 0.9 },
    ],
  }
  const { inherited, sibling, chosen, bound, overrides, read, set } = fixture(config)
  const beforeOther = structuredClone(sibling.options.config)
  const after = await set(0.7, 0.8)
  assert.deepEqual(after.active, defaults)
  assert.deepEqual(after.next, { ratio: 0.7, headroom: 50000, retainTokens: 1234, auto: true })
  const expected = structuredClone(inherited)
  backend(expected).config.modelPolicies[0].thresholdRatio = 0.7
  assert.deepEqual([...overrides], [['untouched', { config: true }], [chosen.options.id, expected]])
  assert.deepEqual(inherited, declaration('standard', config))
  assert.deepEqual(sibling.options.config, beforeOther)
  assert.equal(read('BearLab', 'nova-mini').next.ratio, 0.65)
  assert.equal(read('Other', 'nova').next.ratio, 0.9)
  assert.equal(bound.engine.config.thresholdRatio, 0.8)

  const saved = overrides.get(chosen.options.id)
  await set(0.7, 0.7)
  assert.equal(overrides.get(chosen.options.id), saved, 'an already persisted explicit ratio does not rewrite the profile')
  bound.engine = engine(backend(chosen.options.config).config)
  assert.deepEqual(read().active, after.next, 'the next binding sees the edited policy')
})

test('adds a route override to an existing configless Basic backend at native defaults', async () => {
  const { chosen, read, set } = fixture()
  assert.deepEqual(read(), { active: defaults, next: defaults, choices })
  await set(0.8, 0.8)
  assert.deepEqual(backend(chosen.options.config).config, {
    modelPolicies: [{ provider: 'BearLab', model: 'nova', thresholdRatio: 0.8 }],
  })
})

test('accepts every whole-percent slider step without floating point drift', async () => {
  for (let value = 50; value <= 100; value += 1) {
    const ratio = value / 100
    const { read, set } = fixture()
    const state = await set(ratio, 0.8)
    assert.equal(state.next.ratio, ratio)
    assert.equal(read().next.ratio, ratio)
  }
})

test('keeps the declared ratio editable while another plugin gates the native backend', async () => {
  const { bound, chosen, read, set, overrides } = fixture()
  backend(chosen.options.config).disabled = true
  bound.engine = undefined
  assert.deepEqual(read(), { active: { auto: false }, next: defaults, choices },
    'the declaration still names the ratio native compaction would use')
  await set(0.75, 0.8)
  assert.deepEqual(read().next, { ...defaults, ratio: 0.75 })
  assert.equal(overrides.size, 2, 'the gated row is still writable')
  backend(chosen.options.config).disabled = { __jsExpr: 'process.platform === "linux"' }
  assert.deepEqual(read(), { ...closed, active: { auto: false } })
  await assert.rejects(set(0.7, 0.8), ContextWindowError)
})

test('fails closed for ambiguous declarations, unknown expressions and unsupported or disabled backends', async () => {
  for (const mutate of [
    ({ chosen, entries }) => entries.push({ ...chosen, options: { ...chosen.options, id: 'duplicate' } }),
    ({ chosen }) => { chosen.parent = { tree: chosen.parent.tree } },
    ({ chosen }) => { delete chosen.fiber },
    ({ chosen }) => { chosen.options.disabled = true },
    ({ chosen }) => { chosen.options.config.plugins[1].isolate.compaction = false },
    ({ chosen }) => { chosen.options.config.plugins.push({ ...backend(chosen.options.config), id: 'another' }) },
    ({ chosen }) => { backend(chosen.options.config).name = '@local/other-backend' },
    ({ chosen }) => { backend(chosen.options.config).disabled = { __jsExpr: 'false' } },
    ({ chosen }) => { delete chosen.options.config.plugins[1].config[0] },
    ({ chosen }) => { chosen.options.config.plugins[1].config = { __jsExpr: 'plugins' } },
    ({ chosen }) => { backend(chosen.options.config).config = { thresholdRatio: { __jsExpr: '0.8' } } },
    ({ chosen }) => { backend(chosen.options.config).config = { modelPolicies: [
      { provider: { __jsExpr: '"BearLab"' }, model: 'nova' },
    ] } },
    ({ chosen }) => { backend(chosen.options.config).config = { modelPolicies: [
      { provider: 'BearLab', model: 'nova' }, { provider: 'BearLab', model: 'nova' },
    ] } },
  ]) {
    const view = fixture()
    mutate(view)
    assert.deepEqual(view.read(), { ...closed, active: defaults })
    await assert.rejects(view.set(0.75, 0.8), ContextWindowError)
    assert.equal(view.overrides.size, 1)
  }
  const off = fixture({ auto: false }, { auto: false })
  assert.deepEqual(off.read(), { active: { ...defaults, auto: false }, next: { ...defaults, auto: false }, choices: [] })
  await assert.rejects(off.set(0.75, 0.8), ContextWindowError)
  const alternate = fixture()
  alternate.bound.engine = engine({}, '@local/other-backend')
  assert.deepEqual(alternate.read(), closed)
})

test('rejects invalid raw policies and illegal slider values without overriding native config', async () => {
  for (const config of [
    { thresholdRatio: 0 }, { thresholdRatio: 1.01 }, { thresholdRatio: null }, { thresholdRatio: '0.8' },
    { retainRatio: 0.8 }, { retainRatio: 0.4, retainTokens: 42 }, { headroomTokens: 0 },
    { summarizationProvider: 'only-provider' }, { maxOverflowRetries: 0.5 },
    { modelPolicies: [{ provider: 'Other', model: 'nova', retainRatio: 0.7, thresholdRatio: 0.6 }] },
  ]) {
    const f = fixture(config)
    assert.deepEqual(f.read(), { ...closed, active: defaults })
    await assert.rejects(f.set(0.75, 0.8), ContextWindowError)
    assert.equal(f.overrides.size, 1)
  }
  const f = fixture({ thresholdRatio: 0.80123, retainRatio: 0.65 })
  assert.equal(f.read().next.ratio, 0.80123)
  for (const ratio of [0, 1.01, '0.75', 0.655, 0.651, 0.65, 0.6]) {
    await assert.rejects(f.set(ratio, 0.80123), /valid compaction ratio/)
  }
  assert.equal(f.overrides.size, 1)
  await f.set(1, 0.80123)
  assert.equal(f.read().next.ratio, 1)
})

test('rejects stale writes at the initial check and inside the native transform', async () => {
  const before = fixture()
  await assert.rejects(before.set(0.75, 0.7), /changed/)
  assert.equal(before.overrides.size, 1)

  for (const mutate of [
    view => { view.state.beforeEdit = () => { backend(view.chosen.options.config).config = { thresholdRatio: 0.85 } } },
    view => { view.state.transform = raw => { backend(raw).config = { thresholdRatio: 0.85 } } },
    view => { view.state.beforeEdit = () => { view.bound.preset = 'alternate' } },
    view => { view.state.beforeEdit = () => { view.bound.engine = engine() } },
    view => { view.state.beforeEdit = () => { view.entries[1] = { ...view.chosen } } },
    view => { view.state.transform = raw => { raw.id = 'alternate' } },
  ]) {
    const f = fixture()
    mutate(f)
    await assert.rejects(f.set(0.75, 0.8), ContextWindowError)
    assert.equal(f.overrides.size, 1)
  }
})

test('uses fresh budget inputs and preserves same-ratio edits made elsewhere', async () => {
  const { chosen, overrides, state, set } = fixture()
  state.transform = raw => { backend(raw).config = { headroomTokens: 218000, retainTokens: 10000, compactionRetries: 3 } }
  const usable = policy => fitsBudget(240000, 16000, policy)
  await assert.rejects(set(0.75, 0.8, usable), /does not fit/)
  assert.equal(overrides.size, 1)
  await set(0.75, 0.8, policy => {
    assert.deepEqual(policy, { ratio: 0.75, headroom: 218000, retainTokens: 10000, auto: true })
    return true
  })
  assert.deepEqual(backend(chosen.options.config).config, {
    headroomTokens: 218000, retainTokens: 10000, compactionRetries: 3,
    modelPolicies: [{ provider: 'BearLab', model: 'nova', thresholdRatio: 0.75 }],
  })
})

test('reports native rejections and preset activation problems without claiming successful saves', async () => {
  const f = fixture()
  f.state.broken = 'inactive child plugin'
  await assert.rejects(f.set(0.75, 0.8), /could not activate/)
  f.state.broken = undefined
  f.state.failure = new Error('unsafe override')
  await assert.rejects(f.set(0.75, 0.8), ContextWindowError)
  f.state.failure = null
  f.state.dropEdit = true
  await assert.rejects(f.set(0.75, 0.8), /could not confirm/)
  assert.equal(f.overrides.size, 1)
  f.state.dropEdit = false
  f.state.beforeEdit = () => { f.state.broken = 'new generation failed to load' }
  await assert.rejects(f.set(0.75, 0.8), /could not activate/)
})

test('supports DSH 0.4 resolved compaction config fields and retainTail semantics', async () => {
  const dsh04Config = {
    retainTail: false,
    quoteRatio: 0.16,
    quoteTokens: 32768,
    quoteBeforeSummary: false,
    includeFailedToolCalls: false,
    minSummaryTokens: 16384,
    maxSummaryOmissions: 3,
    summaryToolResultLimits: { thresholdChars: 2048, headChars: 1536, tailChars: 448 },
    maxPressureFailures: 3,
    maxOverflowRetries: 1,
  }
  const f = fixture({ retainRatio: 0.6 }, dsh04Config)
  assert.deepEqual(f.read(), {
    active: { ...defaults, retainTail: false },
    next: { ratio: 0.8, headroom: 65536, retainRatio: 0.6, auto: true, retainTail: false },
    choices,
  })
  const saved = await f.set(0.55, 0.8)
  assert.equal(saved.next.ratio, 0.55)
  assert.equal(saved.next.retainTail, false)

  const invalidLimits = fixture({ summaryToolResultLimits: { thresholdChars: 100, headChars: 80, tailChars: 20 } }, dsh04Config)
  assert.equal(invalidLimits.read().next, null)
  const invalidMinSummary = fixture({ maxTokens: 1024, minSummaryTokens: 2048 }, dsh04Config)
  assert.equal(invalidMinSummary.read().next, null)
  const invalidDefaultMinSummary = fixture({ headroomTokens: 1024 }, dsh04Config)
  assert.equal(invalidDefaultMinSummary.read().next.headroom, 1024)
  const invalidRowMax = fixture({ headroomTokens: 65536, modelPolicies: [{ provider: 'Other', model: 'm', maxTokens: 1024 }] }, dsh04Config)
  assert.equal(invalidRowMax.read().next, null)
  const explicitRetainTail = fixture({ retainTail: true, retainRatio: 0.6 }, dsh04Config)
  assert.deepEqual(explicitRetainTail.read().choices, choices.filter(value => value > 0.6))
  await assert.rejects(explicitRetainTail.set(0.55, 0.8), /valid compaction ratio/)
})
