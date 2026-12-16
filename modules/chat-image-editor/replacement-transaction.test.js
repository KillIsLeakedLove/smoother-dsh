import assert from 'node:assert/strict';
import test from 'node:test';
import { ADMISSION_TIMEOUT, UPLOAD_TIMEOUT, begin, step } from './replacement-transaction.js';

const file = new File(['edit'], 'example-edited.png', { type: 'image/png' });
const original = { id: 'original', kind: 'image', file: new File(['original'], 'example.png') };
const edited = { id: 'edited', kind: 'image', file };
const input = { file, originalId: original.id, notes: [], noteImageName: null, noteText: '', noteSpan: null };
const context = overrides => ({ attachments: [original, edited], uploads: {}, inline: false, canAcceptDrop: true, mayRemove: true, ...overrides });
const snapshot = (state, overrides) => step(state, { type: 'snapshot', context: context(overrides) });
const ready = { edited: { status: 'ready' } };

test('admits the edit, waits for a ready upload, then removes the original', () => {
  const started = begin(input);
  assert.deepEqual(started.commands, [
    { type: 'armTimer', timer: 'admission', ms: ADMISSION_TIMEOUT },
    { type: 'addFile', file },
  ]);
  let result = snapshot(started.state, { attachments: [original] });
  assert.equal(result.commands.length, 0);
  assert.equal(result.state.admitted, false);
  result = snapshot(result.state, { uploads: { edited: { status: 'uploading' } } });
  assert.deepEqual(result.commands.map(command => command.type), ['clearTimer', 'armTimer']);
  assert.equal(result.commands[1].ms, UPLOAD_TIMEOUT);
  assert.equal(result.state.admitted, true);
  result = snapshot(result.state, { uploads: ready, canAcceptDrop: false });
  assert.equal(result.commands.length, 0);
  result = snapshot(result.state, { uploads: ready });
  assert.deepEqual(result.commands, [{ type: 'removeAttachment', id: original.id }]);
  assert.equal(result.state.removing, true);
  result = snapshot(result.state, { attachments: [edited], uploads: ready });
  assert.deepEqual(result.commands, [{ type: 'finish', ok: true }]);
  assert.equal(result.state.phase, 'succeeded');
  assert.equal(snapshot(result.state, { uploads: ready }).commands.length, 0);
});

test('inline sessions confirm by admission and remove without an upload record', () => {
  const result = snapshot(begin(input).state, { inline: true, uploads: {} });
  assert.deepEqual(result.commands.map(command => command.type), ['clearTimer', 'armTimer', 'removeAttachment']);
  assert.equal(result.commands[2].id, original.id);
  assert.equal(result.state.removing, true);
});

test('inserts notes before removing the original, and waits for the insert result', () => {
  const withNotes = { ...input, noteText: 'look here', noteSpan: { from: 1, to: 5 } };
  let result = snapshot(begin(withNotes).state, { uploads: ready });
  assert.deepEqual(result.commands.map(command => command.type), ['clearTimer', 'armTimer', 'insertText']);
  assert.equal(result.commands[2].text, 'look here');
  assert.deepEqual(result.commands[2].span, { from: 1, to: 5 });
  assert.equal(result.state.removing, false);
  const pending = snapshot(result.state, { uploads: ready });
  assert.equal(pending.commands.length, 0);
  result = step(result.state, { type: 'insertResult', ok: true, context: context({ uploads: ready }) });
  assert.deepEqual(result.commands, [{ type: 'removeAttachment', id: original.id }]);
  assert.equal(result.state.notesInserted, true);
  assert.equal(result.state.removing, true);
});

test('removes a managed notes block before removing the original image', () => {
  const withRemovedNotes = { ...input, noteText: '', noteSpan: { from: 3, to: 20 } };
  let result = snapshot(begin(withRemovedNotes).state, { uploads: ready });
  assert.deepEqual(result.commands.map(command => command.type), ['clearTimer', 'armTimer', 'insertText']);
  assert.equal(result.commands[2].text, '');
  result = step(result.state, { type: 'insertResult', ok: true, context: context({ uploads: ready }) });
  assert.deepEqual(result.commands, [{ type: 'removeAttachment', id: original.id }]);
});

test('a failed note insertion rolls back the edited file instead of removing the original', () => {
  let result = snapshot(begin({ ...input, noteText: 'look here' }).state, { uploads: ready });
  result = step(result.state, { type: 'insertResult', ok: false, context: context({ uploads: ready }) });
  assert.equal(result.state.failure.key, 'rail.notesInsertFailed');
  assert.deepEqual(result.commands.map(command => command.type), ['clearTimer', 'removeAttachment']);
  assert.equal(result.commands[1].id, edited.id);
  result = snapshot(result.state, { attachments: [original], uploads: ready });
  assert.deepEqual(result.commands, [{ type: 'finish', ok: false }]);
  assert.equal(result.state.phase, 'failed');
});

test('an upload error preserves its reason and rolls back the edited file', () => {
  const reason = 'UNSUPPORTED_IMAGE_TYPE';
  const result = snapshot(begin(input).state, { uploads: { edited: { status: 'error', reason } } });
  assert.equal(result.state.failure.key, 'rail.uploadFailed');
  assert.equal(result.state.failure.reason, reason);
  assert.deepEqual(result.commands.map(command => command.type), ['clearTimer', 'removeAttachment']);
  assert.equal(result.commands[1].id, edited.id);
});

test('a changed source fails before removal and rolls back the edited file', () => {
  const result = snapshot(begin(input).state, { attachments: [edited], uploads: ready });
  assert.equal(result.state.failure.key, 'rail.sourceChanged');
  assert.deepEqual(result.commands, [
    { type: 'clearTimer' },
    { type: 'removeAttachment', id: edited.id },
  ]);
});

test('rollback waits for removal permission and targets only the admitted file', () => {
  let result = snapshot(begin(input).state, { uploads: { edited: { status: 'error' } }, mayRemove: false });
  assert.equal(result.state.failure.key, 'rail.uploadFailed');
  assert.equal(result.state.rollbackRequested, false);
  assert.deepEqual(result.commands, [{ type: 'clearTimer' }]);
  const blocked = snapshot(result.state, { uploads: { edited: { status: 'error' } }, mayRemove: false });
  assert.equal(blocked.commands.length, 0);
  const lookalike = { ...edited, id: 'lookalike', file: new File(['edit'], file.name) };
  result = snapshot(result.state, { attachments: [original, lookalike, edited], uploads: ready, mayRemove: true });
  assert.deepEqual(result.commands, [{ type: 'removeAttachment', id: edited.id }]);
  assert.equal(result.state.rollbackRequested, true);
  const pending = snapshot(result.state, { attachments: [original, lookalike, edited], uploads: ready });
  assert.equal(pending.commands.length, 0);
  result = snapshot(result.state, { attachments: [original, lookalike], uploads: ready });
  assert.deepEqual(result.commands, [{ type: 'finish', ok: false }]);
  assert.equal(result.state.phase, 'failed');
});

test('the admission timeout fails before intake; the upload timeout starts a rollback', () => {
  let result = step(begin(input).state, { type: 'timeout', timer: 'admission', context: context({ attachments: [original] }) });
  assert.equal(result.state.failure.key, 'rail.notAdded');
  assert.deepEqual(result.commands.map(command => command.type), ['clearTimer', 'finish']);
  assert.equal(result.state.phase, 'failed');
  const state = snapshot(begin(input).state, { uploads: { edited: { status: 'uploading' } } }).state;
  assert.equal(state.admitted, true);
  result = step(state, { type: 'timeout', timer: 'upload', context: context({ uploads: { edited: { status: 'uploading' } } }) });
  assert.equal(result.state.failure.key, 'rail.uploadFailed');
  assert.ok(result.commands.some(command => command.type === 'removeAttachment' && command.id === edited.id));
});

test('a rejected add fails the transaction without touching the original', () => {
  const result = step(begin(input).state, { type: 'addFailed', context: context({ attachments: [original] }) });
  assert.equal(result.state.failure.key, 'rail.notAdded');
  assert.deepEqual(result.commands.map(command => command.type), ['clearTimer', 'finish']);
  assert.equal(result.state.phase, 'failed');
});

test('the edited file is matched by File identity, not by its name', () => {
  const lookalike = { ...edited, file: new File(['edit'], file.name) };
  const result = snapshot(begin(input).state, { attachments: [original, lookalike], uploads: ready });
  assert.equal(result.state.phase, 'active');
  assert.equal(result.state.admitted, false);
  assert.equal(result.commands.length, 0);
});

test('a completed replacement is not rolled back by a late timeout', () => {
  let result = snapshot(begin(input).state, { uploads: ready });
  result = snapshot(result.state, { attachments: [edited], uploads: ready });
  assert.equal(result.state.phase, 'succeeded');
  const late = step(result.state, { type: 'timeout', timer: 'upload', context: context({ attachments: [edited], uploads: ready }) });
  assert.equal(late.state, result.state);
  assert.equal(late.commands.length, 0);
});
