import assert from 'node:assert/strict'
import test from 'node:test'
import { commentInsertion, exportPng, inspectImageFormat, isEditableImage, noteContext } from './editor.js'
import { cropBounds, createEditorDocument, previewSize, snapshot as documentSnapshot, step, strokeWidthRange } from './editor-document.js'

const viewport = { x: 10, y: 20, width: 30, height: 40 }
const point = (x, y) => ({ x, y })
const note = (id, a, text, view = { x: 0, y: 0, width: 100, height: 100 }) => ({ kind: 'note', id, a, text, view })
const send = (state, intent) => step(state, intent).state
const newDocument = (initialNotes = [], width = 100, height = 100) => createEditorDocument({ width, height, initialNotes })

function addTextNote(state, at, text, pointerId = 1) {
  let next = send(state, { type: 'pointer-down', pointerId, point: at })
  next = send(next, { type: 'pointer-up', pointerId, point: at, moved: false })
  next = send(next, { type: 'edit-change', value: text })
  return send(next, { type: 'edit-finish' })
}

test('a drag commits one annotation, and undo removes it', () => {
  let state = newDocument()
  state = send(state, { type: 'pointer-down', pointerId: 1, point: point(10, 20) })
  state = send(state, { type: 'pointer-move', pointerId: 1, point: point(60, 70), moved: true })
  assert.equal(state.draft.kind, 'rectangle')
  state = send(state, { type: 'pointer-up', pointerId: 1, point: point(60, 70), moved: true })
  assert.equal(state.pointer, null)
  assert.equal(state.draft, null)
  assert.equal(state.operations.length, 1)
  assert.equal(state.operations[0].kind, 'rectangle')
  assert.deepEqual(state.operations[0].a, point(10, 20))
  assert.deepEqual(state.operations[0].b, point(60, 70))
  assert.equal(state.operations[0].color, '#ed3434')
  assert.equal(state.operations[0].weight, 1)
  assert.equal(state.operations[0].size, 8)
  assert.equal(documentSnapshot(state).dirty, true)
  state = send(state, { type: 'undo' })
  assert.deepEqual(state.operations, [])
  assert.equal(documentSnapshot(state).dirty, false)
})

test('save returns the export input and commits the pending text edit', () => {
  let state = newDocument()
  state = send(state, { type: 'tool', tool: 'text' })
  state = send(state, { type: 'pointer-down', pointerId: 1, point: point(20, 30) })
  state = send(state, { type: 'pointer-up', pointerId: 1, point: point(20, 30), moved: false })
  assert.deepEqual(state.editing, { index: null, noteId: 1, point: point(20, 30), value: '' })
  assert.equal(documentSnapshot(state).dirty, false)
  state = send(state, { type: 'edit-change', value: '  Move this control  ' })
  assert.equal(documentSnapshot(state).overlay.preview.text, '  Move this control  ')
  assert.equal(documentSnapshot(state).dirty, true)
  const result = step(state, { type: 'save' })
  const save = result.effects.find(effect => effect.type === 'save')
  assert.ok(save)
  assert.deepEqual(result.effects.map(effect => effect.type), ['clearError', 'save'])
  assert.deepEqual(save.input.view, { x: 0, y: 0, width: 100, height: 100 })
  assert.equal(save.input.commentsChanged, true)
  assert.deepEqual(save.input.notes, [note(1, point(20, 30), 'Move this control')])
  assert.equal(result.state.editing, null)
  assert.equal(result.state.operations.length, 1)
})

test('point notes are normalized to the cropped view and named in the message context', () => {
  let state = newDocument()
  state = send(state, { type: 'tool', tool: 'text' })
  state = addTextNote(state, point(15, 30), 'Move this control', 1)
  state = addTextNote(state, point(90, 90), 'outside', 2)
  state = send(state, { type: 'tool', tool: 'crop' })
  state = send(state, { type: 'pointer-down', pointerId: 3, point: point(10, 20) })
  state = send(state, { type: 'pointer-up', pointerId: 3, point: point(40, 60), moved: true })
  assert.deepEqual(documentSnapshot(state).view, viewport)
  const result = step(state, { type: 'save' })
  const save = result.effects.find(effect => effect.type === 'save')
  assert.ok(save)
  assert.deepEqual(save.input.notes, [note(1, point(5, 10), 'Move this control', { x: 0, y: 0, width: 30, height: 40 })])
  assert.equal(noteContext(save.input.notes, 'sample-edited-note-ab12cd34.png'),
    '[image-attachment: "sample-edited-note-ab12cd34.png"]\n(16.7%, 25.0%): "Move this control"\n[/image-attachment]')
})

test('undoing a crop restores the previous view', () => {
  let state = newDocument()
  state = send(state, { type: 'tool', tool: 'crop' })
  state = send(state, { type: 'pointer-down', pointerId: 1, point: point(10, 20) })
  state = send(state, { type: 'pointer-up', pointerId: 1, point: point(40, 60), moved: true })
  assert.deepEqual(documentSnapshot(state).view, viewport)
  state = send(state, { type: 'undo' })
  assert.deepEqual(documentSnapshot(state).view, { x: 0, y: 0, width: 100, height: 100 })
  assert.equal(state.operations.length, 0)
})

test('editing an existing note updates it in place; cancel keeps the text and empty text deletes it', () => {
  let state = newDocument([note(1, point(15, 30), 'first')])
  state = send(state, { type: 'note-click', noteId: 1, detail: 1 })
  assert.deepEqual(state.editing, { index: 0, noteId: 1, point: point(15, 30), value: 'first' })
  state = send(state, { type: 'edit-change', value: 'changed' })
  assert.equal(documentSnapshot(state).overlay.preview.text, 'changed')
  state = send(state, { type: 'edit-cancel' })
  assert.equal(state.editing, null)
  assert.equal(state.operations[0].text, 'first')
  state = send(state, { type: 'note-click', noteId: 1, detail: 1 })
  state = send(state, { type: 'edit-change', value: 'updated' })
  let result = step(state, { type: 'edit-finish' })
  assert.equal(result.state.operations[0].text, 'updated')
  assert.equal(result.state.editing, null)
  assert.ok(result.effects.some(effect => effect.type === 'focusBoard'))
  assert.ok(result.effects.some(effect => effect.type === 'clearError'))
  state = send(result.state, { type: 'note-click', noteId: 1, detail: 1 })
  state = send(state, { type: 'edit-change', value: '   ' })
  state = send(state, { type: 'edit-finish' })
  assert.deepEqual(state.operations, [])
})

test('editing after a deletion keeps stable ids and the dragged position', () => {
  let state = newDocument([note(1, point(5, 5), 'first'), note(2, point(15, 15), 'second')])
  state = send(state, { type: 'note-click', noteId: 1, detail: 1 })
  state = send(state, { type: 'edit-change', value: '' })
  state = send(state, { type: 'edit-finish' })
  assert.deepEqual(state.operations.map(op => op.id), [2])
  let result = step(state, { type: 'note-key', noteId: 2, point: point(15, 15), key: 'ArrowRight', shiftKey: true })
  state = result.state
  assert.deepEqual(state.operations[0].a, point(16, 15))
  assert.deepEqual(state.operations.at(-1), { kind: 'note-move', id: 2, from: point(15, 15) })
  state = send(state, { type: 'note-click', noteId: 2, detail: 1 })
  assert.equal(state.editing.index, 0)
  assert.deepEqual(state.editing.point, point(16, 15))
  state = send(state, { type: 'edit-change', value: 'updated second' })
  state = send(state, { type: 'edit-finish' })
  assert.deepEqual(state.operations.filter(op => op.kind === 'note'), [note(2, point(16, 15), 'updated second')])
})

test('dragging a marker preserves the grab offset, clamps to the view, and suppresses its click', () => {
  let state = newDocument([note(1, point(66, 50), 'first'), note(2, point(30, 30), 'second')])
  state = send(state, { type: 'note-drag-start', pointerId: 4, noteId: 1, point: point(66, 50), rawPoint: point(70, 50) })
  state = send(state, { type: 'note-drag-move', pointerId: 4, rawPoint: point(108, 50), moved: true })
  assert.deepEqual(state.operations[0].a, point(100, 50))
  assert.equal(documentSnapshot(state).draggingNoteId, 1)
  let result = step(state, { type: 'note-drag-end', pointerId: 4, rawPoint: point(108, 50), moved: true })
  state = result.state
  assert.deepEqual(state.operations[0].a, point(100, 50))
  assert.deepEqual(state.operations.at(-1), { kind: 'note-move', id: 1, from: point(66, 50) })
  assert.equal(state.suppressNoteClick, 1)
  assert.equal(documentSnapshot(state).draggingNoteId, null)
  assert.ok(result.effects.some(effect => effect.type === 'announceNoteMoved'))
  state = send(state, { type: 'note-click', noteId: 1, detail: 1 })
  assert.equal(state.editing, null)
  assert.equal(state.suppressNoteClick, null)
  state = send(state, { type: 'note-click', noteId: 1, detail: 1 })
  assert.equal(state.editing.noteId, 1)
})

test('undo reverses a note move, rewinds its editing point, then cancels the edit before popping further', () => {
  let state = newDocument([note(1, point(10, 10), 'first'), note(2, point(30, 30), 'second')])
  state = send(state, { type: 'note-key', noteId: 1, point: point(10, 10), key: 'ArrowRight', shiftKey: true })
  assert.deepEqual(state.operations[0].a, point(11, 10))
  state = send(state, { type: 'note-click', noteId: 1, detail: 1 })
  assert.equal(state.editing.point.x, 11)
  let result = step(state, { type: 'undo' })
  state = result.state
  assert.deepEqual(state.editing.point, point(10, 10))
  assert.deepEqual(state.operations[0].a, point(10, 10))
  assert.equal(state.operations.length, 2)
  result = step(state, { type: 'undo' })
  state = result.state
  assert.equal(state.editing, null)
  assert.equal(state.operations.length, 2)
  assert.ok(result.effects.some(effect => effect.type === 'focusBoard'))
  state = send(state, { type: 'undo' })
  assert.equal(state.operations.length, 2)
  assert.equal(state.operations[0].id, 1)
  assert.equal(documentSnapshot(state).dirty, false)
})

test('undo restores note text edits and deletions instead of removing the note', () => {
  let state = newDocument([note(1, point(15, 30), 'first')])
  assert.equal(documentSnapshot(state).dirty, false)
  state = send(state, { type: 'undo' })
  assert.deepEqual(state.operations.map(op => op.text), ['first'])
  state = send(state, { type: 'note-click', noteId: 1, detail: 1 })
  state = send(state, { type: 'edit-change', value: 'updated' })
  state = send(state, { type: 'edit-finish' })
  assert.equal(state.operations[0].text, 'updated')
  state = send(state, { type: 'undo' })
  assert.equal(state.operations[0].text, 'first')
  assert.equal(documentSnapshot(state).dirty, false)
  state = send(state, { type: 'note-click', noteId: 1, detail: 1 })
  state = send(state, { type: 'edit-change', value: '' })
  state = send(state, { type: 'edit-finish' })
  assert.deepEqual(state.operations, [])
  state = send(state, { type: 'undo' })
  assert.deepEqual(state.operations.map(op => op.text), ['first'])
  assert.equal(documentSnapshot(state).dirty, false)
})

test('undo after saving a pending note edit restores the previous text', () => {
  let state = newDocument([note(1, point(15, 30), 'first')])
  state = send(state, { type: 'note-click', noteId: 1, detail: 1 })
  state = send(state, { type: 'edit-change', value: 'saved' })
  state = send(state, { type: 'save' })
  assert.equal(state.operations[0].text, 'saved')
  state = send(state, { type: 'undo' })
  assert.equal(state.operations[0].text, 'first')
  assert.equal(documentSnapshot(state).dirty, false)
})

test('keyboard moves the cursor and Enter commits the anchor shape', () => {
  let state = newDocument()
  state = send(state, { type: 'key', key: 'ArrowRight', shiftKey: true, repeat: false, up: false, current: point(50, 50) })
  assert.deepEqual(state.cursor, point(51, 50))
  state = send(state, { type: 'key', key: 'Enter', shiftKey: false, repeat: false, up: false, current: state.cursor })
  assert.deepEqual(state.anchor, point(51, 50))
  state = send(state, { type: 'key', key: 'ArrowRight', shiftKey: true, repeat: false, up: false, current: state.cursor })
  assert.equal(state.draft, null)
  state = send(state, { type: 'key', key: 'ArrowDown', shiftKey: true, repeat: false, up: false, current: state.cursor })
  assert.equal(state.draft.kind, 'rectangle')
  state = send(state, { type: 'key', key: 'Enter', shiftKey: false, repeat: false, up: false, current: state.cursor })
  assert.equal(state.operations.length, 1)
  assert.equal(state.operations[0].kind, 'rectangle')
  assert.deepEqual(state.operations[0].a, point(51, 50))
  assert.deepEqual(state.operations[0].b, point(52, 51))
  assert.equal(state.anchor, null)
  assert.equal(state.draft, null)
})

test('the line tool draws straight lines in any direction and supports the anchor workflow', () => {
  let state = newDocument([], 200, 200)
  state = send(state, { type: 'tool', tool: 'line' })
  state = send(state, { type: 'pointer-down', pointerId: 1, point: point(10, 90) })
  state = send(state, { type: 'pointer-move', pointerId: 1, point: point(190, 90), moved: true })
  assert.equal(state.draft.kind, 'line')
  state = send(state, { type: 'pointer-up', pointerId: 1, point: point(190, 90), moved: true })
  assert.equal(state.operations.length, 1)
  assert.equal(state.operations[0].kind, 'line')
  assert.deepEqual(state.operations[0].a, point(10, 90))
  assert.deepEqual(state.operations[0].b, point(190, 90))
  state = send(state, { type: 'pointer-down', pointerId: 2, point: point(40, 40) })
  state = send(state, { type: 'pointer-up', pointerId: 2, point: point(40, 40), moved: false })
  assert.deepEqual(state.anchor, point(40, 40))
  state = send(state, { type: 'pointer-down', pointerId: 3, point: point(40, 40) })
  state = send(state, { type: 'pointer-up', pointerId: 3, point: point(40, 40), moved: false })
  assert.equal(state.operations.length, 1)
  state = send(state, { type: 'key', key: 'ArrowRight', shiftKey: false, repeat: false, up: false, current: point(40, 40) })
  assert.equal(state.draft.kind, 'line')
  state = send(state, { type: 'key', key: 'Enter', shiftKey: false, repeat: false, up: false, current: state.cursor })
  assert.equal(state.operations.length, 2)
  assert.deepEqual(state.operations[1].a, point(40, 40))
  assert.deepEqual(state.operations[1].b, point(45, 40))
})

test('stroke width scales new shapes, clamps to its range, and leaves existing strokes untouched', () => {
  const base = 1000 / 135
  assert.equal(strokeWidthRange.min, 0.25)
  let state = newDocument([], 1000, 1000)
  state = send(state, { type: 'pointer-down', pointerId: 1, point: point(10, 20) })
  state = send(state, { type: 'pointer-up', pointerId: 1, point: point(120, 220), moved: true })
  assert.equal(state.operations[0].weight, base)
  state = send(state, { type: 'stroke-width', value: 2 })
  assert.equal(state.strokeWidth, 2)
  assert.equal(state.operations[0].weight, base)
  state = send(state, { type: 'pointer-down', pointerId: 2, point: point(30, 30) })
  state = send(state, { type: 'pointer-move', pointerId: 2, point: point(300, 400), moved: true })
  assert.equal(state.draft.weight, base * 2)
  state = send(state, { type: 'pointer-up', pointerId: 2, point: point(300, 400), moved: true })
  assert.equal(state.operations[1].weight, base * 2)
  state = send(state, { type: 'stroke-width', value: 0.25 })
  assert.equal(state.strokeWidth, 0.25)
  state = send(state, { type: 'pointer-down', pointerId: 3, point: point(50, 50) })
  state = send(state, { type: 'pointer-move', pointerId: 3, point: point(500, 600), moved: true })
  assert.equal(state.draft.weight, base * 0.25)
  state = send(state, { type: 'pointer-up', pointerId: 3, point: point(500, 600), moved: true })
  assert.equal(state.operations[2].weight, base * 0.25)
  assert.equal(state.operations[0].weight, base)
  assert.equal(state.operations[1].weight, base * 2)
  state = send(state, { type: 'stroke-width', value: 99 })
  assert.equal(state.strokeWidth, strokeWidthRange.max)
  state = send(state, { type: 'stroke-width', value: 0.1 })
  assert.equal(state.strokeWidth, strokeWidthRange.min)
  state = send(state, { type: 'stroke-width', value: -1 })
  assert.equal(state.strokeWidth, strokeWidthRange.min)
})

test('changing the tool or cancelling a pointer drops an in-progress gesture', () => {
  let state = newDocument()
  state = send(state, { type: 'pointer-down', pointerId: 1, point: point(10, 10) })
  state = send(state, { type: 'pointer-move', pointerId: 1, point: point(30, 30), moved: true })
  state = send(state, { type: 'pointer-cancel', pointerId: 1 })
  assert.equal(state.pointer, null)
  assert.equal(state.draft, null)
  assert.equal(state.operations.length, 0)
  state = send(state, { type: 'pointer-down', pointerId: 2, point: point(10, 10) })
  state = send(state, { type: 'pointer-move', pointerId: 2, point: point(30, 30), moved: true })
  state = send(state, { type: 'tool', tool: 'arrow' })
  assert.equal(state.pointer, null)
  assert.equal(state.draft, null)
  assert.equal(state.tool, 'arrow')
})

test('clicking another note commits the pending edit and opens the clicked one', () => {
  let state = newDocument([note(1, point(15, 30), 'first'), note(2, point(50, 60), 'second')])
  state = send(state, { type: 'note-click', noteId: 1, detail: 1 })
  state = send(state, { type: 'edit-change', value: 'updated first' })
  state = send(state, { type: 'note-click', noteId: 2, detail: 1 })
  assert.equal(state.editing.noteId, 2)
  assert.equal(state.editing.index, 1)
  assert.equal(state.operations[0].text, 'updated first')
})

test('crop sorts both corners, snaps outward to pixel edges, and clamps to the active view', () => {
  assert.deepEqual(cropBounds(point(99, 51.1), point(12.4, -5), viewport),
    { x: 12, y: 20, width: 28, height: 32 })
  assert.deepEqual(cropBounds(point(-1, -1), point(1000, 1000), viewport), viewport)
})

test('crop rejects zero-area selections before rounding, including outside the same edge', () => {
  assert.equal(cropBounds(point(14.7, 30), point(14.7, 45.1), viewport), null)
  assert.equal(cropBounds(point(99, 30), point(100, 40), viewport), null)
})

test('the preview is bounded without altering the source coordinate space', () => {
  assert.deepEqual(previewSize(12000, 6000), { width: 1440, height: 720 })
  assert.deepEqual(previewSize(1, 12000), { width: 1, height: 1440 })
  assert.deepEqual(previewSize(300, 640), { width: 300, height: 640 })
})

test('zoom raises the backing-store cap up to the source pixels and the hard side limit', () => {
  assert.deepEqual(previewSize(3000, 2000, 1), { width: 1440, height: 960 })
  assert.deepEqual(previewSize(3000, 2000, 2), { width: 2880, height: 1920 })
  assert.deepEqual(previewSize(3000, 2000, 8), { width: 3000, height: 2000 })
  assert.deepEqual(previewSize(12000, 6000, 8), { width: 4096, height: 2048 })
  assert.deepEqual(previewSize(300, 200, 4), { width: 300, height: 200 })
})

test('comment blocks insert at a collapsed detect-coordinate caret without replacing a selection', () => {
  const block = '[image-attachment: "sample.png"]\n(11.5%, 20.3%): "This place needs a change"\n[/image-attachment]'
  const insertion = commentInsertion(block, '@a-long-reference-chip', { start: 1, end: 2, draftRev: 7 }, 'sample.png')
  assert.deepEqual(insertion, {
    text: `\n\n${block}\n\n`,
    span: { start: 2, end: 2, draftRev: 7 },
  })
})

test('re-editing replaces the image block and updates its filename', () => {
  const legacyBlock = '【Smoother DSH 图片批注："old.png"】\nold notes\n【/Smoother DSH 图片批注："old.png"】';
  const draft = `Please inspect this.\n\n${legacyBlock}\n\n`;
  const newBlock = '[image-attachment: "new.png"]\n(11.5%, 20.3%): "new notes"\n[/image-attachment]';
  const insertion = commentInsertion(newBlock, draft, { start: draft.length, end: draft.length, draftRev: 8 }, 'new.png', 'old.png');
  assert.equal(insertion.text, `${newBlock}\n\n`);
  assert.equal(draft.slice(insertion.span.start, insertion.span.end), `${legacyBlock}\n\n`);
  assert.equal(commentInsertion(newBlock, draft, { start: draft.length, end: draft.length }, 'new.png', 'old.png').span.start, insertion.span.start);
});

test('removing the last point note deletes its entire managed block', () => {
  const block = '[image-attachment: "sample.png"]\n(11.5%, 20.3%): "old notes"\n[/image-attachment]';
  const draft = `Please inspect this.\n\n${block}\n\n`;
  const removal = commentInsertion('', draft, { start: draft.length, end: draft.length }, 'sample.png');
  assert.equal(draft.slice(removal.span.start, removal.span.end), `\n\n${block}\n\n`);
  assert.equal(removal.text, '');
  assert.equal(commentInsertion('', 'ordinary draft', { start: 0, end: 0 }, 'sample.png'), null);
});

test('removing a block at the start of the draft leaves no leading separator', () => {
  const block = '[image-attachment: "sample.png"]\n(11.5%, 20.3%): "old notes"\n[/image-attachment]';
  const draft = `\n\n${block}\n\nhello`;
  const removal = commentInsertion('', draft, { start: draft.length, end: draft.length }, 'sample.png');
  assert.equal(draft.slice(removal.span.start, removal.span.end), `\n\n${block}\n\n`);
  assert.equal(removal.text, '');
  assert.equal(draft.slice(0, removal.span.start) + removal.text + draft.slice(removal.span.end), 'hello');
});

test('existing note blocks map past reference chips into detect coordinates', () => {
  const chip = '@a-very-long-file-reference.ts';
  const occurrences = [{ offset: 0, length: chip.length, clipboardText: chip }];
  const block = '[image-attachment: "sample.png"]\n(11.5%, 20.3%): "old notes"\n[/image-attachment]';
  const draft = `${chip}\n\n${block}\n\nhello`;
  const replacement = commentInsertion(block, draft, { start: 99, end: 99, draftRev: 4 }, 'sample.png', 'sample.png', occurrences);
  assert.deepEqual(replacement.span, { start: 3, end: 3 + block.length + 2, draftRev: 4 });
  const removal = commentInsertion('', draft, { start: 99, end: 99, draftRev: 4 }, 'sample.png', 'sample.png', occurrences);
  assert.deepEqual(removal.span, { start: 1, end: 5 + block.length, draftRev: 4 });
  assert.equal(removal.text, '\n\n');
});

test('point note text is JSON-quoted inside the compact attachment block', () => {
  const text = 'say "left"'
  assert.equal(noteContext([note(1, point(11.5, 20.3), text)], 'cat.png'),
    `[image-attachment: "cat.png"]\n(11.5%, 20.3%): ${JSON.stringify(text)}\n[/image-attachment]`);
});

function image(type, parts, name = 'test') {
  return new File(parts, name, { type })
}

function pngChunk(name, data) {
  const chunk = Buffer.alloc(12 + data.length)
  chunk.writeUInt32BE(data.length)
  chunk.write(name, 4, 'ascii')
  Buffer.from(data).copy(chunk, 8)
  // The browser decoder, not the container probe, validates CRCs and pixel data.
  return chunk
}

function png(...chunks) {
  return image('image/png', [Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk('IHDR', Buffer.alloc(13)), ...chunks])
}

function webp(fourCC, data) {
  const bytes = Buffer.alloc(20 + data.length + data.length % 2)
  bytes.write('RIFF', 0, 'ascii')
  bytes.writeUInt32LE(bytes.length - 8, 4)
  bytes.write('WEBP', 8, 'ascii')
  bytes.write(fourCC, 12, 'ascii')
  bytes.writeUInt32LE(data.length, 16)
  Buffer.from(data).copy(bytes, 20)
  return image('image/webp', [bytes])
}

test('only PNG, JPEG and WebP MIME types make attachments editable', () => {
  for (const mime of ['image/png', 'image/jpeg', 'image/webp']) assert.equal(isEditableImage(image(mime, [])), true)
  for (const mime of ['image/gif', 'image/apng', 'image/svg+xml', '']) assert.equal(isEditableImage(image(mime, [], 'test.png')), false)
  assert.equal(isEditableImage(null), false)
})

test('recognizes a GIF header even when mislabeled as an editable MIME type', async () => {
  for (const signature of ['GIF87a', 'GIF89a']) {
    assert.equal(await inspectImageFormat(image('image/gif', [signature])), 'animated')
    assert.equal(await inspectImageFormat(image('image/png', [signature])), 'animated')
  }
})

test('finds an APNG control chunk before IDAT, and skips metadata by its declared length', async () => {
  const metadata = pngChunk('iTXt', Buffer.concat([Buffer.from('acTL'), Buffer.alloc(20000)]))
  const firstFrame = pngChunk('IDAT', [1, 2, 3])
  const animationControl = pngChunk('acTL', [0, 0, 0, 2, 0, 0, 0, 0])
  assert.equal(await inspectImageFormat(png(metadata, animationControl, firstFrame)), 'animated')
  assert.equal(await inspectImageFormat(png(metadata, firstFrame, animationControl)), 'static')
  assert.equal(await inspectImageFormat(png(metadata, pngChunk('IEND', []))), 'invalid')
})

test('uses the animation bit in extended WebP, and handles simple WebP variants', async () => {
  assert.equal(await inspectImageFormat(webp('VP8X', [2, ...Array(9).fill(0)])), 'animated')
  assert.equal(await inspectImageFormat(webp('VP8X', [16, ...Array(9).fill(0)])), 'static')
  assert.equal(await inspectImageFormat(webp('VP8 ', [1])), 'static')
  assert.equal(await inspectImageFormat(webp('VP8L', [1])), 'static')
  assert.equal(await inspectImageFormat(webp('VP8X', [2])), 'invalid')
})

test('PNG export keeps point comments out of the image and preserves the edited suffix', async () => {
  const source = {}
  const original = image('image/jpeg', ['unchanged'], 'sample.jpg')
  const retained = image('image/png', ['unchanged'], 'sample-edited.png')
  let commentPainted = false
  const ctx = {
    clearRect() {},
    drawImage: (...args) => assert.deepEqual(args, [source, 10, 20, 30, 40, 0, 0, 30, 40]),
    translate: (...args) => assert.deepEqual(args, [-10, -20]),
    fillText() { commentPainted = true },
  }
  const canvas = {
    getContext: () => ctx,
    toBlob(callback, type) {
      assert.equal(type, 'image/png')
      assert.equal(this.width, 30)
      assert.equal(this.height, 40)
      callback(new Blob(['mock PNG'], { type }))
    },
  }
  const documentBefore = Object.getOwnPropertyDescriptor(globalThis, 'document')
  globalThis.document = { createElement: () => canvas }
  try {
    const output = await exportPng(source, original, viewport, [note(1, point(15, 30), 'Keep this text out of the PNG')])
    assert.equal(output.name, 'sample-edited.png')
    assert.equal(output.type, 'image/png')
    assert.equal(commentPainted, false)
    assert.equal(await original.text(), 'unchanged')
    assert.equal((await exportPng(source, retained, viewport, [])).name, output.name)
    assert.equal(canvas.width, 0)
    assert.equal(canvas.height, 0)
    await assert.rejects(exportPng(source, original, { ...viewport, width: 8193 }, []), /Canvas size limit/)
  } finally {
    if (documentBefore) Object.defineProperty(globalThis, 'document', documentBefore)
    else delete globalThis.document
  }
})

test('PNG export draws a straight line as one stroke at its stored weight', async () => {
  const calls = []
  const ctx = {
    clearRect() {}, drawImage() {}, translate() {},
    beginPath() { calls.push('beginPath') },
    moveTo(x, y) { calls.push(['moveTo', x, y]) },
    lineTo(x, y) { calls.push(['lineTo', x, y]) },
    stroke() { calls.push(['stroke', this.lineWidth]) },
  }
  const canvas = { getContext: () => ctx, toBlob(callback) { callback(new Blob(['mock PNG'], { type: 'image/png' })) } }
  const documentBefore = Object.getOwnPropertyDescriptor(globalThis, 'document')
  globalThis.document = { createElement: () => canvas }
  try {
    const line = { kind: 'line', a: point(15, 30), b: point(25, 35), color: '#ed3434', weight: 3 }
    await exportPng({}, image('image/png', ['unchanged'], 'sample.png'), viewport, [line])
    assert.deepEqual(calls, ['beginPath', ['moveTo', 15, 30], ['lineTo', 25, 35], ['stroke', 3]])
  } finally {
    if (documentBefore) Object.defineProperty(globalThis, 'document', documentBefore)
    else delete globalThis.document
  }
})

test('rejects truncated chunk headers and rejects a MIME/signature mismatch', async () => {
  const validPng = png(pngChunk('IDAT', [1, 2, 3]))
  const validWebp = webp('VP8X', [2, ...Array(9).fill(0)])
  const jpeg = Buffer.from([255, 216, 255, 224])
  assert.equal(await inspectImageFormat(image('image/jpeg', [jpeg])), 'static')
  assert.equal(await inspectImageFormat(image('image/png', [jpeg])), 'invalid')
  assert.equal(await inspectImageFormat(image('image/png', [validPng.slice(0, -3)])), 'invalid')
  assert.equal(await inspectImageFormat(image('image/webp', [validWebp.slice(0, -1)])), 'invalid')
})
