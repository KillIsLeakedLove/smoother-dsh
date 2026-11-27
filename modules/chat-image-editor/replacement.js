// Match the exact File admitted by the composer, not its user-editable name.
export function nextReplacement(tx, { attachments, uploads, inline, canAcceptDrop, mayRemove }) {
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
