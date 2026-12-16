// The replacement transaction: admit the edit, wait for its upload, insert notes,
// remove the original, and roll back if anything fails.

export const ADMISSION_TIMEOUT = 1500
export const UPLOAD_TIMEOUT = 45000

export function begin(input) {
  return {
    state: {
      file: input.file,
      originalId: input.originalId,
      notes: input.notes,
      noteImageName: input.noteImageName,
      noteText: input.noteText,
      noteSpan: input.noteSpan,
      admitted: false,
      removing: false,
      notesInserted: false,
      inserting: false,
      rollbackRequested: false,
      failure: null,
      phase: 'active',
    },
    // Composer intake is synchronous; a rejected batch never appears in the rail.
    commands: [
      { type: 'armTimer', timer: 'admission', ms: ADMISSION_TIMEOUT },
      { type: 'addFile', file: input.file },
    ],
  }
}

// Match the exact File admitted by the composer, not its user-editable name.
function nextReplacement(tx, { attachments, uploads, inline, canAcceptDrop, mayRemove }) {
  const edited = attachments.find(item => item.kind === 'image' && item.file === tx.file);
  const original = attachments.some(item => item.id === tx.originalId);
  if (tx.removing && !original && edited) return { kind: 'done' };
  if (tx.failure) {
    if (!edited) return { kind: 'rolled-back' };
    if (!mayRemove) return { kind: 'rollback-blocked' };
    return tx.rollbackRequested ? { kind: 'rollback-pending' } : { kind: 'rollback', id: edited.id };
  }
  if (!original) return { kind: 'error', key: 'rail.sourceChanged' };
  if (!edited) return { kind: 'admitting' };
  const upload = uploads[edited.id];
  if (upload?.status === 'error') {
    return { kind: 'error', key: 'rail.uploadFailed', ...(upload.reason ? { reason: upload.reason } : {}) };
  }
  if (!tx.removing && canAcceptDrop && (upload?.status === 'ready' || (inline && !upload))) {
    return { kind: 'remove-original' };
  }
  return { kind: 'waiting' };
}

function advance(state, context, commands = []) {
  let s = state
  for (;;) {
    const next = nextReplacement(s, context)
    if (next.kind === 'done') {
      commands.push({ type: 'finish', ok: true })
      return { state: { ...s, phase: 'succeeded' }, commands }
    }
    if (next.kind === 'rolled-back') {
      commands.push({ type: 'finish', ok: false })
      return { state: { ...s, phase: 'failed' }, commands }
    }
    if (next.kind === 'error') {
      if (s.failure) return { state: s, commands }
      s = { ...s, failure: next.reason === undefined ? { key: next.key } : { key: next.key, reason: next.reason } }
      commands.push({ type: 'clearTimer' })
      continue
    }
    if (next.kind === 'rollback-blocked') {
      if (!s.rollbackRequested) return { state: s, commands }
      s = { ...s, rollbackRequested: false }
      return { state: s, commands }
    }
    if (next.kind === 'rollback') {
      // Keep rollback in the rail even if the user dismisses it while frozen.
      s = { ...s, rollbackRequested: true }
      commands.push({ type: 'removeAttachment', id: next.id })
      return { state: s, commands }
    }
    if (next.kind === 'rollback-pending' || next.kind === 'admitting') return { state: s, commands }
    if (!s.admitted) {
      s = { ...s, admitted: true }
      commands.push({ type: 'clearTimer' }, { type: 'armTimer', timer: 'upload', ms: UPLOAD_TIMEOUT })
    }
    if (next.kind === 'waiting') return { state: s, commands }
    if ((s.noteText || s.noteSpan) && !s.notesInserted) {
      if (!s.inserting) {
        s = { ...s, inserting: true }
        commands.push({ type: 'insertText', text: s.noteText, span: s.noteSpan })
      }
      return { state: s, commands }
    }
    s = { ...s, removing: true }
    commands.push({ type: 'removeAttachment', id: s.originalId })
    return { state: s, commands }
  }
}

export function step(state, event) {
  if (state.phase !== 'active') return { state, commands: [] }
  if (event.type === 'snapshot') return advance(state, event.context)
  if (event.type === 'timeout') {
    if (state.failure) return { state, commands: [] }
    const key = event.timer === 'admission' ? 'rail.notAdded' : 'rail.uploadFailed'
    return advance({ ...state, failure: { key } }, event.context, [{ type: 'clearTimer' }])
  }
  if (event.type === 'insertResult') {
    if (!state.inserting) return { state, commands: [] }
    if (event.ok) return advance({ ...state, inserting: false, notesInserted: true }, event.context)
    return advance({ ...state, inserting: false, failure: { key: 'rail.notesInsertFailed' } }, event.context, [{ type: 'clearTimer' }])
  }
  if (event.type === 'addFailed') {
    if (state.failure) return { state, commands: [] }
    return advance({ ...state, failure: { key: 'rail.notAdded' } }, event.context, [{ type: 'clearTimer' }])
  }
  return { state, commands: [] }
}
