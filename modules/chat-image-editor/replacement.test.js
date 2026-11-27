import assert from 'node:assert/strict';
import test from 'node:test';
import { nextReplacement } from './replacement.js';

const file = new File(['edit'], 'example-edited.png', { type: 'image/png' });
const original = { id: 'original', kind: 'image', file: new File(['original'], 'example.png') };
const edited = { id: 'edited', kind: 'image', file };
const tx = { file, originalId: original.id, removing: false };
const state = overrides => ({ attachments: [original, edited], uploads: {}, inline: false, canAcceptDrop: true, mayRemove: true, ...overrides });

test('do not remove the original until a matching ordinary upload is ready', () => {
  const lookalike = { ...edited, file: new File(['edit'], file.name) };
  assert.equal(nextReplacement(tx, state({ attachments: [original, lookalike] })).kind, 'admitting');
  assert.equal(nextReplacement(tx, state()).kind, 'waiting');
  assert.equal(nextReplacement(tx, state({ uploads: { edited: { status: 'uploading' } } })).kind, 'waiting');
  const ready = { edited: { status: 'ready' } };
  assert.equal(nextReplacement(tx, state({ uploads: ready, canAcceptDrop: false })).kind, 'waiting');
  assert.equal(nextReplacement(tx, state({ uploads: ready })).kind, 'remove-original');
  assert.equal(nextReplacement({ ...tx, removing: true }, state({ attachments: [edited], uploads: ready })).kind, 'done');
});

test('inline sessions confirm by admission; failed or stale sources do not request removal', () => {
  assert.equal(nextReplacement(tx, state({ inline: true })).kind, 'remove-original');
  assert.deepEqual(nextReplacement(tx, state({ uploads: { edited: { status: 'error' } } })), { kind: 'error', key: 'rail.uploadFailed' });
  assert.deepEqual(nextReplacement(tx, state({ attachments: [edited] })), { kind: 'error', key: 'rail.sourceChanged' });
});

test('preserve a permanent upload refusal reason for the editor', () => {
  const reason = 'UNSUPPORTED_IMAGE_TYPE';
  assert.deepEqual(nextReplacement(tx, state({ uploads: { edited: { status: 'error', reason } } })),
    { kind: 'error', key: 'rail.uploadFailed', reason });
});

test('rollback waits for removal permission and targets only the admitted File', () => {
  const failedTx = { ...tx, failure: { key: 'rail.uploadFailed' } };
  const lookalike = { ...edited, id: 'lookalike', file: new File(['edit'], file.name) };
  const attachments = [original, lookalike, edited];
  const uploads = { edited: { status: 'ready' } };
  assert.deepEqual(nextReplacement(failedTx, state({ attachments, uploads, canAcceptDrop: false, mayRemove: false })),
    { kind: 'rollback-blocked' });
  assert.deepEqual(nextReplacement(failedTx, state({ attachments, uploads, canAcceptDrop: false })),
    { kind: 'rollback', id: edited.id });
  const requested = { ...failedTx, rollbackRequested: true };
  assert.deepEqual(nextReplacement(requested, state({ attachments, uploads, canAcceptDrop: false })),
    { kind: 'rollback-pending' });
  assert.deepEqual(nextReplacement(requested, state({ attachments: [original, lookalike], mayRemove: false })),
    { kind: 'rolled-back' });
});

test('a completed replacement is not rolled back by a late timeout', () => {
  const completed = { ...tx, removing: true, failure: { key: 'rail.uploadFailed' } };
  assert.equal(nextReplacement(completed, state({ attachments: [edited] })).kind, 'done');
});
