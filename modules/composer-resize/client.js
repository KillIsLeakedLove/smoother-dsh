import { createElement as h, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { GripHorizontal, Minus, Plus } from 'lucide-react';
import { gripMove, maxDraftHeight, MIN_HEIGHT, resizeHeight, restoreHeight } from './height.js';
import en from './locale/en.json';
import zh from './locale/zh.json';

const SLOT = 'conversation.input.overlay';
const NS = 'smoother-dsh-composer-resize';
const KEY = `${NS}.height`;
const MARK = 'data-sdsh-composer-resize';
const EDITOR = '[data-composer-input]:not([aria-haspopup="menu"])';
const SCROLL = `[data-input-scroll]:has(${EDITOR})`;
const CARD = `[data-composer-card]:has(> [data-composer-overlay] [${MARK}]):has(> ${SCROLL})`;
const STEP = 32;

const css = `
  [${MARK}] { display: none; }
  ${CARD} { --sdsh-resize-target: 24px; padding-block-start: var(--sdsh-resize-target); }
  ${CARD} > [data-composer-overlay] [${MARK}] {
    position: absolute; inset-block-start: 0; inset-inline: 0; display: flex;
    justify-content: center; gap: 4px; pointer-events: none;
  }
  [${MARK}] button {
    display: grid; place-items: center; pointer-events: auto; cursor: pointer;
    min-inline-size: var(--sdsh-resize-target); min-block-size: var(--sdsh-resize-target);
    appearance: none; padding: 0; border: 0; border-radius: 6px;
    background: transparent; color: var(--dsw-alias-label-secondary);
  }
  [${MARK}] button:not([aria-disabled='true']):hover { background: var(--dsw-alias-interactive-bg-hover); }
  [${MARK}] button[aria-disabled='true'] { opacity: .5; cursor: default; }
  [${MARK}] button:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: -2px; }
  [${MARK}] .sdsh-resize-grip { cursor: ns-resize; touch-action: pan-x; user-select: none; min-inline-size: 52px; }
  @media (pointer: coarse) { ${CARD} { --sdsh-resize-target: 44px; } }
`;

const listeners = new Set();
let savedHeight;
function snapshot() {
  if (savedHeight === undefined) {
    try { savedHeight = restoreHeight(window.localStorage.getItem(KEY)); }
    catch { savedHeight = null; }
  }
  return savedHeight;
}
function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function save(height) {
  if (height === snapshot()) return;
  savedHeight = height;
  try {
    if (height === null) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, String(height));
  } catch { /* Keep the in-memory preference when storage is unavailable. */ }
  for (const listener of listeners) listener();
}

function layoutAt(control) {
  const card = control?.closest('[data-composer-card]');
  const scroll = card?.querySelector(':scope > [data-input-scroll]');
  if (!scroll) return null;
  const seat = card.closest('[data-composer-seat]');
  return { scroll, seat, pane: seat?.parentElement };
}

function measure({ scroll, seat, pane }) {
  const height = scroll.offsetHeight;
  const available = Math.min(window.innerHeight, window.visualViewport?.height ?? Infinity,
    pane?.clientHeight || window.innerHeight);
  const chrome = Math.max(0, (seat?.offsetHeight ?? height) - height);
  return { height, max: maxDraftHeight(available, chrome) };
}

function ComposerResize({ t }) {
  const id = useId();
  const root = useRef(null);
  const saved = useSyncExternalStore(subscribe, snapshot, () => null);
  const [preview, setPreview] = useState(null);
  const [size, setSize] = useState(null);
  const drag = useRef(null);
  const dragged = useRef(false);
  const height = preview ?? saved;
  useLayoutEffect(() => {
    const view = layoutAt(root.current);
    if (!view) return;
    const update = () => {
      const next = measure(view);
      setSize(previous => previous?.height === next.height && previous?.max === next.max ? previous : next);
    };
    update();
    const observer = new ResizeObserver(update);
    for (const element of [view.scroll, view.seat, view.pane]) if (element) observer.observe(element);
    window.visualViewport?.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);
  const changeBy = (control, delta) => {
    const view = layoutAt(control);
    if (!view) return;
    const { height, max } = measure(view);
    const next = resizeHeight(height, delta, max);
    if (next !== height) save(next);
  };
  const onPointerDown = event => {
    if (!event.isPrimary || event.button !== 0 || drag.current) return;
    const view = layoutAt(event.currentTarget);
    if (!view) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragged.current = false;
    drag.current = { ...measure(view), pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
      resizing: false, moved: false };
  };
  const updateDrag = (event, done) => {
    const start = drag.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const delta = gripMove(start, event.clientX, event.clientY);
    dragged.current = start.moved;
    const next = resizeHeight(start.height, delta, size?.max ?? start.max);
    if (done) {
      drag.current = null;
      if (next !== start.height) save(next);
      setPreview(null);
    } else setPreview(next === start.height ? null : next);
  };
  const cancelDrag = event => {
    if (drag.current?.pointerId !== event.pointerId) return;
    dragged.current = true;
    drag.current = null;
    setPreview(null);
  };
  const keepDraftFocus = event => event.preventDefault();
  const stepButton = (key, Icon, delta) => {
    const atLimit = size !== null && resizeHeight(size.height, delta, size.max) === size.height;
    return h('button', {
      type: 'button', title: t(key), 'aria-label': t(key), 'aria-disabled': atLimit,
      onMouseDown: keepDraftFocus,
      onClick: event => { event.stopPropagation(); if (!atLimit) changeBy(event.currentTarget, delta); },
    }, h(Icon, { size: 14, 'aria-hidden': true }));
  };

  // shortcut: this layout targets the native 0.2.2 composer markers; remove the selector bridge when DSH exposes a height control.
  const activeCard = `[data-composer-card]:has(> [data-composer-overlay] [${MARK}=${JSON.stringify(id)}])`;
  const manual = height === null ? '' : `
    ${activeCard} > ${SCROLL} {
      --sdsh-draft-height: max(${MIN_HEIGHT}px, min(${Math.min(height, size?.max ?? height)}px, 60dvh));
      height: var(--sdsh-draft-height); max-height: none;
    }
    ${activeCard} > ${SCROLL} ${EDITOR} { min-height: var(--sdsh-draft-height); }
  `;
  return h('div', { ref: root, [MARK]: id, role: 'group', 'aria-label': t('height') },
    h('style', null, css + manual),
    stepButton('shorter', Minus, -STEP),
    h('button', {
      type: 'button', className: 'sdsh-resize-grip', title: t('drag'),
      'aria-label': t('reset'), 'aria-description': t('drag'), 'aria-keyshortcuts': 'ArrowUp ArrowDown Home',
      onMouseDown: keepDraftFocus,
      onPointerDown, onPointerMove: event => updateDrag(event, false), onPointerUp: event => updateDrag(event, true),
      onPointerCancel: cancelDrag, onLostPointerCapture: cancelDrag,
      onClick: event => { event.stopPropagation(); if (event.detail === 0 || !dragged.current) save(null); },
      onKeyDown: event => {
        if (event.key === 'Home') save(null);
        else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          changeBy(event.currentTarget, event.key === 'ArrowUp' ? STEP : -STEP);
        } else return;
        event.preventDefault();
      },
    }, h(GripHorizontal, { size: 16, 'aria-hidden': true })),
    stepButton('taller', Plus, STEP),
  );
}

export const inject = ['slots', 'locale'];
export function apply(ctx) {
  if (!globalThis.CSS?.supports('selector(:has(*))')) return;
  ctx.effect(() => ctx.locale.register(NS, { en, zh }));
  ctx.slots.inject(SLOT, () => ctx.slots.register({ name: SLOT, id: NS, locale: NS }, ComposerResize));
}
