import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gripMove, maxDraftHeight, resizeHeight, restoreHeight } from './height.js';

test('manual sizing caps the draft and leaves room for the surrounding composer and chat', () => {
  assert.equal(maxDraftHeight(800, 130), 480);
  assert.equal(maxDraftHeight(400, 180), 172);
  assert.equal(maxDraftHeight(40, 0), 52);
});

test('resizing stops at both limits without reversing the direction of a drag', () => {
  assert.equal(resizeHeight(132, 40, 480), 172);
  assert.equal(resizeHeight(132, -30, 480), 102);
  assert.equal(resizeHeight(132, -100, 480), 52);
  assert.equal(resizeHeight(132, 600, 480), 480);
  assert.equal(resizeHeight(336, 32, 240), 336);
  assert.equal(resizeHeight(36, -32, 240), 36);
});

test('horizontal movement suppresses a grip click without changing the height', () => {
  const gesture = { startX: 60, startY: 100, resizing: false, moved: false };
  assert.equal(gripMove(gesture, 61, 99), 0);
  assert.equal(gesture.moved, false);
  assert.equal(gripMove(gesture, 90, 99), 0);
  assert.equal(gesture.moved, true);
  assert.equal(gripMove(gesture, 60, 100), 0);
  assert.equal(gesture.moved, true);
  assert.equal(gripMove(gesture, 60, 91), 9);
  assert.equal(gripMove(gesture, 60, 99), 1);
});

test('only stored integer heights can override automatic sizing', () => {
  assert.equal(restoreHeight('240'), 240);
  for (const bad of [null, 'auto', '', '30', '240.5', '240px', 'Infinity']) {
    assert.equal(restoreHeight(bad), null);
  }
});
