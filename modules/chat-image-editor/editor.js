import { ArrowUpRight, Check, Circle, Crop, Hand, MessageSquarePlus, Minus, Pencil, Plus, Square, Undo2, X } from 'lucide-react'

const MAX_PREVIEW_SIDE = 1440
const MAX_ZOOM_SIDE = 4096
const MAX_ZOOM = 8
const MAX_EXPORT_SIDE = 8192
const MAX_EXPORT_PIXELS = 32 * 1024 * 1024
const tools = { pan: Hand, rectangle: Square, ellipse: Circle, arrow: ArrowUpRight, freehand: Pencil, text: MessageSquarePlus, crop: Crop }
const colors = { red: '#ed3434', yellow: '#ffce3a', green: '#24bf75', blue: '#3079f3', white: '#fff', black: '#161616' }
const directions = { ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1] }
const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10]
const tag = (bytes, offset, length = 4) => String.fromCharCode(...bytes.subarray(offset, offset + length))
const readBytes = async (file, offset, length) => new Uint8Array(await file.slice(offset, offset + length).arrayBuffer())

export function isEditableImage(file) {
  return file?.type === 'image/png' || file?.type === 'image/jpeg' || file?.type === 'image/webp'
}

// Stop at the first decisive header; PNG metadata can be skipped without reading its payloads.
export async function inspectImageFormat(file) {
  const head = await readBytes(file, 0, 30)
  if (['GIF87a', 'GIF89a'].includes(tag(head, 0, 6))) return 'animated'
  if (file.type === 'image/png' && pngSignature.every((byte, i) => head[i] === byte)) {
    let offset = 8
    let windowStart = 0
    let bytes = head
    while (offset + 12 <= file.size) {
      if (offset + 8 > windowStart + bytes.length) {
        windowStart = offset
        bytes = await readBytes(file, offset, 4096)
      }
      const i = offset - windowStart
      const length = new DataView(bytes.buffer).getUint32(i)
      const chunk = tag(bytes, i + 4)
      const end = offset + length + 12
      if (end > file.size || length > 0x7fffffff) break
      if (offset === 8 && (chunk !== 'IHDR' || length !== 13)) break
      if (chunk === 'acTL' && length === 8) return 'animated'
      if (chunk === 'IDAT') return 'static'
      if (chunk === 'IEND') break
      offset = end
    }
  }
  if (file.type === 'image/jpeg' && head[0] === 255 && head[1] === 216 && head[2] === 255) return 'static'
  if (file.type === 'image/webp' && head.length >= 20 && tag(head, 0) === 'RIFF' && tag(head, 8) === 'WEBP') {
    const size = new DataView(head.buffer)
    const riffEnd = size.getUint32(4, true) + 8
    const chunkSize = size.getUint32(16, true)
    if (riffEnd <= file.size && 20 + chunkSize + (chunkSize % 2) <= riffEnd) {
      const chunk = tag(head, 12)
      if (chunk === 'VP8X' && chunkSize === 10) return head[20] & 2 ? 'animated' : 'static'
      if ((chunk === 'VP8 ' || chunk === 'VP8L') && chunkSize > 0) return 'static'
    }
  }
  return 'invalid'
}

function clampPoint({ x, y }, { x: left, y: top, width, height }) {
  return { x: Math.max(left, Math.min(left + width, x)), y: Math.max(top, Math.min(top + height, y)) }
}

export function cropBounds(start, end, viewport) {
  const a = clampPoint(start, viewport)
  const b = clampPoint(end, viewport)
  if (a.x === b.x || a.y === b.y) return null
  const x = Math.floor(Math.min(a.x, b.x))
  const y = Math.floor(Math.min(a.y, b.y))
  return { x, y, width: Math.ceil(Math.max(a.x, b.x)) - x, height: Math.ceil(Math.max(a.y, b.y)) - y }
}

// Zoom raises the backing-store cap so magnified detail stays sharp, never beyond the source pixels.
export function previewSize(width, height, zoom = 1) {
  const cap = Math.min(MAX_ZOOM_SIDE, Math.max(MAX_PREVIEW_SIDE, Math.round(MAX_PREVIEW_SIDE * zoom)))
  const scale = Math.min(1, cap / Math.max(width, height))
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

// Reserve scrollbar space in the fit size so appearing scrollbars never resize the board (no jitter).
let scrollbarSide
function scrollbarGutter() {
  if (scrollbarSide == null) {
    const probe = document.createElement('div')
    probe.style.cssText = 'position:absolute;top:-9999px;inline-size:100px;block-size:100px;overflow:scroll;scrollbar-width:thin'
    document.body.appendChild(probe)
    scrollbarSide = probe.offsetWidth - probe.clientWidth
    probe.remove()
  }
  return scrollbarSide
}

function pointInView(point, view) {
  return Boolean(view) && point.x >= view.x && point.x <= view.x + view.width
    && point.y >= view.y && point.y <= view.y + view.height
}

export function notesForView(operations, view) {
  return operations.filter(op => op.kind === 'note' && op.text.trim() && pointInView(op.a, view))
    .map(op => ({ ...op, a: { x: op.a.x - view.x, y: op.a.y - view.y }, view: { x: 0, y: 0, width: view.width, height: view.height } }))
}

export function commentInsertion(text, draft, span) {
  return {
    text: `${draft.trim() ? '\n\n' : ''}${text}\n\n`,
    span: { ...span, start: span.end, end: span.end },
  }
}

export function notesChanged(notes, previousNotes) {
  if (notes.length !== previousNotes.length) return true
  return notes.some((note, index) => {
    const previous = previousNotes[index]
    return !previous || previous.id !== note.id || previous.text.trim() !== note.text.trim()
      || previous.a.x !== note.a.x || previous.a.y !== note.a.y
      || previous.view.width !== note.view.width || previous.view.height !== note.view.height
  })
}

export function noteContext(notes, imageName, previousName = '') {
  const name = JSON.stringify(imageName)
  const renamed = previousName && previousName !== imageName ? ` (renamed from ${JSON.stringify(previousName)})` : ''
  const header = `Latest point comments for image ${name}${renamed} (complete list; it replaces earlier comments for this image):`
  if (!notes.length) return `${header} none. Ignore any earlier comments for this image.`
  const lines = notes.map((note, index) => {
    const x = (note.a.x / note.view.width * 100).toFixed(1)
    const y = (note.a.y / note.view.height * 100).toFixed(1)
    return `${index + 1}. (x: ${x}%, y: ${y}%) ${note.text.trim()}`
  })
  return `${header}\n${lines.join('\n')}`
}

export function pendingNoteOperations(list, active, view) {
  if (!active) return list
  const value = active.value.trim()
  if (active.index === null) return value
    ? [...list.filter(op => op.kind !== 'note-move' || op.id !== active.noteId), { kind: 'note', id: active.noteId, a: active.point, text: value, view }]
    : list.filter(op => op.kind !== 'note-move' || op.id !== active.noteId)
  const index = list.findIndex(op => op.kind === 'note' && op.id === active.noteId)
  if (index < 0) return list
  if (!value) return list.filter((op, current) => current !== index && !(op.kind === 'note-move' && op.id === active.noteId))
  return list.map((op, current) => current === index ? { ...op, text: value } : op)
}

export function moveNoteOperations(operations, noteId, point) {
  return operations.map(op => op.kind === 'note' && op.id === noteId ? { ...op, a: point } : op)
}

export function notePointFromPointer(pointerPoint, offset, view) {
  return clampPoint({ x: pointerPoint.x + offset.x, y: pointerPoint.y + offset.y }, view)
}

export function recordNoteMove(operations, noteId, from, to) {
  if (from.x === to.x && from.y === to.y) return operations
  return [...operations, { kind: 'note-move', id: noteId, from }]
}

export function undoOperations(operations) {
  const last = operations.at(-1)
  if (last?.kind !== 'note-move') return operations.slice(0, -1)
  return moveNoteOperations(operations.slice(0, -1), last.id, last.from)
}

function drawAnnotations(ctx, operations) {
  for (const op of operations) {
    if (op.kind === 'crop' || op.kind === 'note' || op.kind === 'note-move') continue
    const { a, b, color, weight } = op
    ctx.strokeStyle = ctx.fillStyle = color
    ctx.lineWidth = weight
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.beginPath()
    if (op.kind === 'rectangle') {
      ctx.rect(a.x, a.y, b.x - a.x, b.y - a.y)
    } else if (op.kind === 'ellipse') {
      ctx.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(a.x - b.x) / 2, Math.abs(a.y - b.y) / 2, 0, 0, Math.PI * 2)
    } else if (op.kind === 'arrow') {
      const angle = Math.atan2(b.y - a.y, b.x - a.x)
      const head = Math.min(weight * 5, Math.hypot(b.x - a.x, b.y - a.y) / 2)
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.moveTo(b.x - head * Math.cos(angle - Math.PI / 6), b.y - head * Math.sin(angle - Math.PI / 6))
      ctx.lineTo(b.x, b.y)
      ctx.lineTo(b.x - head * Math.cos(angle + Math.PI / 6), b.y - head * Math.sin(angle + Math.PI / 6))
    } else if (op.points.length === 1) {
      ctx.arc(a.x, a.y, weight / 2, 0, Math.PI * 2)
      ctx.fill()
      continue
    } else {
      ctx.moveTo(a.x, a.y)
      for (const point of op.points) ctx.lineTo(point.x, point.y)
    }
    ctx.stroke()
  }
}

function drawBase(canvas, image, view) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return false
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(image, view.x, view.y, view.width, view.height, 0, 0, canvas.width, canvas.height)
  return true
}

function drawOverlay(canvas, view, operations, draft, anchor, cursor) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const sx = canvas.width / view.width
  const sy = canvas.height / view.height
  const unit = 1 / Math.min(sx, sy)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.setTransform(sx, 0, 0, sy, -view.x * sx, -view.y * sy)
  drawAnnotations(ctx, operations)
  if (draft?.kind === 'crop') {
    const box = cropBounds(draft.a, draft.b, view)
    if (box) {
      ctx.beginPath()
      ctx.rect(view.x, view.y, view.width, view.height)
      ctx.rect(box.x, box.y, box.width, box.height)
      ctx.fillStyle = '#0008'
      ctx.fill('evenodd')
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = unit * 2
      ctx.setLineDash([unit * 5, unit * 4])
      ctx.strokeRect(box.x, box.y, box.width, box.height)
      ctx.setLineDash([])
    }
  } else if (draft) {
    drawAnnotations(ctx, [draft])
  }
  for (const p of [anchor, cursor]) {
    if (!p) continue
    ctx.beginPath()
    ctx.arc(p.x, p.y, 5 * unit, 0, Math.PI * 2)
    ctx.fillStyle = '#fff'
    ctx.strokeStyle = '#171717'
    ctx.lineWidth = 2 * unit
    ctx.fill()
    ctx.stroke()
  }
}

export async function exportPng(image, original, view, operations) {
  const { width, height } = view
  if (Math.max(width, height) > MAX_EXPORT_SIDE || width * height > MAX_EXPORT_PIXELS) throw new Error('Canvas size limit')
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  try {
    if (!drawBase(canvas, image, view)) throw new Error('Canvas context unavailable')
    const ctx = canvas.getContext('2d')
    ctx.translate(-view.x, -view.y)
    drawAnnotations(ctx, operations)
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('PNG encoding failed')
    const name = original.name.replace(/\.[^.]+$/, '') || 'image'
    const stem = /-edited$/i.test(name) ? name : `${name}-edited`
    return new File([blob], `${stem}.png`, { type: 'image/png' })
  } finally {
    canvas.width = canvas.height = 0
  }
}

export function createEditor(React, createPortal) {
  const { createElement: h, useEffect, useId, useLayoutEffect, useRef, useState } = React

  return function Editor({ attachment, t, onClose, onSave, busy, error, dismissFailed, initialNotes = [] }) {
    const dialog = useRef(null)
    const cancelButton = useRef(null)
    const base = useRef(null)
    const board = useRef(null)
    const boardBox = useRef(null)
    const viewport = useRef(null)
    const zoomAnchor = useRef(null)
    const pointer = useRef(null)
    const noteDrag = useRef(null)
    const suppressNoteClick = useRef(null)
    const announcementId = useRef(0)
    const anchor = useRef(null)
    const cursor = useRef(null)
    const keyboardStroke = useRef(null)
    const draft = useRef(null)
    const frame = useRef(0)
    const savingLock = useRef(false)
    const id = useId()
    const file = attachment.file
    const [source, setSource] = useState(null)
    const [operations, setOperations] = useState(initialNotes)
    const nextNoteId = useRef(1)
    const [tool, setTool] = useState('rectangle')
    const [color, setColor] = useState('red')
    const [zoom, setZoom] = useState(1)
    const [editing, setEditing] = useState(null)
    const [draggingNoteId, setDraggingNoteId] = useState(null)
    const [moveAnnouncement, setMoveAnnouncement] = useState('')
    const editingRef = useRef(null)
    const noteInput = useRef(null)
    const [saving, setSaving] = useState(false)
    const [localError, setLocalError] = useState('')
    const image = source?.file === file ? source.image : null
    const startingView = image && { x: 0, y: 0, width: image.naturalWidth, height: image.naturalHeight }
    const view = operations.findLast(op => op.kind === 'crop')?.view ?? startingView
    const size = view && previewSize(view.width, view.height, zoom)
    const locked = busy || saving
    const canDraw = Boolean(image && view && localError !== 'loadError')
    const label = (key, values) => t(`editor.${key}`, values)

    useLayoutEffect(() => {
      const node = dialog.current
      node.style.setProperty('--dsh-ie-sb', `${scrollbarGutter()}px`)
      cancelButton.current.setAttribute('autofocus', '')
      node.showModal()
      return () => { if (node.open) node.close() }
    }, [])

    useEffect(() => {
      let alive = true
      let url
      let decoded
      setOperations(initialNotes.map(note => ({ ...note, a: { ...note.a } })))
      nextNoteId.current = Math.max(0, ...initialNotes.map(note => note.id || 0)) + 1
      setLocalError('')
      anchor.current = cursor.current = draft.current = pointer.current = keyboardStroke.current = null
      void (async () => {
        try {
          const format = await inspectImageFormat(file)
          if (!alive) return
          if (format !== 'static') {
            setLocalError(format === 'animated' ? 'animated' : 'loadError')
            return
          }
          url = URL.createObjectURL(file)
          decoded = new Image()
          decoded.src = url
          await decoded.decode()
          if (!decoded.naturalWidth || !decoded.naturalHeight) throw new Error('Image has no size')
          if (alive) setSource({ image: decoded, file })
        } catch {
          if (alive) setLocalError('loadError')
        }
      })()
      return () => {
        alive = false
        decoded?.removeAttribute('src')
        if (url) URL.revokeObjectURL(url)
      }
    }, [file])

    // Zoom keeps the image point under the anchor (cursor or viewport center) fixed while scrolling.
    function applyZoom(next, clientX, clientY) {
      const value = Math.min(MAX_ZOOM, Math.max(1, next))
      if (value === zoom || !boardBox.current || !viewport.current) return
      const box = boardBox.current.getBoundingClientRect()
      const vp = viewport.current
      const rect = vp.getBoundingClientRect()
      const x = clientX ?? rect.left + vp.clientWidth / 2
      const y = clientY ?? rect.top + vp.clientHeight / 2
      zoomAnchor.current = { fx: (x - box.left) / box.width, fy: (y - box.top) / box.height, x, y }
      setZoom(value)
    }

    useLayoutEffect(() => {
      const a = zoomAnchor.current
      zoomAnchor.current = null
      if (!a || !viewport.current || !boardBox.current) return
      const box = boardBox.current.getBoundingClientRect()
      viewport.current.scrollLeft += box.left + a.fx * box.width - a.x
      viewport.current.scrollTop += box.top + a.fy * box.height - a.y
    }, [zoom])

    // A new crop (or its undo) changes the view; show the result fitted again.
    useLayoutEffect(() => { setZoom(1) }, [view?.x, view?.y, view?.width, view?.height])

    useEffect(() => {
      const vp = viewport.current
      if (!vp || !canDraw) return
      const wheel = event => {
        if (event.target instanceof Element && event.target.closest('.dsh-ie-note')) return
        if (locked || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
        event.preventDefault()
        const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? vp.clientHeight : 1
        applyZoom(zoom * Math.exp(-event.deltaY * scale * 0.002), event.clientX, event.clientY)
      }
      vp.addEventListener('wheel', wheel, { passive: false })
      return () => vp.removeEventListener('wheel', wheel)
    }, [canDraw, locked, zoom])

    const paint = () => {
      if (!board.current || !view) return
      const active = editingRef.current
      const activeIndex = active?.index === null ? -1
        : operations.findIndex(op => op.kind === 'note' && op.id === active?.noteId)
      const visible = activeIndex >= 0 ? operations.filter((_, index) => index !== activeIndex) : operations
      let preview = draft.current
      if (active?.value.trim()) {
        preview = active.index === null ? noteOperation(active.point, active.value, active.noteId)
          : activeIndex >= 0 ? { ...operations[activeIndex], text: active.value } : null
      }
      drawOverlay(board.current, view, visible, preview, active ? null : anchor.current, active ? null : cursor.current)
    }
    function repaint() {
      if (!frame.current) frame.current = requestAnimationFrame(() => { frame.current = 0; paint() })
    }

    useLayoutEffect(() => {
      if (!image || !view || !base.current) return
      if (!drawBase(base.current, image, view)) setLocalError('loadError')
    }, [image, view?.x, view?.y, view?.width, view?.height, size?.width, size?.height])
    useLayoutEffect(() => {
      paint()
      return () => {
        cancelAnimationFrame(frame.current)
        frame.current = 0
      }
    }, [image, operations, editing, size?.width, size?.height])

    useLayoutEffect(() => {
      const input = noteInput.current
      if (!input) return
      input.focus()
      input.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      input.setSelectionRange(input.value.length, input.value.length)
    }, [editing?.noteId])

    function resetGesture() {
      const active = pointer.current
      pointer.current = keyboardStroke.current = anchor.current = draft.current = null
      if (active && board.current?.hasPointerCapture(active.id)) board.current.releasePointerCapture(active.id)
      board.current?.removeAttribute('data-panning')
      repaint()
    }

    function operation(a, b, points) {
      const kind = tool
      if (['rectangle', 'ellipse', 'crop'].includes(kind) && (a.x === b.x || a.y === b.y)) return null
      if (kind === 'arrow' && a.x === b.x && a.y === b.y) return null
      const edge = Math.min(view.width, view.height)
      return { kind, a, b, points, color: colors[color], weight: Math.max(1, edge / 135), size: Math.max(8, Math.round(edge / 18)), view }
    }

    function noteOperation(point, value, noteId) {
      return { kind: 'note', id: noteId, a: point, text: value, view }
    }

    function hasChanges(list) {
      return list.some(op => op.kind !== 'note' && op.kind !== 'note-move') || notesChanged(notesForView(list, view), initialNotes)
    }

    function startEdit(next) {
      editingRef.current = next
      setEditing(next)
      repaint()
    }

    function changeEdit(value) {
      const active = editingRef.current
      if (!active) return
      editingRef.current = { ...active, value }
      setEditing(editingRef.current)
      repaint()
    }

    // A blur and the following pointerdown can both land here; the ref makes the commit happen once.
    function finishEdit() {
      const active = editingRef.current
      if (!active) return null
      cancelMarkerDrag(active.noteId)
      editingRef.current = null
      setEditing(null)
      anchor.current = draft.current = null
      const merged = pendingNoteOperations(operations, active, view)
      setOperations(merged)
      if (active.value.trim()) setLocalError('')
      repaint()
      // Hand focus back to the canvas so arrow keys and Enter keep placing notes.
      board.current?.focus({ preventScroll: true })
      return merged
    }

    function cancelMarkerDrag(noteId) {
      const drag = noteDrag.current
      if (!drag || drag.noteId !== noteId) return
      noteDrag.current = null
      setDraggingNoteId(null)
      if (drag.moved) setNotePoint(drag.noteId, drag.origin)
      if (drag.element.hasPointerCapture(drag.pointerId)) drag.element.releasePointerCapture(drag.pointerId)
    }

    function cancelEdit() {
      const active = editingRef.current
      if (!active) return false
      cancelMarkerDrag(active.noteId)
      editingRef.current = null
      setEditing(null)
      if (active.index === null) {
        setOperations(previous => previous.filter(op => op.kind !== 'note-move' || op.id !== active.noteId))
      }
      repaint()
      board.current?.focus({ preventScroll: true })
      return true
    }

    function commit(op) {
      if (!op) return false
      if (op.kind === 'crop') {
        const box = cropBounds(op.a, op.b, view)
        if (!box || (box.width === view.width && box.height === view.height)) return false
        op = { kind: 'crop', view: box }
        if (cursor.current) cursor.current = clampPoint(cursor.current, box)
      }
      anchor.current = draft.current = null
      setOperations(previous => [...previous, op])
      setLocalError('')
      repaint()
      return true
    }

    function selectPoint(point) {
      if (tool === 'freehand') {
        commit(operation(point, point, [point]))
      } else if (tool === 'text') {
        startEdit({ index: null, noteId: nextNoteId.current++, point, value: '' })
      } else if (anchor.current) {
        if (!commit(operation(anchor.current, point))) {
          anchor.current = point
          draft.current = null
        }
      } else {
        anchor.current = point
      }
      repaint()
    }

    function rawPointAtClient(clientX, clientY) {
      const rect = board.current.getBoundingClientRect()
      return { x: view.x + (clientX - rect.left) / rect.width * view.width,
        y: view.y + (clientY - rect.top) / rect.height * view.height }
    }

    function pointAtClient(clientX, clientY) {
      return clampPoint(rawPointAtClient(clientX, clientY), view)
    }

    function pointAt(event) {
      return pointAtClient(event.clientX, event.clientY)
    }

    function setNotePoint(noteId, point) {
      const active = editingRef.current
      if (active?.noteId === noteId) {
        editingRef.current = { ...active, point }
        setEditing(editingRef.current)
      }
      setOperations(previous => moveNoteOperations(previous, noteId, point))
    }

    function announceNoteMoved(noteId) {
      const visible = operations.filter(op => op.kind === 'note' && pointInView(op.a, view))
      const noteIndex = visible.findIndex(op => op.id === noteId)
      const number = noteIndex >= 0 ? noteIndex + 1 : visible.length + 1
      const message = label('noteMoved', { number })
      const announcement = ++announcementId.current
      setMoveAnnouncement('')
      requestAnimationFrame(() => {
        if (announcement === announcementId.current) setMoveAnnouncement(message)
      })
    }

    function markerPointerDown(event, noteId, point) {
      event.stopPropagation()
      if (locked || savingLock.current || noteDrag.current || !event.isPrimary || event.button !== 0) return
      const pointerPoint = rawPointAtClient(event.clientX, event.clientY)
      noteDrag.current = {
        pointerId: event.pointerId, noteId, origin: point, element: event.currentTarget,
        offset: { x: point.x - pointerPoint.x, y: point.y - pointerPoint.y },
        startX: event.clientX, startY: event.clientY, moved: false,
      }
      event.currentTarget.setPointerCapture(event.pointerId)
    }

    function markerPointerMove(event) {
      event.stopPropagation()
      const drag = noteDrag.current
      if (!drag || drag.pointerId !== event.pointerId) return
      if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 4) return
      drag.moved = true
      const pointerPoint = rawPointAtClient(event.clientX, event.clientY)
      const point = notePointFromPointer(pointerPoint, drag.offset, view)
      setDraggingNoteId(drag.noteId)
      setNotePoint(drag.noteId, point)
    }

    function finishMarkerDrag(event, cancelled = false) {
      event.stopPropagation()
      const drag = noteDrag.current
      if (!drag || drag.pointerId !== event.pointerId) return
      if (!cancelled) drag.moved ||= Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) >= 4
      noteDrag.current = null
      setDraggingNoteId(null)
      if (cancelled) {
        if (drag.moved) setNotePoint(drag.noteId, drag.origin)
        return
      }
      if (!drag.moved) return
      const pointerPoint = rawPointAtClient(event.clientX, event.clientY)
      const point = notePointFromPointer(pointerPoint, drag.offset, view)
      setNotePoint(drag.noteId, point)
      setOperations(previous => recordNoteMove(previous, drag.noteId, drag.origin, point))
      suppressNoteClick.current = drag.noteId
      if (point.x !== drag.origin.x || point.y !== drag.origin.y) announceNoteMoved(drag.noteId)
      if (editingRef.current?.noteId === drag.noteId) {
        requestAnimationFrame(() => noteInput.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' }))
      }
    }

    function revealPoint(point) {
      const box = boardBox.current?.getBoundingClientRect()
      const vp = viewport.current
      const rect = vp?.getBoundingClientRect()
      if (!box || !vp || !rect) return
      const x = box.left + (point.x - view.x) / view.width * box.width
      const y = box.top + (point.y - view.y) / view.height * box.height
      const inset = 24
      if (x < rect.left + inset) vp.scrollLeft += x - rect.left - inset
      else if (x > rect.left + vp.clientWidth - inset) vp.scrollLeft += x - rect.left - vp.clientWidth + inset
      if (y < rect.top + inset) vp.scrollTop += y - rect.top - inset
      else if (y > rect.top + vp.clientHeight - inset) vp.scrollTop += y - rect.top - vp.clientHeight + inset
    }

    function markerKeyDown(event, noteId, point) {
      if (noteDrag.current) return
      const direction = directions[event.key]
      if (!direction) return
      event.preventDefault()
      const step = event.shiftKey ? 1 : Math.max(1, Math.min(view.width, view.height) / 40)
      const next = clampPoint({ x: point.x + direction[0] * step, y: point.y + direction[1] * step }, view)
      if (next.x === point.x && next.y === point.y) return
      setNotePoint(noteId, next)
      setOperations(previous => recordNoteMove(previous, noteId, point, next))
      requestAnimationFrame(() => revealPoint(next))
      announceNoteMoved(noteId)
    }

    function markerProps(noteId, point, onActivate = () => toggleNote(noteId)) {
      return {
        onPointerDown: event => markerPointerDown(event, noteId, point),
        onPointerMove: markerPointerMove,
        onPointerUp: finishMarkerDrag,
        onPointerCancel: event => finishMarkerDrag(event, true),
        onLostPointerCapture: event => finishMarkerDrag(event, true),
        onKeyDown: event => markerKeyDown(event, noteId, point),
        onClick: event => {
          event.stopPropagation()
          if (noteDrag.current) return
          const suppress = suppressNoteClick.current === noteId
          suppressNoteClick.current = null
          if (suppress && event.detail > 0) return
          onActivate()
        },
      }
    }

    function pointerDown(event) {
      if (locked || savingLock.current || pointer.current || !event.isPrimary) return
      const rightDrag = event.pointerType === 'mouse' && event.button === 2
      if (!rightDrag && event.button !== 0) return
      if (rightDrag || tool === 'pan') {
        const vp = viewport.current
        if (!vp) return
        if (rightDrag) event.preventDefault()
        pointer.current = { id: event.pointerId, pan: true, rightDrag, x: event.clientX, y: event.clientY,
          scrollLeft: vp.scrollLeft, scrollTop: vp.scrollTop }
        event.currentTarget.setPointerCapture(event.pointerId)
        board.current?.setAttribute('data-panning', '')
        return
      }
      if (editingRef.current) {
        finishEdit()
        // One click commits the note; the text tool needs a second press to place the next one.
        if (tool === 'text') return
      }
      if (keyboardStroke.current) resetGesture()
      const point = pointAt(event)
      pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, start: point, points: [point], moved: false }
      cursor.current = null
      if (tool === 'freehand') draft.current = operation(point, point, pointer.current.points)
      event.currentTarget.setPointerCapture(event.pointerId)
      repaint()
    }

    function pointerMove(event) {
      if (locked || !event.isPrimary) return
      const state = pointer.current
      if (state && state.id !== event.pointerId) return
      if (state?.pan) {
        // Pointerup waits for the last mouse button when both are pressed.
        if (state.rightDrag && (event.buttons & 2) === 0) {
          cancelPointer(event)
          event.currentTarget.releasePointerCapture(event.pointerId)
          return
        }
        const vp = viewport.current
        if (vp) {
          vp.scrollLeft = state.scrollLeft - (event.clientX - state.x)
          vp.scrollTop = state.scrollTop - (event.clientY - state.y)
        }
        return
      }
      if (tool === 'text') return
      const point = pointAt(event)
      if (state) {
        state.moved ||= Math.hypot(event.clientX - state.x, event.clientY - state.y) >= 4
        if (tool === 'freehand') state.points.push(point)
      }
      const start = anchor.current ?? (state?.moved || tool === 'freehand' ? state?.start : null)
      if (start) {
        draft.current = operation(start, point, state?.points)
        repaint()
      }
    }

    function pointerUp(event) {
      const state = pointer.current
      if (!state || state.id !== event.pointerId) return
      if (state.pan) return cancelPointer(event)
      pointer.current = null
      const point = pointAt(event)
      draft.current = null
      if (!locked && !savingLock.current) {
        if (tool === 'freehand') {
          const last = state.points.at(-1)
          if (point.x !== last.x || point.y !== last.y) state.points.push(point)
          commit(operation(state.start, point, state.points))
        } else if (tool !== 'text' && (state.moved || Math.hypot(event.clientX - state.x, event.clientY - state.y) >= 4)) {
          commit(operation(anchor.current ?? state.start, point))
        } else {
          selectPoint(point)
        }
      }
      repaint()
    }

    function cancelPointer(event) {
      const state = pointer.current
      if (state?.id !== event.pointerId) return
      pointer.current = null
      if (state.pan) {
        board.current?.removeAttribute('data-panning')
        return
      }
      draft.current = null
      repaint()
    }

    function visibleCenter() {
      const box = boardBox.current?.getBoundingClientRect()
      const vp = viewport.current
      const rect = vp?.getBoundingClientRect()
      if (!view) return { x: 0, y: 0 }
      if (!box || !vp || !rect) return { x: view.x + view.width / 2, y: view.y + view.height / 2 }
      return clampPoint({
        x: view.x + ((rect.left + vp.clientWidth / 2 - box.left) / box.width) * view.width,
        y: view.y + ((rect.top + vp.clientHeight / 2 - box.top) / box.height) * view.height,
      }, view)
    }

    function pointIsVisible(point) {
      const box = boardBox.current?.getBoundingClientRect()
      const vp = viewport.current
      const rect = vp?.getBoundingClientRect()
      if (!box || !vp || !rect) return false
      const x = box.left + ((point.x - view.x) / view.width) * box.width
      const y = box.top + ((point.y - view.y) / view.height) * box.height
      return x >= rect.left && x <= rect.left + vp.clientWidth
        && y >= rect.top && y <= rect.top + vp.clientHeight
    }

    function keyboard(event, isKeyUp) {
      if (locked || savingLock.current || pointer.current || event.altKey || event.ctrlKey || event.metaKey) return
      const dir = Object.hasOwn(directions, event.key) ? directions[event.key] : null
      if (tool === 'pan') {
        if (dir && !isKeyUp) {
          event.preventDefault()
          viewport.current?.scrollBy({ left: dir[0] * 60, top: dir[1] * 60 })
        } else if (event.key === ' ') event.preventDefault()
        return
      }
      if (!(dir && !isKeyUp) && event.key !== ' ' && (event.key !== 'Enter' || isKeyUp)) return
      event.preventDefault()
      if (event.repeat && event.key === 'Enter') return
      const current = cursor.current && pointIsVisible(cursor.current) ? cursor.current : visibleCenter()
      if (dir) {
        const dx = event.shiftKey ? 1 : Math.max(1, view.width / 40)
        const dy = event.shiftKey ? 1 : Math.max(1, view.height / 40)
        cursor.current = clampPoint({ x: current.x + dir[0] * dx, y: current.y + dir[1] * dy }, view)
        const points = keyboardStroke.current
        if (points && (cursor.current.x !== current.x || cursor.current.y !== current.y)) {
          points.push(cursor.current)
          draft.current = operation(points[0], cursor.current, points)
        } else if (anchor.current) draft.current = operation(anchor.current, cursor.current)
      } else if ((event.key === ' ' && isKeyUp) || event.key === 'Enter') {
        cursor.current = current
        if (tool !== 'freehand') selectPoint(current)
        else if (keyboardStroke.current) {
          const points = keyboardStroke.current
          keyboardStroke.current = null
          commit(operation(points[0], current, points))
        } else {
          keyboardStroke.current = [current]
          draft.current = operation(current, current, keyboardStroke.current)
        }
      }
      repaint()
    }

    async function save() {
      const next = pendingNoteOperations(operations, editingRef.current, view)
      if (!image || locked || savingLock.current || !hasChanges(next)) return
      setOperations(next)
      editingRef.current = null
      setEditing(null)
      resetGesture()
      savingLock.current = true
      setSaving(true)
      setLocalError('')
      const savedNotes = notesForView(next, view)
      const commentsChanged = notesChanged(savedNotes, initialNotes)
      let output
      try {
        output = await exportPng(image, file, view, next)
      } catch {
        setLocalError('exportError')
      }
      try {
        if (output) await onSave(output, commentsChanged, savedNotes)
      } catch {
        setLocalError('saveError')
      } finally {
        savingLock.current = false
        setSaving(false)
      }
    }

    function button(key, Icon, props, caption = false) {
      const name = label(key)
      return h('button', { key, type: 'button', 'aria-label': name, title: name, ...props },
        h(Icon, { size: 18, strokeWidth: 1.8, 'aria-hidden': true }), caption && h('span', null, name))
    }

    function noteInputId(noteId) {
      return `${id}-note-${noteId ?? 'draft'}`
    }

    function toggleNote(noteId) {
      const active = editingRef.current
      if (active?.noteId === noteId) return finishEdit()
      const list = active ? finishEdit() : operations
      const index = list.findIndex(op => op.kind === 'note' && op.id === noteId)
      const operation = list[index]
      if (operation) startEdit({ index, noteId, point: operation.a, value: operation.text })
    }

    // Anchor the note at its marker and flip it near an edge so the field stays on the image.
    function note({ point, noteId, value }) {
      const fx = (point.x - view.x) / view.width
      const fy = (point.y - view.y) / view.height
      const inputId = noteInputId(noteId)
      return h('div', { className: 'dsh-ie-note', style: { left: `${fx * 100}%`, top: `${fy * 100}%` },
        'data-flip-x': fx > 0.55 || undefined, 'data-flip-y': fy > 0.6 || undefined,
        onPointerDown: event => event.stopPropagation(),
        onClick: event => event.stopPropagation() },
      h('label', { className: 'dsh-ie-sr', htmlFor: inputId }, label('textLabel')),
      h('textarea', {
        id: inputId, ref: noteInput, rows: 1, maxLength: 150, value, disabled: locked,
        placeholder: label('textPlaceholder'), 'aria-label': label('textLabel'),
        onInput: event => changeEdit(event.target.value),
        onKeyDown: event => {
          event.stopPropagation()
          if (event.key === 'Escape') { event.preventDefault(); cancelEdit() }
          else if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); finishEdit() }
        },
      }),
      h('div', { className: 'dsh-ie-note-actions' },
        h('button', { type: 'button', onClick: () => cancelEdit() }, label('cancel')),
        h('button', { type: 'button', className: 'dsh-ie-note-ok', onClick: () => finishEdit() }, label('apply'))))
    }

    const visibleNotes = operations.filter(operation => operation.kind === 'note' && pointInView(operation.a, view))
    const noteMarkers = visibleNotes.map((operation, markerIndex) => {
      const fx = (operation.a.x - view.x) / view.width
      const fy = (operation.a.y - view.y) / view.height
      const expanded = editing?.noteId === operation.id
      const name = label('noteMarker', { number: markerIndex + 1 })
      return h('button', {
        key: operation.id, type: 'button', className: 'dsh-ie-note-marker',
        style: { left: `${fx * 100}%`, top: `${fy * 100}%` },
        'aria-label': name, title: label('noteMarkerHelp'), 'aria-describedby': `${id}-marker-help`,
        'aria-expanded': expanded, 'aria-controls': expanded ? noteInputId(operation.id) : undefined,
        'data-dragging': draggingNoteId === operation.id || undefined,
        disabled: locked,
        ...markerProps(operation.id, operation.a),
      }, markerIndex + 1)
    })
    if (editing?.index === null) {
      const name = label('noteMarker', { number: visibleNotes.length + 1 })
      noteMarkers.push(h('button', {
        key: 'draft', type: 'button', className: 'dsh-ie-note-marker',
        style: { left: `${(editing.point.x - view.x) / view.width * 100}%`, top: `${(editing.point.y - view.y) / view.height * 100}%` },
        'aria-label': name, title: label('noteMarkerHelp'), 'aria-describedby': `${id}-marker-help`,
        'aria-expanded': true, 'aria-controls': noteInputId(editing.noteId),
        'data-dragging': draggingNoteId === editing.noteId || undefined, disabled: locked,
        ...markerProps(editing.noteId, editing.point, finishEdit),
      }, visibleNotes.length + 1))
    }

    const message = localError ? label(localError) : error
    const canSave = canDraw && hasChanges(pendingNoteOperations(operations, editingRef.current, view)) && !locked
    const canDismiss = dismissFailed || !locked
    return createPortal(h('dialog', {
      ref: dialog,
      className: 'dsh-ie',
      'aria-labelledby': `${id}-title`,
      onCancel: event => { if (!canDismiss || (!dismissFailed && savingLock.current)) event.preventDefault() },
      onClose: event => {
        if (event.currentTarget === event.target && !event.currentTarget.open && event.currentTarget.isConnected) onClose()
      },
      onClick: event => event.stopPropagation(),
      onKeyDown: event => {
        if (event.key === 'Escape' && editingRef.current) { event.preventDefault(); cancelEdit() }
        event.stopPropagation()
      },
      onKeyUp: event => event.stopPropagation(),
    },
    h('header', { className: 'dsh-ie-header' },
      h('h1', { id: `${id}-title` }, label('title')),
      view && h('span', { className: 'dsh-ie-dimensions' }, `${view.width} × ${view.height}`)),
    h('div', { className: 'dsh-ie-toolbar' },
      h('div', { className: 'dsh-ie-tools' }, Object.entries(tools).map(([kind, Icon]) => button(kind, Icon, {
        'aria-pressed': tool === kind,
        ...(kind === 'pan' ? { title: label('panShortcut') } : kind === 'text' ? { title: label('textHelp') } : {}),
        disabled: !canDraw || locked,
        onClick: () => { resetGesture(); setTool(kind) },
      }))),
      h('div', { className: 'dsh-ie-colors' }, Object.entries(colors).map(([key, value]) => {
        const name = label(key)
        return h('button', {
          key, type: 'button', className: 'dsh-ie-swatch', 'aria-label': name, title: name,
          'aria-pressed': color === key, disabled: !canDraw || locked || ['crop', 'pan', 'text'].includes(tool), onClick: () => setColor(key),
        }, h('span', { style: { backgroundColor: value, color: ['white', 'yellow'].includes(key) ? '#161616' : '#fff' }, 'aria-hidden': true },
          color === key && h(Check, { size: 14, strokeWidth: 2.5 })))
      })),
      button('undo', Undo2, { className: 'dsh-ie-undo', disabled: (!operations.length && !editing) || locked, onClick: () => {
        resetGesture()
        const last = operations.at(-1)
        if (last?.kind === 'note-move') {
          if (editingRef.current?.noteId === last.id) {
            editingRef.current = { ...editingRef.current, point: last.from }
            setEditing(editingRef.current)
          }
        } else if (cancelEdit()) return
        setOperations(undoOperations)
        setLocalError('')
      } }),
      h('div', { className: 'dsh-ie-zoom' },
        button('zoomOut', Minus, { disabled: !canDraw || locked || zoom <= 1, onClick: () => applyZoom(zoom / 1.25) }),
        h('button', { type: 'button', className: 'dsh-ie-zoom-value', disabled: !canDraw || locked,
          title: label('zoomReset'), 'aria-label': label('zoomReset'), onClick: () => applyZoom(1) },
        `${Math.round(zoom * 100)}%`),
        button('zoomIn', Plus, { disabled: !canDraw || locked || zoom >= MAX_ZOOM, onClick: () => applyZoom(zoom * 1.25) }))),
    h('div', { className: 'dsh-ie-stage' },
      h('div', { className: 'dsh-ie-viewport', ref: viewport },
        canDraw ? h('div', { className: 'dsh-ie-board', ref: boardBox,
          style: { '--dsh-ie-ratio': view.width / view.height, '--dsh-ie-zoom': zoom, aspectRatio: `${view.width} / ${view.height}` } },
          h('canvas', { ref: base, ...size, 'aria-hidden': true }),
          h('canvas', {
            ref: board, ...size, className: 'dsh-ie-draw', role: 'button', tabIndex: locked ? -1 : 0,
            'data-tool': tool,
            'aria-label': label('canvas'), 'aria-describedby': `${id}-help`, 'aria-disabled': locked || undefined,
            onPointerDown: pointerDown, onPointerMove: pointerMove, onPointerUp: pointerUp,
            onPointerCancel: cancelPointer, onLostPointerCapture: cancelPointer,
            onContextMenu: event => {
              if (event.button === 2 && event.nativeEvent.pointerType === 'mouse') event.preventDefault()
            },
            onPointerLeave: () => { if (!pointer.current) { draft.current = null; repaint() } },
            onBlur: () => {
              cursor.current = keyboardStroke.current = null
              if (!pointer.current) draft.current = null
              repaint()
            },
            onKeyDown: event => keyboard(event, false), onKeyUp: event => keyboard(event, true),
          }),
          h('div', { className: 'dsh-ie-markers' }, noteMarkers),
          editing && note(editing),
          h('span', { id: `${id}-help`, className: 'dsh-ie-sr' }, label(tool === 'pan' ? 'panHelp' : tool === 'freehand' ? 'freehandHelp' : tool === 'text' ? 'textHelp' : 'canvasHelp')),
          h('span', { id: `${id}-marker-help`, className: 'dsh-ie-sr' }, label('noteMarkerHelp')))
          : !message && h('span', { className: 'dsh-ie-loading' }, label('loading')))),
    h('div', { role: 'alert', className: 'dsh-ie-error' }, message || ''),
    h('span', { className: 'dsh-ie-sr', 'aria-live': 'polite', 'aria-atomic': true }, moveAnnouncement),
    h('footer', { className: 'dsh-ie-footer' },
      button('cancel', X, { ref: cancelButton, 'aria-disabled': !canDismiss || undefined, onClick: () => {
        if (canDismiss && (dismissFailed || !savingLock.current)) dialog.current.close()
      } }, true),
      button(locked ? 'saving' : 'done', Check, { key: 'done', className: 'dsh-ie-done', 'aria-disabled': !canSave || undefined, onClick: save }, true))), document.body)
  }
}
