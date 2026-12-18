import { ArrowUpRight, Check, ChevronDown, Circle, Copy, Crop, Hand, MessageSquarePlus, Minus, Pencil, Plus, Slash, Square, Undo2, X } from 'lucide-react'
import { clampPoint, colors, createEditorDocument, cropBounds, directions, previewSize, snapshot as documentSnapshot, step as editorStep, strokeWidthRange } from './editor-document.js'

const MAX_ZOOM = 8
const MAX_EXPORT_SIDE = 8192
const MAX_EXPORT_PIXELS = 32 * 1024 * 1024
const tools = { pan: Hand, rectangle: Square, ellipse: Circle, arrow: ArrowUpRight, line: Slash, freehand: Pencil, text: MessageSquarePlus, crop: Crop }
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

const noteBlockStart = imageName => `[image-attachment: ${JSON.stringify(imageName)}]`
const noteBlockEnd = '[/image-attachment]'
const legacyNoteBlockStart = imageName => `【Smoother DSH 图片批注：${JSON.stringify(imageName)}】`
const legacyNoteBlockEnd = imageName => `【/Smoother DSH 图片批注：${JSON.stringify(imageName)}】`

function findNoteBlock(draft, imageNames) {
  for (const imageName of imageNames) {
    const formats = [
      { start: noteBlockStart(imageName), end: noteBlockEnd },
      { start: legacyNoteBlockStart(imageName), end: legacyNoteBlockEnd(imageName) },
      { start: legacyNoteBlockStart(imageName), end: '【/Smoother DSH 图片批注】' },
    ]
    for (const format of formats) {
      const start = draft.indexOf(format.start)
      if (start < 0) continue
      const markerEnd = draft.indexOf(format.end, start + format.start.length)
      if (markerEnd < 0) continue
      let end = markerEnd + format.end.length
      let trailing = ''
      while (draft[end] === '\n' && trailing.length < 2) trailing += draft[end++]
      if (!trailing.length && draft.slice(end, end + 2) === '\r\n') { trailing = '\r\n'; end += 2 }
      if (trailing === '\r\n' && draft.slice(end, end + 2) === '\r\n') { trailing += '\r\n'; end += 2 }
      return { start, end, trailing }
    }
  }
  return null
}

function detectOffset(offset, occurrences) {
  let shift = 0
  for (const occurrence of occurrences) {
    if (!occurrence || !Number.isFinite(occurrence.offset) || !Number.isFinite(occurrence.length)) continue
    if (occurrence.offset >= offset) break
    if (occurrence.offset + occurrence.length <= offset) shift += Math.max(0, occurrence.length - 1)
    else return Math.max(0, occurrence.offset - shift + 1)
  }
  return Math.max(0, offset - shift)
}

export function commentInsertion(text, draft, span, imageName, previousName = '', occurrences = []) {
  const existing = findNoteBlock(draft, [...new Set([imageName, previousName].filter(Boolean))])
  const chips = [...occurrences].filter(item => item && Number.isFinite(item.offset) && Number.isFinite(item.length))
    .sort((a, b) => a.offset - b.offset)
  const toDetect = offset => detectOffset(offset, chips)
  if (existing) {
    if (!text) {
      let start = existing.start
      const separator = draft.slice(start - 4, start) === '\r\n\r\n' ? '\r\n\r\n' : draft.slice(Math.max(0, start - 2), start)
      if (start >= separator.length && (separator === '\n\n' || separator === '\r\n\r\n')) start -= separator.length
      const before = draft.slice(0, start)
      const after = draft.slice(existing.end)
      return { text: before.trim() && after.trim() ? '\n\n' : '',
        span: { ...span, start: toDetect(start), end: toDetect(existing.end) } }
    }
    return { text: `${text}${existing.trailing}`,
      span: { ...span, start: toDetect(existing.start), end: toDetect(existing.end) } }
  }
  if (!text) return null
  return {
    text: `${draft.trim() ? '\n\n' : ''}${text}\n\n`,
    span: span ? { ...span, start: span.end, end: span.end } : null,
  }
}

export function noteContext(notes, imageName) {
  if (!notes.length) return ''
  const lines = notes.map(note => {
    const x = (note.a.x / note.view.width * 100).toFixed(1)
    const y = (note.a.y / note.view.height * 100).toFixed(1)
    return `(${x}%, ${y}%): ${JSON.stringify(note.text.trim())}`
  })
  return `[image-attachment: ${JSON.stringify(imageName)}]\n${lines.join('\n')}\n[/image-attachment]`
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
    } else if (op.kind === 'line') {
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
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
    const pan = useRef(null)
    const pointerClient = useRef(null)
    const noteDragClient = useRef(null)
    const noteDragElement = useRef(null)
    const announcementId = useRef(0)
    const savingLock = useRef(false)
    const noteInput = useRef(null)
    const paletteTimer = useRef(null)
    const toastTimer = useRef(null)
    const copyingLock = useRef(false)
    const id = useId()
    const file = attachment.file
    const [source, setSource] = useState(null)
    const [doc, setDoc] = useState(() => createEditorDocument({ initialNotes }))
    const docRef = useRef(doc)
    docRef.current = doc
    const [zoom, setZoom] = useState(1)
    const [moveAnnouncement, setMoveAnnouncement] = useState('')
    const [saving, setSaving] = useState(false)
    const [localError, setLocalError] = useState('')
    const [paletteOpen, setPaletteOpen] = useState(false)
    const [toast, setToast] = useState('')
    const [copying, setCopying] = useState(false)
    const image = source?.file === file ? source.image : null
    const snap = documentSnapshot(doc)
    const view = snap.view
    const editing = snap.editing
    const visibleNotes = snap.visibleNotes
    const draggingNoteId = snap.draggingNoteId
    const tool = doc.tool
    const color = doc.color
    const strokeWidth = doc.strokeWidth
    const operations = doc.operations
    const history = doc.history
    const size = view && previewSize(view.width, view.height, zoom)
    const locked = busy || saving
    const canDraw = Boolean(image && view && localError !== 'loadError')
    const label = (key, values) => t('editor.' + key, values)
    // Color and line width only matter to the drawing tools, never to crop, pan or point notes.
    const paintSettingsDisabled = !canDraw || locked || ['crop', 'pan', 'text'].includes(tool)

    useEffect(() => () => {
      clearTimeout(paletteTimer.current)
      clearTimeout(toastTimer.current)
    }, [])

    useEffect(() => {
      if (!paintSettingsDisabled) return
      clearTimeout(paletteTimer.current)
      setPaletteOpen(false)
    }, [paintSettingsDisabled])

    function applyEffects(effects, state) {
      for (const effect of effects) {
        if (effect.type === 'focusBoard') board.current?.focus({ preventScroll: true })
        else if (effect.type === 'clearError') setLocalError('')
        else if (effect.type === 'reveal') requestAnimationFrame(() => revealPoint(effect.point))
        else if (effect.type === 'announceNoteMoved') announceNoteMoved(effect.noteId, state)
        else if (effect.type === 'scrollNoteIntoView') requestAnimationFrame(() => noteInput.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' }))
        else if (effect.type === 'save') void saveExport(effect.input)
      }
    }

    function send(intent) {
      const before = docRef.current
      const result = editorStep(before, intent)
      const after = result.state
      if (after !== before) {
        docRef.current = after
        setDoc(after)
      }
      if (before.pointer && !after.pointer) {
        const pointerId = before.pointer.pointerId
        if (board.current?.hasPointerCapture?.(pointerId)) board.current.releasePointerCapture(pointerId)
        pointerClient.current = null
      }
      if (before.noteDrag && !after.noteDrag) {
        const pointerId = before.noteDrag.pointerId
        const element = noteDragElement.current
        if (element?.hasPointerCapture?.(pointerId)) element.releasePointerCapture(pointerId)
        noteDragElement.current = null
        noteDragClient.current = null
      }
      applyEffects(result.effects, after)
      return result
    }

    function announceNoteMoved(noteId, state) {
      const visible = documentSnapshot(state).visibleNotes
      const noteIndex = visible.findIndex(op => op.id === noteId)
      const number = noteIndex >= 0 ? noteIndex + 1 : visible.length + 1
      const message = label('noteMoved', { number })
      const announcement = ++announcementId.current
      setMoveAnnouncement('')
      requestAnimationFrame(() => {
        if (announcement === announcementId.current) setMoveAnnouncement(message)
      })
    }

    async function saveExport(input) {
      savingLock.current = true
      setSaving(true)
      let output
      try {
        output = await exportPng(image, file, input.view, input.operations)
      } catch {
        setLocalError('exportError')
      }
      try {
        if (output) await onSave(output, input.commentsChanged, input.notes)
      } catch {
        setLocalError('saveError')
      } finally {
        savingLock.current = false
        setSaving(false)
      }
    }

    function save() {
      if (!image || locked || savingLock.current) return
      send({ type: 'save' })
    }

    function copyToast(key) {
      clearTimeout(toastTimer.current)
      setToast(key)
      toastTimer.current = setTimeout(() => setToast(''), 1800)
    }

    // Copy the same flattened image that Done would save, without touching the draft or the editor.
    async function copyToClipboard() {
      if (!image || !view || locked || copyingLock.current) return
      copyingLock.current = true
      setCopying(true)
      try {
        const output = await exportPng(image, file, view, operations)
        if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') throw new Error('Clipboard unavailable')
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': output })])
        copyToast('copied')
      } catch {
        copyToast('copyFailed')
      } finally {
        copyingLock.current = false
        setCopying(false)
      }
    }

    function hoverPalette() {
      if (paintSettingsDisabled) return
      clearTimeout(paletteTimer.current)
      paletteTimer.current = setTimeout(() => setPaletteOpen(true), 120)
    }

    function leavePalette() {
      clearTimeout(paletteTimer.current)
      paletteTimer.current = setTimeout(() => setPaletteOpen(false), 150)
    }

    function pickColor(key) {
      clearTimeout(paletteTimer.current)
      setPaletteOpen(false)
      send({ type: 'color', color: key })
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

    useLayoutEffect(() => {
      const node = dialog.current
      node.style.setProperty('--dsh-ie-sb', scrollbarGutter() + 'px')
      cancelButton.current.setAttribute('autofocus', '')
      node.showModal()
      return () => { if (node.open) node.close() }
    }, [])

    useEffect(() => {
      let alive = true
      let url
      let decoded
      const fresh = createEditorDocument({ initialNotes })
      docRef.current = fresh
      setDoc(fresh)
      setLocalError('')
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
          if (alive) {
            setSource({ image: decoded, file })
            send({ type: 'load', width: decoded.naturalWidth, height: decoded.naturalHeight })
          }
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
      if (!board.current || !snap.view || !snap.overlay) return
      drawOverlay(board.current, snap.view, snap.overlay.operations, snap.overlay.preview, snap.overlay.anchor, snap.overlay.cursor)
    }

    useLayoutEffect(() => {
      if (!image || !view || !base.current) return
      if (!drawBase(base.current, image, view)) setLocalError('loadError')
    }, [image, view?.x, view?.y, view?.width, view?.height, size?.width, size?.height])
    useLayoutEffect(() => { paint() })

    useLayoutEffect(() => {
      const input = noteInput.current
      if (!input) return
      input.focus()
      input.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      input.setSelectionRange(input.value.length, input.value.length)
    }, [editing?.noteId])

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

    function markerPointerDown(event, noteId, point) {
      event.stopPropagation()
      if (locked || savingLock.current || docRef.current.noteDrag || !event.isPrimary || event.button !== 0) return
      const rawPoint = rawPointAtClient(event.clientX, event.clientY)
      const result = send({ type: 'note-drag-start', pointerId: event.pointerId, noteId, point, rawPoint })
      if (result.state.noteDrag?.pointerId === event.pointerId) {
        noteDragClient.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY }
        noteDragElement.current = event.currentTarget
        event.currentTarget.setPointerCapture(event.pointerId)
      }
    }

    function markerPointerMove(event) {
      event.stopPropagation()
      const drag = docRef.current.noteDrag
      if (!drag || drag.pointerId !== event.pointerId) return
      const client = noteDragClient.current
      const moved = Boolean(client && Math.hypot(event.clientX - client.x, event.clientY - client.y) >= 4)
      if (!drag.moved && !moved) return
      send({ type: 'note-drag-move', pointerId: event.pointerId, rawPoint: rawPointAtClient(event.clientX, event.clientY), moved })
    }

    function finishMarkerDrag(event, cancelled = false) {
      event.stopPropagation()
      const drag = docRef.current.noteDrag
      if (!drag || drag.pointerId !== event.pointerId) return
      if (cancelled) {
        send({ type: 'note-drag-cancel', pointerId: event.pointerId })
        return
      }
      const client = noteDragClient.current
      const moved = Boolean(client && Math.hypot(event.clientX - client.x, event.clientY - client.y) >= 4)
      send({ type: 'note-drag-end', pointerId: event.pointerId, rawPoint: rawPointAtClient(event.clientX, event.clientY), moved })
    }

    function markerKeyDown(event, noteId, point) {
      if (docRef.current.noteDrag) return
      const direction = directions[event.key]
      if (!direction) return
      event.preventDefault()
      send({ type: 'note-key', noteId, point, key: event.key, shiftKey: event.shiftKey })
    }

    function markerProps(noteId, point) {
      return {
        onPointerDown: event => markerPointerDown(event, noteId, point),
        onPointerMove: markerPointerMove,
        onPointerUp: finishMarkerDrag,
        onPointerCancel: event => finishMarkerDrag(event, true),
        onLostPointerCapture: event => finishMarkerDrag(event, true),
        onKeyDown: event => markerKeyDown(event, noteId, point),
        onClick: event => {
          event.stopPropagation()
          if (docRef.current.noteDrag) return
          send({ type: 'note-click', noteId, detail: event.detail })
        },
      }
    }

    function pointerDown(event) {
      if (locked || savingLock.current || docRef.current.pointer || pan.current || !event.isPrimary) return
      const rightDrag = event.pointerType === 'mouse' && event.button === 2
      if (!rightDrag && event.button !== 0) return
      if (rightDrag || docRef.current.tool === 'pan') {
        const vp = viewport.current
        if (!vp) return
        if (rightDrag) event.preventDefault()
        pan.current = { pointerId: event.pointerId, rightDrag, x: event.clientX, y: event.clientY,
          scrollLeft: vp.scrollLeft, scrollTop: vp.scrollTop }
        event.currentTarget.setPointerCapture(event.pointerId)
        board.current?.setAttribute('data-panning', '')
        return
      }
      const point = pointAt(event)
      const result = send({ type: 'pointer-down', pointerId: event.pointerId, point })
      if (result.state.pointer?.pointerId === event.pointerId) {
        pointerClient.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY }
        event.currentTarget.setPointerCapture(event.pointerId)
      }
    }

    function pointerMove(event) {
      if (locked || !event.isPrimary) return
      if (pan.current) {
        if (pan.current.pointerId !== event.pointerId) return
        // Pointerup waits for the last mouse button when both are pressed.
        if (pan.current.rightDrag && (event.buttons & 2) === 0) {
          cancelPointer(event)
          event.currentTarget.releasePointerCapture(event.pointerId)
          return
        }
        const vp = viewport.current
        if (vp) {
          vp.scrollLeft = pan.current.scrollLeft - (event.clientX - pan.current.x)
          vp.scrollTop = pan.current.scrollTop - (event.clientY - pan.current.y)
        }
        return
      }
      const client = pointerClient.current
      const moved = Boolean(client && Math.hypot(event.clientX - client.x, event.clientY - client.y) >= 4)
      send({ type: 'pointer-move', pointerId: event.pointerId, point: pointAt(event), moved })
    }

    function pointerUp(event) {
      if (pan.current) {
        if (pan.current.pointerId !== event.pointerId) return
        cancelPointer(event)
        return
      }
      const pointer = docRef.current.pointer
      if (!pointer || pointer.pointerId !== event.pointerId) return
      if (locked || savingLock.current) {
        send({ type: 'pointer-cancel', pointerId: event.pointerId })
        pointerClient.current = null
        return
      }
      const client = pointerClient.current
      const moved = Boolean(client && Math.hypot(event.clientX - client.x, event.clientY - client.y) >= 4)
      send({ type: 'pointer-up', pointerId: event.pointerId, point: pointAt(event), moved })
      pointerClient.current = null
    }

    function cancelPointer(event) {
      if (pan.current) {
        if (pan.current.pointerId !== event.pointerId) return
        pan.current = null
        board.current?.removeAttribute('data-panning')
        return
      }
      send({ type: 'pointer-cancel', pointerId: event.pointerId })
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
      if (locked || savingLock.current || docRef.current.pointer || pan.current || event.altKey || event.ctrlKey || event.metaKey) return
      const dir = Object.hasOwn(directions, event.key) ? directions[event.key] : null
      if (docRef.current.tool === 'pan') {
        if (dir && !isKeyUp) {
          event.preventDefault()
          viewport.current?.scrollBy({ left: dir[0] * 60, top: dir[1] * 60 })
        } else if (event.key === ' ') event.preventDefault()
        return
      }
      if (!(dir && !isKeyUp) && event.key !== ' ' && (event.key !== 'Enter' || isKeyUp)) return
      event.preventDefault()
      if (event.repeat && event.key === 'Enter') return
      const state = docRef.current
      const current = state.cursor && pointIsVisible(state.cursor) ? state.cursor : visibleCenter()
      send({ type: 'key', key: event.key, shiftKey: event.shiftKey, repeat: event.repeat, up: isKeyUp, current })
    }

    function button(key, Icon, props, caption = false) {
      const name = label(key)
      return h('button', { key, type: 'button', 'aria-label': name, title: name, ...props },
        h(Icon, { size: 18, strokeWidth: 1.8, 'aria-hidden': true }), caption && h('span', null, name))
    }

    function noteInputId(noteId) {
      return id + '-note-' + (noteId ?? 'draft')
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
        onInput: event => send({ type: 'edit-change', value: event.target.value }),
        onKeyDown: event => {
          event.stopPropagation()
          if (event.key === 'Escape') { event.preventDefault(); send({ type: 'edit-cancel' }) }
          else if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send({ type: 'edit-finish' }) }
        },
      }),
      h('div', { className: 'dsh-ie-note-actions' },
        h('button', { type: 'button', onClick: () => send({ type: 'edit-cancel' }) }, label('cancel')),
        h('button', { type: 'button', className: 'dsh-ie-note-ok', onClick: () => send({ type: 'edit-finish' }) }, label('apply'))))
    }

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
        ...markerProps(editing.noteId, editing.point),
      }, visibleNotes.length + 1))
    }

    const message = localError ? label(localError) : error
    const canSave = canDraw && snap.dirty && !locked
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
        if (event.key === 'Escape' && docRef.current.editing) { event.preventDefault(); send({ type: 'edit-cancel' }) }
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
        onClick: () => send({ type: 'tool', tool: kind }),
      })),
        h('span', { key: 'copy', className: 'dsh-ie-copy-wrap' },
          button('copy', Copy, {
            'aria-busy': copying || undefined,
            disabled: !canDraw || locked || copying,
            onClick: copyToClipboard,
          }),
          toast && h('span', { className: 'dsh-ie-toast', 'aria-hidden': true }, label(toast)))),
      h('div', {
        className: 'dsh-ie-colors',
        'data-disabled': paintSettingsDisabled || undefined,
        onPointerEnter: hoverPalette,
        onPointerLeave: leavePalette,
      },
        h('span', { className: 'dsh-ie-color-trigger', title: label(color), 'aria-hidden': true },
          h('span', { style: { backgroundColor: colors[color] } }),
          h(ChevronDown, { size: 14, strokeWidth: 2 })),
        paletteOpen && h('div', { className: 'dsh-ie-palette', role: 'group', 'aria-label': label('colors') },
          Object.entries(colors).map(([key, value]) => {
            const name = label(key)
            return h('button', {
              key, type: 'button', className: 'dsh-ie-swatch', 'aria-label': name, title: name,
              'aria-pressed': color === key, disabled: paintSettingsDisabled, onClick: () => pickColor(key),
            }, h('span', { style: { backgroundColor: value, color: ['white', 'yellow'].includes(key) ? '#161616' : '#fff' }, 'aria-hidden': true },
              color === key && h(Check, { size: 14, strokeWidth: 2.5 })))
          }))),
      h('div', { className: 'dsh-ie-stroke', title: label('strokeWidthHelp') },
        h('span', { 'aria-hidden': true }, label('strokeWidth')),
        button('strokeWidthDecrease', Minus, {
          disabled: paintSettingsDisabled || strokeWidth <= strokeWidthRange.min,
          onClick: () => send({ type: 'stroke-width', value: strokeWidth - strokeWidthRange.step }),
        }),
        h('input', {
          type: 'range', min: strokeWidthRange.min, max: strokeWidthRange.max, step: strokeWidthRange.step,
          value: strokeWidth, disabled: paintSettingsDisabled,
          'aria-label': label('strokeWidth'), 'aria-valuetext': `${strokeWidth}×`,
          onChange: event => send({ type: 'stroke-width', value: Number(event.target.value) }),
        }),
        button('strokeWidthIncrease', Plus, {
          disabled: paintSettingsDisabled || strokeWidth >= strokeWidthRange.max,
          onClick: () => send({ type: 'stroke-width', value: strokeWidth + strokeWidthRange.step }),
        }),
        h('output', { 'aria-hidden': true }, `${strokeWidth}×`)),
      button('undo', Undo2, { className: 'dsh-ie-undo', disabled: (!history.length && !editing) || locked, onClick: () => send({ type: 'undo' }) }),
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
            onPointerLeave: () => { if (!pan.current) send({ type: 'pointer-leave' }) },
            onBlur: () => send({ type: 'blur', pointerActive: Boolean(docRef.current.pointer || pan.current) }),
            onKeyDown: event => keyboard(event, false), onKeyUp: event => keyboard(event, true),
          }),
          h('div', { className: 'dsh-ie-markers' }, noteMarkers),
          editing && note(editing),
          h('span', { id: `${id}-help`, className: 'dsh-ie-sr' }, label(tool === 'pan' ? 'panHelp' : tool === 'freehand' ? 'freehandHelp' : tool === 'line' ? 'lineHelp' : tool === 'text' ? 'textHelp' : 'canvasHelp')),
          h('span', { id: `${id}-marker-help`, className: 'dsh-ie-sr' }, label('noteMarkerHelp')))
          : !message && h('span', { className: 'dsh-ie-loading' }, label('loading')))),
    h('div', { role: 'alert', className: 'dsh-ie-error' }, message || ''),
    h('span', { className: 'dsh-ie-sr', 'aria-live': 'polite', 'aria-atomic': true }, moveAnnouncement),
    h('span', { className: 'dsh-ie-sr', role: 'status', 'aria-live': 'polite', 'aria-atomic': true }, toast ? label(toast) : ''),
    h('footer', { className: 'dsh-ie-footer' },
      button('cancel', X, { ref: cancelButton, 'aria-disabled': !canDismiss || undefined, onClick: () => {
        if (canDismiss && (dismissFailed || !savingLock.current)) dialog.current.close()
      } }, true),
      button(locked ? 'saving' : 'done', Check, { key: 'done', className: 'dsh-ie-done', 'aria-disabled': !canSave || undefined, onClick: save }, true))), document.body)
  }
}
