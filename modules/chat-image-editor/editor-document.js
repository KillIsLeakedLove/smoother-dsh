// The editor document: the editing session's state and rules. It owns the
// operations, the cropped view, note editing, in-progress gestures, the
// keyboard cursor, the stroke width setting and undo. React measures the DOM,
// paints snapshots and executes the effects this module returns.

export const colors = { red: '#ed3434', yellow: '#ffce3a', green: '#24bf75', blue: '#3079f3', white: '#fff', black: '#161616' }
export const directions = { ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1] }
// Multiplier over the view-based default line weight; 1× keeps the original stroke.
export const strokeWidthRange = { min: 0.25, max: 3, step: 0.25 }

const MAX_PREVIEW_SIDE = 1440
const MAX_ZOOM_SIDE = 4096

export function clampPoint({ x, y }, { x: left, y: top, width, height }) {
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

function pointInView(point, view) {
  return Boolean(view) && point.x >= view.x && point.x <= view.x + view.width
    && point.y >= view.y && point.y <= view.y + view.height
}

function notesForView(operations, view) {
  return operations.filter(op => op.kind === 'note' && op.text.trim() && pointInView(op.a, view))
    .map(op => ({ ...op, a: { x: op.a.x - view.x, y: op.a.y - view.y }, view: { x: 0, y: 0, width: view.width, height: view.height } }))
}

function notesChanged(notes, previousNotes) {
  if (notes.length !== previousNotes.length) return true
  return notes.some((note, index) => {
    const previous = previousNotes[index]
    return !previous || previous.id !== note.id || previous.text.trim() !== note.text.trim()
      || previous.a.x !== note.a.x || previous.a.y !== note.a.y
      || previous.view.width !== note.view.width || previous.view.height !== note.view.height
  })
}

function pendingNoteOperations(list, active, view) {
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

function moveNoteOperations(operations, noteId, point) {
  return operations.map(op => op.kind === 'note' && op.id === noteId ? { ...op, a: point } : op)
}

function notePointFromPointer(pointerPoint, offset, view) {
  return clampPoint({ x: pointerPoint.x + offset.x, y: pointerPoint.y + offset.y }, view)
}

function recordNoteMove(operations, noteId, from, to) {
  if (from.x === to.x && from.y === to.y) return operations
  return [...operations, { kind: 'note-move', id: noteId, from }]
}

function sameOperations(a, b) {
  return a === b || JSON.stringify(a) === JSON.stringify(b)
}

function pushHistory(state, operations, kind) {
  return [...state.history, { operations, kind }]
}

export function createEditorDocument({ width = null, height = null, initialNotes = [] } = {}) {
  return {
    width,
    height,
    initialNotes,
    operations: initialNotes.map(note => ({ ...note, a: { ...note.a } })),
    history: [],
    nextNoteId: Math.max(0, ...initialNotes.map(note => note.id || 0)) + 1,
    tool: 'rectangle',
    color: 'red',
    strokeWidth: 1,
    editing: null,
    pointer: null,
    anchor: null,
    cursor: null,
    keyboardStroke: null,
    draft: null,
    noteDrag: null,
    suppressNoteClick: null,
  }
}

function viewOf(state) {
  return state.operations.findLast(op => op.kind === 'crop')?.view
    ?? (state.width == null ? null : { x: 0, y: 0, width: state.width, height: state.height })
}

function hasChanges(state, list) {
  const view = viewOf(state)
  if (!view || !list) return false
  return list.some(op => op.kind !== 'note' && op.kind !== 'note-move')
    || notesChanged(notesForView(list, view), state.initialNotes)
}

export function snapshot(state) {
  const view = viewOf(state)
  const editing = state.editing
  const activeIndex = editing?.index === null
    ? -1
    : state.operations.findIndex(op => op.kind === 'note' && op.id === editing?.noteId)
  const visibleOperations = activeIndex >= 0
    ? state.operations.filter((_, index) => index !== activeIndex)
    : state.operations
  let preview = state.draft
  if (editing?.value.trim()) {
    if (editing.index === null) preview = { kind: 'note', id: editing.noteId, a: editing.point, text: editing.value, view }
    else preview = activeIndex >= 0 ? { ...state.operations[activeIndex], text: editing.value } : null
  }
  const visibleNotes = view ? state.operations.filter(op => op.kind === 'note' && pointInView(op.a, view)) : []
  return {
    ...state,
    view,
    visibleNotes,
    draggingNoteId: state.noteDrag?.moved ? state.noteDrag.noteId : null,
    overlay: view ? {
      operations: visibleOperations,
      preview,
      anchor: editing ? null : state.anchor,
      cursor: editing ? null : state.cursor,
    } : null,
    dirty: view ? hasChanges(state, pendingNoteOperations(state.operations, editing, view)) : false,
  }
}

function makeOperation(state, a, b, points) {
  const kind = state.tool
  if (['rectangle', 'ellipse', 'crop'].includes(kind) && (a.x === b.x || a.y === b.y)) return null
  if ((kind === 'arrow' || kind === 'line') && a.x === b.x && a.y === b.y) return null
  const view = viewOf(state)
  const edge = Math.min(view.width, view.height)
  return { kind, a, b, points, color: colors[state.color], weight: Math.max(1, edge / 135 * state.strokeWidth), size: Math.max(8, Math.round(edge / 18)), view }
}

function resetGesture(state) {
  return { ...state, pointer: null, keyboardStroke: null, anchor: null, draft: null }
}

function setNotePoint(state, noteId, point) {
  const editing = state.editing?.noteId === noteId ? { ...state.editing, point } : state.editing
  return { ...state, editing, operations: moveNoteOperations(state.operations, noteId, point) }
}

function cancelMarkerDrag(state, noteId) {
  const drag = state.noteDrag
  if (!drag || drag.noteId !== noteId) return state
  let next = { ...state, noteDrag: null }
  if (drag.moved) next = setNotePoint(next, drag.noteId, drag.origin)
  return next
}

function finishEditState(state) {
  const active = state.editing
  if (!active) return { state, effects: [] }
  let next = cancelMarkerDrag(state, active.noteId)
  const before = next.operations
  next = { ...next, editing: null, anchor: null, draft: null }
  next = { ...next, operations: pendingNoteOperations(before, active, viewOf(next)) }
  if (!sameOperations(before, next.operations)) next = { ...next, history: pushHistory(next, before, 'note') }
  const effects = []
  if (active.value.trim()) effects.push({ type: 'clearError' })
  effects.push({ type: 'focusBoard' })
  return { state: next, effects }
}

function cancelEditState(state) {
  const active = state.editing
  if (!active) return { state, effects: [], cancelled: false }
  let next = cancelMarkerDrag(state, active.noteId)
  next = { ...next, editing: null }
  if (active.index === null) next = { ...next, operations: next.operations.filter(op => op.kind !== 'note-move' || op.id !== active.noteId) }
  return { state: next, effects: [{ type: 'focusBoard' }], cancelled: true }
}

function toggleNoteState(state, noteId) {
  const active = state.editing
  if (active?.noteId === noteId) return finishEditState(state)
  const finished = active ? finishEditState(state) : { state, effects: [] }
  const list = finished.state.operations
  const index = list.findIndex(op => op.kind === 'note' && op.id === noteId)
  if (index < 0) return finished
  const operation = list[index]
  return {
    state: { ...finished.state, editing: { index, noteId, point: operation.a, value: operation.text } },
    effects: finished.effects,
  }
}

function commitOperation(state, op) {
  if (!op) return { state, effects: [], committed: false }
  let committed = op
  let cursor = state.cursor
  if (op.kind === 'crop') {
    const view = viewOf(state)
    const box = cropBounds(op.a, op.b, view)
    if (!box || (box.width === view.width && box.height === view.height)) return { state, effects: [], committed: false }
    committed = { kind: 'crop', view: box }
    if (cursor) cursor = clampPoint(cursor, box)
  }
  const next = { ...state, cursor, anchor: null, draft: null, operations: [...state.operations, committed],
    history: pushHistory(state, state.operations, 'operation') }
  return { state: next, effects: [{ type: 'clearError' }], committed: true }
}

function selectPointState(state, point) {
  if (state.tool === 'freehand') return commitOperation(state, makeOperation(state, point, point, [point]))
  if (state.tool === 'text') {
    const editing = { index: null, noteId: state.nextNoteId, point, value: '' }
    return { state: { ...state, editing, nextNoteId: state.nextNoteId + 1 }, effects: [] }
  }
  if (state.anchor) {
    const result = commitOperation(state, makeOperation(state, state.anchor, point))
    if (result.committed) return result
    return { state: { ...state, anchor: point, draft: null }, effects: [] }
  }
  return { state: { ...state, anchor: point }, effects: [] }
}

export function step(state, intent) {
  switch (intent.type) {
    case 'load':
      return { state: { ...state, width: intent.width, height: intent.height }, effects: [] }

    case 'tool':
      return { state: { ...resetGesture(state), tool: intent.tool }, effects: [] }

    case 'color':
      return state.color === intent.color ? { state, effects: [] } : { state: { ...state, color: intent.color }, effects: [] }

    case 'stroke-width': {
      if (!Number.isFinite(intent.value)) return { state, effects: [] }
      const value = Math.min(strokeWidthRange.max, Math.max(strokeWidthRange.min, intent.value))
      return value === state.strokeWidth ? { state, effects: [] } : { state: { ...state, strokeWidth: value }, effects: [] }
    }

    case 'pointer-down': {
      if (state.pointer) return { state, effects: [] }
      const wasEditing = Boolean(state.editing)
      const finished = wasEditing ? finishEditState(state) : { state, effects: [] }
      let next = finished.state
      const effects = [...finished.effects]
      if (wasEditing && next.tool === 'text') return { state: next, effects }
      if (next.keyboardStroke) next = resetGesture(next)
      const pointer = { pointerId: intent.pointerId, start: intent.point, points: [intent.point], moved: false }
      next = { ...next, pointer, cursor: null }
      if (next.tool === 'freehand') next = { ...next, draft: makeOperation(next, intent.point, intent.point, pointer.points) }
      return { state: next, effects }
    }

    case 'pointer-move': {
      if (state.tool === 'text') return { state, effects: [] }
      if (state.pointer && state.pointer.pointerId !== intent.pointerId) return { state, effects: [] }
      let next = state
      if (state.pointer) {
        const pointer = state.pointer
        const moved = pointer.moved || Boolean(intent.moved)
        const points = state.tool === 'freehand' ? [...pointer.points, intent.point] : pointer.points
        next = { ...state, pointer: { ...pointer, moved, points } }
      }
      const pointer = next.pointer
      const start = next.anchor ?? (pointer?.moved || next.tool === 'freehand' ? pointer?.start : null)
      if (start) next = { ...next, draft: makeOperation(next, start, intent.point, pointer?.points) }
      return { state: next, effects: [] }
    }

    case 'pointer-up': {
      if (!state.pointer || state.pointer.pointerId !== intent.pointerId) return { state, effects: [] }
      const pointer = state.pointer
      let next = { ...state, pointer: null, draft: null }
      let result
      if (next.tool === 'freehand') {
        let points = pointer.points
        const last = points.at(-1)
        if (intent.point.x !== last.x || intent.point.y !== last.y) points = [...points, intent.point]
        result = commitOperation(next, makeOperation(next, pointer.start, intent.point, points))
      } else if (next.tool !== 'text' && (pointer.moved || intent.moved)) {
        result = commitOperation(next, makeOperation(next, next.anchor ?? pointer.start, intent.point))
      } else {
        result = selectPointState(next, intent.point)
      }
      return { state: result.state, effects: result.effects }
    }

    case 'pointer-cancel':
      if (!state.pointer || state.pointer.pointerId !== intent.pointerId) return { state, effects: [] }
      return { state: { ...state, pointer: null, draft: null }, effects: [] }

    case 'pointer-leave':
      if (state.pointer || !state.draft) return { state, effects: [] }
      return { state: { ...state, draft: null }, effects: [] }

    case 'blur': {
      let next = { ...state, cursor: null, keyboardStroke: null }
      const pointerActive = intent.pointerActive ?? Boolean(state.pointer)
      if (!pointerActive) next = { ...next, draft: null }
      return { state: next, effects: [] }
    }

    case 'key': {
      if (state.pointer || state.tool === 'pan') return { state, effects: [] }
      const dir = directions[intent.key]
      const isKeyUp = Boolean(intent.up)
      if (intent.repeat && intent.key === 'Enter') return { state, effects: [] }
      const view = viewOf(state)
      if (dir) {
        if (isKeyUp) return { state, effects: [] }
        const dx = intent.shiftKey ? 1 : Math.max(1, view.width / 40)
        const dy = intent.shiftKey ? 1 : Math.max(1, view.height / 40)
        const cursor = clampPoint({ x: intent.current.x + dir[0] * dx, y: intent.current.y + dir[1] * dy }, view)
        let next = { ...state, cursor }
        if (state.keyboardStroke && (cursor.x !== intent.current.x || cursor.y !== intent.current.y)) {
          const points = [...state.keyboardStroke, cursor]
          next = { ...next, keyboardStroke: points, draft: makeOperation(next, points[0], cursor, points) }
        } else if (state.anchor) {
          next = { ...next, draft: makeOperation(next, state.anchor, cursor) }
        }
        return { state: next, effects: [] }
      }
      if (intent.key === 'Enter' && isKeyUp) return { state, effects: [] }
      if (intent.key === ' ' && !isKeyUp) return { state, effects: [] }
      if (intent.key !== ' ' && intent.key !== 'Enter') return { state, effects: [] }
      let next = { ...state, cursor: intent.current }
      if (next.tool !== 'freehand') return selectPointState(next, intent.current)
      if (state.keyboardStroke) {
        const points = state.keyboardStroke
        return commitOperation({ ...next, keyboardStroke: null }, makeOperation(next, points[0], intent.current, points))
      }
      const stroke = [intent.current]
      return { state: { ...next, keyboardStroke: stroke, draft: makeOperation(next, intent.current, intent.current, stroke) }, effects: [] }
    }

    case 'note-click': {
      if (state.noteDrag) return { state, effects: [] }
      const next = { ...state, suppressNoteClick: null }
      if (state.suppressNoteClick === intent.noteId && intent.detail > 0) return { state: next, effects: [] }
      return toggleNoteState(next, intent.noteId)
    }

    case 'note-drag-start': {
      if (state.noteDrag) return { state, effects: [] }
      const noteDrag = {
        pointerId: intent.pointerId, noteId: intent.noteId, origin: intent.point,
        offset: { x: intent.point.x - intent.rawPoint.x, y: intent.point.y - intent.rawPoint.y }, moved: false,
        before: state.operations,
      }
      return { state: { ...state, noteDrag }, effects: [] }
    }

    case 'note-drag-move': {
      const drag = state.noteDrag
      if (!drag || drag.pointerId !== intent.pointerId) return { state, effects: [] }
      if (!drag.moved && !intent.moved) return { state, effects: [] }
      const next = drag.moved ? state : { ...state, noteDrag: { ...drag, moved: true } }
      const point = notePointFromPointer(intent.rawPoint, next.noteDrag.offset, viewOf(next))
      return { state: setNotePoint(next, next.noteDrag.noteId, point), effects: [] }
    }

    case 'note-drag-end': {
      const drag = state.noteDrag
      if (!drag || drag.pointerId !== intent.pointerId) return { state, effects: [] }
      const moved = drag.moved || Boolean(intent.moved)
      let next = { ...state, noteDrag: null }
      if (!moved) return { state: next, effects: [] }
      const point = notePointFromPointer(intent.rawPoint, drag.offset, viewOf(next))
      next = setNotePoint(next, drag.noteId, point)
      const movingDraft = next.editing?.noteId === drag.noteId && next.editing.index === null
      if (!movingDraft) {
        const operations = recordNoteMove(next.operations, drag.noteId, drag.origin, point)
        if (operations !== next.operations) {
          next = { ...next, operations, history: pushHistory(next, drag.before, 'note-move') }
        }
      }
      next = { ...next, suppressNoteClick: drag.noteId }
      const effects = []
      if (point.x !== drag.origin.x || point.y !== drag.origin.y) effects.push({ type: 'announceNoteMoved', noteId: drag.noteId })
      if (next.editing?.noteId === drag.noteId) effects.push({ type: 'scrollNoteIntoView' })
      return { state: next, effects }
    }

    case 'note-drag-cancel': {
      const drag = state.noteDrag
      if (!drag || drag.pointerId !== intent.pointerId) return { state, effects: [] }
      let next = { ...state, noteDrag: null }
      if (drag.moved) next = setNotePoint(next, drag.noteId, drag.origin)
      return { state: next, effects: [] }
    }

    case 'note-key': {
      if (state.noteDrag) return { state, effects: [] }
      const dir = directions[intent.key]
      if (!dir) return { state, effects: [] }
      const view = viewOf(state)
      const stepSize = intent.shiftKey ? 1 : Math.max(1, Math.min(view.width, view.height) / 40)
      const point = clampPoint({ x: intent.point.x + dir[0] * stepSize, y: intent.point.y + dir[1] * stepSize }, view)
      if (point.x === intent.point.x && point.y === intent.point.y) return { state, effects: [] }
      let next = setNotePoint(state, intent.noteId, point)
      if (!(next.editing?.noteId === intent.noteId && next.editing.index === null)) {
        next = { ...next, operations: recordNoteMove(next.operations, intent.noteId, intent.point, point),
          history: pushHistory(next, state.operations, 'note-move') }
      }
      return { state: next, effects: [{ type: 'reveal', point }, { type: 'announceNoteMoved', noteId: intent.noteId }] }
    }

    case 'edit-change':
      if (!state.editing) return { state, effects: [] }
      return { state: { ...state, editing: { ...state.editing, value: intent.value } }, effects: [] }

    case 'edit-finish':
      return finishEditState(state)

    case 'edit-cancel':
      return cancelEditState(state)

    case 'undo': {
      let next = resetGesture(state)
      const entry = next.history.at(-1)
      if (next.editing) {
        if (entry?.kind === 'note-move') {
          next = { ...next, operations: entry.operations, history: next.history.slice(0, -1) }
          const restored = next.operations.find(op => op.kind === 'note' && op.id === next.editing.noteId)
          if (restored) next = { ...next, editing: { ...next.editing, point: restored.a } }
          return { state: next, effects: [{ type: 'clearError' }] }
        }
        return cancelEditState(next)
      }
      if (!entry) return { state: next, effects: [] }
      next = { ...next, operations: entry.operations, history: next.history.slice(0, -1) }
      return { state: next, effects: [{ type: 'clearError' }] }
    }

    case 'save': {
      const view = viewOf(state)
      if (!view) return { state, effects: [] }
      const next = pendingNoteOperations(state.operations, state.editing, view)
      if (!hasChanges(state, next)) return { state, effects: [] }
      const after = { ...resetGesture(state), operations: next, editing: null,
        ...(sameOperations(state.operations, next) ? {} : { history: pushHistory(state, state.operations, 'note') }) }
      const notes = notesForView(next, view)
      const commentsChanged = notesChanged(notes, state.initialNotes)
      return {
        state: after,
        effects: [
          { type: 'clearError' },
          { type: 'save', input: { view, operations: next, notes, commentsChanged } },
        ],
      }
    }

    default:
      return { state, effects: [] }
  }
}
