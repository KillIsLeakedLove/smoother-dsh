import assert from 'node:assert/strict'
import test from 'node:test'
import { commentInsertion, cropBounds, exportPng, inspectImageFormat, isEditableImage, moveNoteOperations, noteContext, notePointFromPointer, notesChanged, notesForView, pendingNoteOperations, previewSize, recordNoteMove, undoOperations } from './editor.js'

const viewport = { x: 10, y: 20, width: 30, height: 40 }
const point = (x, y) => ({ x, y })
const note = (id, a, text, view = viewport) => ({ kind: 'note', id, a, text, view })

test('point notes are normalized to the cropped image and named in the message context', () => {
  const operations = [note(1, point(15, 30), 'Move this control'), note(2, point(90, 90), 'outside')]
  assert.deepEqual(notesForView(operations, null), [])
  const notes = notesForView(operations, viewport)
  assert.deepEqual(notes, [note(1, point(5, 10), 'Move this control', { x: 0, y: 0, width: 30, height: 40 })])
  assert.equal(noteContext(notes, 'sample-edited-note-ab12cd34.png'),
    'Latest point comments for image "sample-edited-note-ab12cd34.png" (complete list; it replaces earlier comments for this image):\n1. (x: 16.7%, y: 25.0%) Move this control')
})

test('comment updates detect crop changes and report removals in the complete list', () => {
  const previous = [note(1, point(20, 20), 'Move this control', { x: 0, y: 0, width: 100, height: 100 })]
  const cropped = [note(1, point(20, 20), 'Move this control', { x: 0, y: 0, width: 50, height: 50 })]
  assert.equal(notesChanged(previous, previous), false)
  assert.equal(notesChanged(cropped, previous), true)
  assert.equal(notesChanged([{ ...previous[0], a: point(21, 20) }], previous), true)
  assert.equal(notesChanged([], previous), true)
  assert.match(noteContext([], 'sample-edited-note-ab12cd34.png'), /none\. Ignore any earlier comments/)
})

test('note edits follow stable ids and retain a dragged position after earlier notes are removed', () => {
  const notes = [note(1, point(5, 5), 'first'), note(2, point(15, 15), 'second')]
  const afterDelete = pendingNoteOperations(notes, { index: 0, noteId: 1, value: '' }, viewport)
  const movedPoint = point(18, 19)
  const afterMove = moveNoteOperations(afterDelete, 2, movedPoint)
  const afterEdit = pendingNoteOperations(afterMove, { index: 1, noteId: 2, value: 'updated second' }, viewport)
  assert.deepEqual(afterEdit, [note(2, movedPoint, 'updated second')])
})

test('drag movement preserves the grab offset while allowing the marker center to reach image edges', () => {
  const view = { x: 0, y: 0, width: 100, height: 100 }
  assert.deepEqual(notePointFromPointer(point(70, 50), point(-4, 0), view), point(66, 50))
  assert.deepEqual(notePointFromPointer(point(108, 50), point(-4, 0), view), point(100, 50))
})

test('dragging a point updates only the matching note operation', () => {
  const notes = [note(1, point(5, 5), 'first'), note(2, point(15, 15), 'second')]
  const movedPoint = point(17, 21)
  assert.deepEqual(moveNoteOperations(notes, 2, movedPoint), [notes[0], note(2, movedPoint, 'second')])
})

test('point movement creates one undo step and undo does not remove another annotation', () => {
  const notes = [note(1, point(5, 5), 'first'), note(2, point(15, 15), 'second'),
    { kind: 'rectangle', id: 3, a: point(0, 0), b: point(10, 10), points: [], view: viewport }]
  const moved = moveNoteOperations(notes, 1, point(8, 9))
  const history = recordNoteMove(moved, 1, point(5, 5), point(8, 9))
  const undone = undoOperations(history)
  assert.deepEqual(undone, notes)
  assert.deepEqual(recordNoteMove(history, 1, point(8, 9), point(8, 9)), history)
})

test('comment text inserts at a collapsed detect-coordinate caret without replacing a selection', () => {
  const insertion = commentInsertion('Latest image comments', '@a-long-reference-chip', { start: 1, end: 2, draftRev: 7 })
  assert.deepEqual(insertion, {
    text: '\n\nLatest image comments\n\n',
    span: { start: 2, end: 2, draftRev: 7 },
  })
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

test('rejects truncated chunk headers and rejects a MIME/signature mismatch', async () => {
  const validPng = png(pngChunk('IDAT', [1, 2, 3]))
  const validWebp = webp('VP8X', [2, ...Array(9).fill(0)])
  const jpeg = Buffer.from([255, 216, 255, 224])
  assert.equal(await inspectImageFormat(image('image/jpeg', [jpeg])), 'static')
  assert.equal(await inspectImageFormat(image('image/png', [jpeg])), 'invalid')
  assert.equal(await inspectImageFormat(image('image/png', [validPng.slice(0, -3)])), 'invalid')
  assert.equal(await inspectImageFormat(image('image/webp', [validWebp.slice(0, -1)])), 'invalid')
})
