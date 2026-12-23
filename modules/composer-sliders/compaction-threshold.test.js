import assert from 'node:assert/strict'
import test from 'node:test'
import { fitsBudget, isRatio, isTokens, pressureThreshold } from './compaction-threshold.js'

const defaults = { ratio: 0.8, headroom: 65536, retainRatio: 0.16, auto: true }

test('mirrors native pressure caps, flooring, and strict retention boundaries', () => {
  assert.equal(pressureThreshold(1000000, 80000, defaults), 800000)
  assert.equal(pressureThreshold(272000, 90000, defaults), 116464)
  assert.equal(pressureThreshold(11, 0, { ratio: 0.75, headroom: 0, retainRatio: 0.1, auto: true }), 8)
  assert.equal(pressureThreshold(20, 10, { ratio: 0.8, headroom: 5, retainTokens: 4, auto: true }), 5)
  assert.equal(pressureThreshold(20, 10, { ratio: 0.8, headroom: 5, retainRatio: 0.5, auto: true }), null)
  assert.equal(pressureThreshold(20, 10, { ratio: 0.8, headroom: 5, retainTokens: 5, auto: true }), null)
  for (const [window, output, policy] of [
    [null, 0, defaults], [0, 0, defaults], [300000, null, defaults], [300000, -1, defaults],
    [300000, 0.5, defaults], [300000, 300000, defaults], [65536, 0, defaults], [300000, 0, null],
    [300000, 0, { ...defaults, auto: false }], [300000, 0, { ...defaults, headroom: -1 }],
    [300000, 0, { ...defaults, ratio: NaN }], [300000, 0, { ...defaults, retainTokens: 0 }],
    [300000, 0, { ...defaults, retainRatio: undefined }],
  ]) assert.equal(pressureThreshold(window, output, policy), null)
})

test('one strict guard rules unreachable retention instead of a client-side copy', () => {
  assert.equal(pressureThreshold(1000000, 80000, { ...defaults, retainRatio: 0.85 }), null)
  assert.equal(pressureThreshold(1000000, 80000, { ...defaults, retainRatio: 0.16, retainTokens: 10000 }), null)
})

test('a budget fits only when it leaves room for an active compaction threshold', () => {
  assert.equal(fitsBudget(1000000, 80000, defaults), true)
  assert.equal(fitsBudget(1000000, 80000, null), true)
  assert.equal(fitsBudget(300000, 0, { ...defaults, auto: false }), true)
  assert.equal(fitsBudget(300000, 300000, defaults), false)
  assert.equal(fitsBudget(300000, 300001, defaults), false)
  assert.equal(fitsBudget(65536, 0, defaults), false)
  assert.equal(fitsBudget(1000000, 80000, { ...defaults, ratio: NaN }), false)
  assert.equal(fitsBudget(1000000, 80000, { ...defaults, retainRatio: 0.85 }), false)
  assert.equal(fitsBudget(1000000, 80000, { ...defaults, retainTail: false, retainRatio: 0.85 }), true)
  assert.equal(pressureThreshold(20, 10, { ratio: 0.8, headroom: 5, retainRatio: 0.5, retainTail: false, auto: true }), 5)
  assert.equal(pressureThreshold(20, 10, { ratio: 0.8, headroom: 10, retainRatio: 0.1, retainTail: false, auto: true }), null)
  assert.equal(fitsBudget(1000000, 80000, { ...defaults, retainRatio: undefined, retainTokens: 10000 }), true)
})

test('token and ratio guards stay narrow', () => {
  assert.equal(isTokens(0), true)
  assert.equal(isTokens(1.5), false)
  assert.equal(isRatio(1), true)
  assert.equal(isRatio(0), false)
  assert.equal(isRatio(NaN), false)
})
