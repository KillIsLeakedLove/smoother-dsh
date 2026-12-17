import assert from 'node:assert/strict'
import { isDeepStrictEqual } from 'node:util'
import test from 'node:test'
import { ContextWindowError, createContextWindow } from './context-window.js'

const pi = '@deepseek-ai/dsh-llm-pi-ai'
const account = '@deepseek-ai/dsh-llm-deepseek-account'
const stops = [272000, 400000, 500000, 600000, 700000, 800000, 900000, 1000000]
const custom = (model = { id: 'nova', contextWindow: 1048576 }) => ({
  providers: {
    BearLab: { api: 'openai-responses', models: [model, { id: 'nova-mini', contextWindow: 400000 }], headers: { route: 'test' } },
    Other: { models: [{ id: 'nova', contextWindow: 500000 }] },
  },
})

function fixture({
  family = pi, provider = 'BearLab', config, base = {}, catalogWindow = 1048576,
  fallback = 131072, declared = true, defaultMaxTokens, catalog = ['nova'],
} = {}) {
  let user = config === undefined ? undefined : structuredClone(config)
  let revision = 0
  const baselines = new Map()
  const path = family === pi ? ['providers', provider] : []
  const entry = { options: { id: 'custom-owner', name: family, config: structuredClone(user ?? base) } }
  const writes = []
  const journal = []
  const options = { beforeEdit: null, beforeCommit: null, afterEdit: null, save: null, failWith: null }
  const routes = [{ provider, settingsNs: 'custom-owner', settingsPath: path, declared }]
  function external(next) {
    user = next
    const effective = user ?? base
    if (!isDeepStrictEqual(entry.options.config, effective)) revision += 1
    entry.options.config = structuredClone(effective)
  }
  const ctx = {
    llm: {
      listConfigurableProviders: () => routes,
      async resolveModelInfo(provider, model) {
        const value = entry.options.config
        const scope = family === pi ? value.providers?.[provider] : value
        const listed = scope?.models?.find(row => row.id === model)
        const override = scope?.modelOverrides?.[model]
        const hasCatalog = family === account || !declared
        const contextWindow = listed?.contextWindow ?? override?.contextWindow
          ?? (hasCatalog && catalog.includes(model) ? catalogWindow : scope?.defaultContextWindow ?? fallback)
        if (contextWindow === undefined) throw new Error('missing model')
        return { provider, id: model, context: { contextWindow },
          defaultMaxTokens: listed?.maxTokens ?? override?.maxTokens ?? (family === account ? scope?.maxTokens : undefined) ?? defaultMaxTokens }
      },
      async listModels(provider) { return catalog.map(id => ({ provider, id })) },
    },
    settings: {
      describe(opts) {
        assert.deepEqual(opts, { redactSecrets: true })
        const value = structuredClone(entry.options.config)
        if (family === account) value.defaultContextWindow ??= fallback
        return [{ ns: entry.options.id, revision, value, base: structuredClone(base), user: structuredClone(user ?? {}) }]
      },
    },
    configEditor: {
      entries: () => [entry],
      async edit(target, change) {
        assert.equal(target, entry)
        options.beforeEdit?.()
        if (options.failWith) throw new Error(options.failWith)
        const next = change(structuredClone(entry.options.config), structuredClone(base))
        options.beforeCommit?.()
        writes.push(next)
        external(isDeepStrictEqual(next, base) ? undefined : next)
        options.afterEdit?.()
      },
    },
  }
  const get = (provider, model) => baselines.get(JSON.stringify([provider, model]))
  const save = async (provider, model, datum) => {
    await options.save?.(datum)
    journal.push(datum)
    const key = JSON.stringify([provider, model])
    if (datum === null) baselines.delete(key)
    else baselines.set(key, JSON.parse(JSON.stringify(datum)))
  }
  const makeControl = () => createContextWindow(ctx, get, save)
  return { makeControl, control: makeControl(), options, entry, writes, journal, routes, external, get, ctx, profile: () => user }
}

test('limits output choices to the original cap and both budget inputs, then restores only output', async () => {
  const original = custom({ id: 'nova', contextWindow: 272000, maxTokens: 256000 })
  const { ctx, profile, external } = fixture({ config: original })
  const saved = new Map()
  const control = createContextWindow(ctx, (_provider, model) => saved.get(model),
    (_provider, model, value) => value === null ? saved.delete(model) : saved.set(model, value), 'maxTokens')
  const usable = (window, output) => window - output > 65536
  assert.deepEqual((await control.read('BearLab', 'nova', usable)).stops, [32000, 64000, 128000])
  await assert.rejects(control.set('BearLab', 'nova', 256000, usable), /valid/)
  const updated = await control.set('BearLab', 'nova', 64000, usable)
  assert.equal(updated.current, 64000)
  assert.equal(updated.canRestore, false)
  const changed = structuredClone(profile())
  changed.providers.BearLab.models[0].contextWindow = 400000
  external(changed)
  const restorable = await control.read('BearLab', 'nova', usable)
  assert.equal(restorable.canRestore, true)
  assert.equal(restorable.max, 256000)
  assert.equal((await control.set('BearLab', 'nova', null, usable)).current, restorable.max)
  assert.equal(profile().providers.BearLab.models[0].contextWindow, 400000)
})

test('removing the last inherited Pi-AI output cap restores no request reservation', async () => {
  const base = custom({ id: 'nova', contextWindow: 272000, maxTokens: 64000 })
  const { ctx, profile } = fixture({ base })
  let saved
  const output = createContextWindow(ctx, () => saved,
    (_provider, _model, value) => { saved = value ?? undefined }, 'maxTokens')
  await output.set('BearLab', 'nova', 32000)
  delete base.providers.BearLab.models[0].maxTokens
  base.providers.BearLab.defaultMaxTokens = 256000
  assert.equal((await output.set('BearLab', 'nova', null)).current, null)
  assert.equal(Object.hasOwn(profile().providers.BearLab.models[0], 'maxTokens'), false)
  assert.equal(saved, undefined)
})

test('restoring inherited account output checks the updated route cap', async () => {
  const provider = 'deepseek-account'
  const { ctx, profile, external } = fixture({ family: account, provider, config: { maxTokens: 64000 }, catalogWindow: 272000 })
  let saved
  const output = createContextWindow(ctx, () => saved,
    (_provider, _model, value) => { saved = value ?? undefined }, 'maxTokens')
  const usable = (window, reservation) => window - reservation > 65536
  await output.set(provider, 'nova', 32000, usable)
  external({ ...profile(), maxTokens: 256000 })
  assert.equal((await output.read(provider, 'nova', usable)).canRestore, false)
  await assert.rejects(output.set(provider, 'nova', null, usable), ContextWindowError)
  assert.equal(profile().modelOverrides.nova.maxTokens, 32000)

  external({ ...profile(), maxTokens: 128000 })
  assert.equal((await output.set(provider, 'nova', null, usable)).current, 128000)
  assert.deepEqual(profile(), { maxTokens: 128000 })
})

test('restoring either model field leaves the other override in place', async () => {
  const { ctx, profile } = fixture({ family: account, provider: 'deepseek-account', defaultMaxTokens: 128000 })
  let savedOutput, savedWindow
  const window = createContextWindow(ctx, () => savedWindow,
    (_provider, _model, value) => { savedWindow = value ?? undefined }, 'contextWindow', () => savedOutput)
  const output = createContextWindow(ctx, () => savedOutput,
    (_provider, _model, value) => { savedOutput = value ?? undefined }, 'maxTokens', () => savedWindow)
  await output.set('deepseek-account', 'nova', 32000)
  await window.set('deepseek-account', 'nova', 400000)
  await output.set('deepseek-account', 'nova', null)
  assert.deepEqual(profile(), { modelOverrides: { nova: { contextWindow: 400000 } } })
  await window.set('deepseek-account', 'nova', null)
  assert.equal(profile(), undefined)
})

const read = (control, model = 'nova') => control.read('BearLab', model)
const set = (control, window, model = 'nova') => control.set('BearLab', model, window)

test('reads without writing, clamps the list of stops but never rounds the configured cap', async () => {
  const { control, entry, writes, journal } = fixture({ config: custom() })
  assert.deepEqual(await read(control), { max: 1048576, current: 1048576, stops, sliderMin: 1000, sliderMax: 1048000, canEdit: true, canRestore: false })
  assert.deepEqual((await read(control, 'nova-mini')).stops, [272000, 400000])
  for (const illegal of [1048576, '272000', 300001, 271999]) {
    await assert.rejects(set(control, illegal), ContextWindowError)
  }
  assert.equal(entry.options.config.providers.BearLab.models[0].contextWindow, 1048576)
  assert.deepEqual(writes, [])
  assert.deepEqual(journal, [])
  assert.equal((await set(control, 300000)).current, 300000)
})

test('changes only the exact model across repeated changes, restart and restore', async () => {
  const original = custom()
  const { control, makeControl, profile, get, journal } = fixture({ config: original })
  assert.equal((await set(control, 272000)).current, 272000)
  assert.deepEqual(journal.map(entry => [entry.lastApplied, entry.pending]), [[null, 272000], [272000, undefined]])
  const reloaded = makeControl()
  assert.deepEqual(await read(reloaded), { max: 1048576, current: 272000, stops, sliderMin: 1000, sliderMax: 1048000, canEdit: true, canRestore: true })
  assert.equal((await set(reloaded, 1000000)).current, 1000000)
  assert.equal(get('BearLab', 'nova').original.value, 1048576)
  assert.deepEqual(profile(), custom({ id: 'nova', contextWindow: 1000000 }))
  const restored = await set(makeControl(), null)
  assert.equal(restored.current, 1048576)
  assert.equal(restored.canRestore, false)
  assert.deepEqual(profile(), original)
  assert.equal(get('BearLab', 'nova'), undefined)
})

test('restores inherited explicit value by letting DSH remove an identical profile override', async () => {
  const { makeControl, profile, get } = fixture({ base: custom() })
  await set(makeControl(), 400000)
  assert.equal(get('BearLab', 'nova').restoreFromBase, true)
  assert.equal(profile().providers.BearLab.models[0].contextWindow, 400000)
  await set(makeControl(), null)
  assert.equal(profile(), undefined)
})

test('restores an absent model field and preserves settings changed elsewhere', async () => {
  const config = custom({ id: 'nova', maxTokens: 32000 })
  config.providers.BearLab.defaultContextWindow = 1048576
  const { control, profile, external } = fixture({ config })
  await set(control, 272000)
  const changed = structuredClone(profile())
  changed.providers.BearLab.models.reverse()
  changed.providers.Other.models[0].contextWindow = 600000
  external(changed)
  assert.equal((await set(control, null)).current, 1048576)
  assert.deepEqual(profile().providers.BearLab.models[1], { id: 'nova', maxTokens: 32000 })
  assert.equal(profile().providers.Other.models[0].contextWindow, 600000)
})

test('restore checks the live inherited context budget instead of the original ceiling', async () => {
  const config = custom({ id: 'nova', maxTokens: 64000 })
  config.providers.BearLab.defaultContextWindow = 1000000
  const { control, external, profile, get } = fixture({ config })
  const usable = (window, output) => window - output > 65536
  await control.set('BearLab', 'nova', 400000, usable)
  const changed = structuredClone(profile())
  changed.providers.BearLab.defaultContextWindow = 100000
  external(changed)
  assert.equal((await control.read('BearLab', 'nova', usable)).canRestore, false)
  await assert.rejects(control.set('BearLab', 'nova', null, usable), ContextWindowError)
  assert.equal(get('BearLab', 'nova').lastApplied, 400000)
  assert.equal(profile().providers.BearLab.models[0].contextWindow, 400000)

  changed.providers.BearLab.defaultContextWindow = 500000
  external(changed)
  assert.equal((await control.read('BearLab', 'nova', usable)).canRestore, true)
  assert.equal((await control.set('BearLab', 'nova', null, usable)).current, 500000)
  assert.equal(Object.hasOwn(profile().providers.BearLab.models[0], 'contextWindow'), false)
  assert.equal(get('BearLab', 'nova'), undefined)
})

test('rejects an external edit racing with a slider write but allows a fresh edit', async () => {
  const { control, options, profile, external, writes } = fixture({ config: custom() })
  options.beforeEdit = () => external(custom({ id: 'nova', contextWindow: 515000 }))
  await assert.rejects(set(control, 400000), /changed outside/)
  assert.equal(writes.length, 0)
  assert.equal(profile().providers.BearLab.models[0].contextWindow, 515000)
  options.beforeEdit = null
  assert.deepEqual(await read(control), { max: 515000, current: 515000, stops: stops.slice(0, 3), sliderMin: 1000, sliderMax: 515000, canEdit: true, canRestore: false })
  await assert.rejects(set(control, null), ContextWindowError)
  assert.equal((await set(control, 400000)).current, 400000)
  assert.equal((await set(control, null)).current, 515000)
})

test('manual context changes replace the previous slider maximum and restore point', async () => {
  for (const [initial, manual] of [[500000, 1000000], [1000000, 515000]]) {
    const { control, makeControl, external, writes, journal } = fixture({ config: custom({ id: 'nova', contextWindow: initial }) })
    await set(control, 400000)
    external(custom({ id: 'nova', contextWindow: manual }))
    const reloaded = makeControl()
    assert.deepEqual(await read(reloaded), { max: manual, current: manual, stops: stops.filter(stop => stop <= manual), sliderMin: 1000, sliderMax: Math.floor(manual / 1000) * 1000, canEdit: true, canRestore: false })
    await assert.rejects(set(reloaded, null), ContextWindowError)
    if (manual < initial) await assert.rejects(set(reloaded, 1000000), ContextWindowError)
    assert.equal(writes.length, 1)
    assert.equal(journal.length, 2)
    assert.equal((await set(reloaded, 500000)).current, 500000)
    assert.equal((await set(makeControl(), null)).current, manual)
  }
})
test('the latest slider value applies after a manual change since the previous read', async () => {
  const { control, external, get, writes } = fixture({ config: custom() })
  await set(control, 400000)
  await read(control)
  external(custom({ id: 'nova', contextWindow: 1000000 }))
  const updated = await control.set('BearLab', 'nova', 500000)
  assert.equal(updated.current, 500000)
  assert.equal(updated.max, 1000000)
  assert.equal(updated.canRestore, true)
  assert.equal(writes.length, 2)
  assert.equal(get('BearLab', 'nova').max, 1000000)
  assert.equal((await control.set('BearLab', 'nova', null)).current, 1000000)
})

test('a rejected write cannot claim an external change to the requested value', async () => {
  const { control, options, external, get, writes } = fixture({ config: custom() })
  await set(control, 400000)
  const previous = get('BearLab', 'nova')
  options.beforeEdit = () => external(custom({ id: 'nova', contextWindow: 272000 }))
  await assert.rejects(set(control, 272000), /changed outside/)
  assert.equal(writes.length, 1)
  assert.deepEqual(get('BearLab', 'nova'), previous)
  assert.equal((await read(control)).canRestore, false)
})


test('rejects a stale maximum when the configured fallback changes during the save', async () => {
  const config = custom({ id: 'nova' })
  config.providers.BearLab.defaultContextWindow = 1048576
  const { control, options, external, writes } = fixture({ config })
  options.beforeEdit = () => {
    const changed = structuredClone(config)
    changed.providers.BearLab.defaultContextWindow = 300000
    external(changed)
  }
  await assert.rejects(set(control, 400000), /changed outside/)
  assert.deepEqual(writes, [])
})

test('serializes settings writes and recovers a durable pending value after finalization fails', async () => {
  const { control, makeControl, options, profile, get } = fixture({ config: custom() })
  options.save = datum => {
    if (datum?.lastApplied === 272000 && !Object.hasOwn(datum, 'pending')) throw new Error('private storage error')
  }
  const results = await Promise.allSettled([set(control, 272000), set(control, 400000)])
  assert.equal(results[0].status, 'rejected')
  assert.match(results[0].reason.message, /restore information/)
  assert.equal(results[1].value.current, 400000)
  assert.equal(get('BearLab', 'nova').lastApplied, 400000)
  assert.equal((await set(makeControl(), null)).current, 1048576)
  assert.deepEqual(profile(), custom())
})

test('does not edit if the native Host write or the initial baseline save fails', async () => {
  const { control, options, journal, writes } = fixture({ config: custom() })
  options.save = () => { throw new Error('secret') }
  await assert.rejects(set(control, 272000), {
    message: 'Unable to save the context window restore information.',
  })
  assert.deepEqual(journal, [])
  options.save = null
  options.failWith = 'Host rejection containing a secret'
  await assert.rejects(set(control, 272000), {
    message: 'DeepSeek Harness could not save the model context window. Check the model settings.',
  })
  assert.deepEqual(writes, [])
  assert.equal((await read(control)).canEdit, true)
})

test('a rejected native write does not claim a later manual change, preserving the previous restore point', async () => {
  const { control, options, external, get } = fixture({ config: custom() })
  await set(control, 400000)
  const previous = get('BearLab', 'nova')
  options.beforeCommit = () => { throw new Error('native validation failure after transform') }
  await assert.rejects(set(control, 272000), /could not save/)
  assert.deepEqual(get('BearLab', 'nova'), previous)
  external(custom({ id: 'nova', contextWindow: 272000 }))
  assert.equal((await read(control)).canRestore, false)
})

test('a write with unconfirmed completion keeps the pending restore point if config already changed', async () => {
  const { control, options, makeControl } = fixture({ config: custom() })
  options.afterEdit = () => { throw new Error('completion lost after edit') }
  await assert.rejects(set(control, 400000), /could not save/)
  assert.equal((await read(makeControl())).canRestore, true)
  options.afterEdit = null
  assert.equal((await set(makeControl(), null)).current, 1048576)
})

test('can edit supported catalog overrides and removes only override nodes that it created', async () => {
  const config = { providers: { BearLab: { modelOverrides: { other: { name: 'Sibling' } } } } }
  const { control, profile } = fixture({ config, declared: false })
  await set(control, 500000)
  assert.deepEqual(profile().providers.BearLab.modelOverrides, {
    other: { name: 'Sibling' }, nova: { contextWindow: 500000 },
  })
  await set(control, null)
  assert.deepEqual(profile(), config)
})

test('account edits only offered exact catalog models without writing a replacement catalog', async () => {
  const provider = 'deepseek-account'
  const m = 'deepseek-v4-pro'
  const fixtureOptions = { family: account, provider, config: {}, catalog: [m], fallback: 1000000 }
  const { control, profile } = fixture(fixtureOptions)
  assert.equal((await control.read(provider, 'removed-model')).canEdit, false)
  assert.equal((await control.set(provider, m, 400000)).current, 400000)
  assert.deepEqual(profile(), { modelOverrides: { [m]: { contextWindow: 400000 } } })
  await control.set(provider, m, null)
  assert.equal(profile(), undefined)
})

test('unowned, unresolved, expression-based, guessed, and unsafe exact routes are read-only', async () => {
  const differentFamily = fixture({ family: '@deepseek-ai/dsh-llm-deepseek-api-key', config: custom() })
  assert.equal((await read(differentFamily.control)).canEdit, false)
  const duplicate = fixture({ config: custom() })
  duplicate.routes.push({ ...duplicate.routes[0], settingsNs: 'not-the-owner' })
  assert.equal((await read(duplicate.control)).canEdit, false)
  const guessed = fixture({ config: custom({ id: 'nova' }), fallback: 500000 })
  assert.deepEqual(await read(guessed.control), { max: null, current: 500000, stops: [], sliderMin: null, sliderMax: null, canEdit: false, canRestore: false })
  const expression = fixture({ config: custom({ id: 'nova', contextWindow: { __jsExpr: '500000' } }) })
  assert.equal((await read(expression.control)).canEdit, false)
  assert.equal((await read(guessed.control, '__proto__')).canEdit, false)
  guessed.ctx.llm.resolveModelInfo = async () => { throw new Error('information unavailable') }
  assert.deepEqual(await read(guessed.control), { max: null, current: null, stops: [], sliderMin: null, sliderMax: null, canEdit: false, canRestore: false })
})

test('omits stops that provably leave no default request input budget', async () => {
  const { control } = fixture({ config: custom(), defaultMaxTokens: 300000 })
  assert.deepEqual((await read(control)).stops, stops.slice(1))
  await assert.rejects(set(control, 272000), ContextWindowError)
})
