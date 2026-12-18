export const editorCss = `
.dsh-ie {
  box-sizing: border-box;
  inset: 0;
  margin: auto;
  inline-size: min(64rem, calc(100% - 1.5rem));
  block-size: min(46rem, calc(100dvh - 1.5rem));
  max-inline-size: none;
  max-block-size: none;
  padding: 0;
  border: 1px solid var(--dsw-alias-border-l2, #a7a7a7);
  border-radius: 8px;
  color: var(--dsw-alias-label-primary, CanvasText);
  background: var(--dsw-alias-bg-layer-1, Canvas);
  box-shadow: 0 12px 40px #0004;
  font: inherit;
}
.dsh-ie[open] {
  display: grid;
  grid-template-rows: auto auto minmax(9rem, 1fr) auto auto;
}
.dsh-ie:modal { overscroll-behavior: contain; }
.dsh-ie::backdrop {
  background: var(--dsw-alias-bg-overlay, #0008);
  overflow: hidden;
  overscroll-behavior: contain;
}
.dsh-ie-header,
.dsh-ie-toolbar,
.dsh-ie-footer {
  display: flex;
  min-inline-size: 0;
  justify-content: space-between;
  align-items: center;
  gap: .5rem;
  padding: .65rem 1rem;
}
.dsh-ie-header h1 {
  margin: 0;
  font-size: 1rem;
  font-weight: 650;
  line-height: 1.3;
}
.dsh-ie-dimensions {
  color: var(--dsw-alias-label-secondary, CanvasText);
  font-size: .8125rem;
  font-variant-numeric: tabular-nums;
}
.dsh-ie-toolbar {
  justify-content: start;
  flex-wrap: wrap;
  border-block: 1px solid var(--dsw-alias-border-l1, #8885);
}
.dsh-ie-tools,
.dsh-ie-colors {
  display: flex;
  flex-wrap: wrap;
  gap: .25rem;
}
.dsh-ie-colors {
  position: relative;
  align-items: center;
  border-inline-start: 1px solid var(--dsw-alias-border-l1, #8885);
  padding-inline-start: .5rem;
}
.dsh-ie-colors[data-disabled] { opacity: .45; }
.dsh-ie-color-trigger {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .125rem;
  min-inline-size: 2.25rem;
  min-block-size: 2.25rem;
  padding: .25rem;
  border-radius: 6px;
  cursor: default;
}
.dsh-ie-colors:not([data-disabled]):hover .dsh-ie-color-trigger { background: var(--dsw-alias-bg-layer-2, #8882); }
.dsh-ie-color-trigger > span {
  display: block;
  inline-size: 1.25rem;
  block-size: 1.25rem;
  border: 1px solid var(--dsw-alias-border-l2, #8889);
  border-radius: 50%;
}
.dsh-ie-color-trigger svg { flex: none; color: var(--dsw-alias-label-secondary, CanvasText); }
.dsh-ie-palette {
  position: absolute;
  z-index: 5;
  inset-block-start: 100%;
  inset-inline-start: 0;
  display: grid;
  grid-template-columns: repeat(3, auto);
  gap: .25rem;
  padding: .375rem;
  border: 1px solid var(--dsw-alias-border-l2, #999);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1, Canvas);
  box-shadow: 0 6px 20px #0006;
}
.dsh-ie-stroke {
  display: flex;
  align-items: center;
  gap: .375rem;
  border-inline-start: 1px solid var(--dsw-alias-border-l1, #8885);
  padding-inline-start: .5rem;
  color: var(--dsw-alias-label-secondary, CanvasText);
  font-size: .8125rem;
  white-space: nowrap;
}
.dsh-ie-stroke input {
  inline-size: 5rem;
  margin: 0;
  accent-color: var(--dsw-alias-brand-primary, LinkText);
  cursor: pointer;
}
.dsh-ie-stroke input:disabled { cursor: default; }
.dsh-ie-stroke:has(input:disabled) { opacity: .45; }
.dsh-ie-stroke output { min-inline-size: 2rem; font-variant-numeric: tabular-nums; }
.dsh-ie-undo { margin-inline-start: auto; }
.dsh-ie-copy-wrap {
  position: relative;
  display: inline-flex;
}
.dsh-ie-toast {
  position: absolute;
  z-index: 6;
  inset-block-start: calc(100% + .375rem);
  inset-inline-start: 50%;
  transform: translateX(-50%);
  padding: .3rem .55rem;
  border: 1px solid var(--dsw-alias-border-l2, #999);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1, Canvas);
  color: var(--dsw-alias-label-primary, CanvasText);
  box-shadow: 0 6px 20px #0006;
  font-size: .8125rem;
  line-height: 1.2;
  white-space: nowrap;
  pointer-events: none;
}
.dsh-ie-zoom {
  display: flex;
  align-items: center;
  gap: .25rem;
  border-inline-start: 1px solid var(--dsw-alias-border-l1, #8885);
  padding-inline-start: .5rem;
}
.dsh-ie-zoom-value {
  min-inline-size: 3.25rem;
  font-size: .8125rem;
  font-variant-numeric: tabular-nums;
}
.dsh-ie button {
  box-sizing: border-box;
  display: inline-flex;
  min-inline-size: 2.25rem;
  min-block-size: 2.25rem;
  align-items: center;
  justify-content: center;
  gap: .375rem;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
  line-height: 1.2;
  padding: .25rem;
}
.dsh-ie button:enabled:not([aria-disabled='true']):hover { background: var(--dsw-alias-bg-layer-2, #8882); }
.dsh-ie button[aria-pressed='true'] {
  border-color: var(--dsw-alias-brand-primary, LinkText);
  background: var(--dsw-alias-bg-layer-2, #8882);
}
.dsh-ie button:is(:disabled, [aria-disabled='true']) { opacity: .45; cursor: default; }
.dsh-ie :is(button, input, textarea, .dsh-ie-draw):focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary, Highlight);
  outline-offset: 2px;
}
.dsh-ie-swatch span {
  display: grid;
  place-items: center;
  inline-size: 1.25rem;
  block-size: 1.25rem;
  border: 1px solid var(--dsw-alias-border-l2, #8889);
  border-radius: 50%;
}
.dsh-ie-markers {
  position: absolute;
  z-index: 2;
  inset: 0;
  pointer-events: none;
}
.dsh-ie .dsh-ie-note-marker {
  position: absolute;
  inline-size: 2rem;
  block-size: 2rem;
  min-inline-size: 2rem;
  min-block-size: 2rem;
  padding: 0;
  transform: translate(-50%, -50%);
  border: 2px solid var(--dsw-alias-bg-layer-1, Canvas);
  border-radius: 50%;
  background: var(--dsw-alias-brand-primary, #1769aa);
  color: var(--dsw-alias-label-primary-foreground, #fff);
  box-shadow: 0 1px 5px #0008;
  font-size: .75rem;
  font-weight: 700;
  pointer-events: auto;
  cursor: grab;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
}
.dsh-ie .dsh-ie-note-marker[data-dragging] { cursor: grabbing; }
.dsh-ie button.dsh-ie-note-marker:enabled:hover { background: var(--dsw-alias-brand-primary, #1769aa); }
.dsh-ie .dsh-ie-note-marker[aria-expanded='true'] { outline: 2px solid var(--dsw-alias-brand-primary, Highlight); outline-offset: 2px; }
.dsh-ie-note {
  position: absolute;
  z-index: 3;
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: .25rem;
  inline-size: min(16rem, 60%);
  padding: .35rem;
  transform: translate(.35rem, 1.5rem);
  border: 1px solid var(--dsw-alias-border-l2, #999);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1, Canvas);
  box-shadow: 0 6px 20px #0006;
}
.dsh-ie-note[data-flip-x] { transform: translate(calc(-100% - .35rem), 1.5rem); }
.dsh-ie-note[data-flip-y] { transform: translate(.35rem, calc(-100% - 1.5rem)); }
.dsh-ie-note[data-flip-x][data-flip-y] {
  transform: translate(calc(-100% - .35rem), calc(-100% - 1.5rem));
}
.dsh-ie-note textarea {
  flex: 1 1 100%;
  min-inline-size: 0;
  box-sizing: border-box;
  field-sizing: content;
  min-block-size: 2.25rem;
  max-block-size: 8rem;
  resize: none;
  padding: .3rem .5rem;
  color: inherit;
  background: var(--dsw-alias-bg-base, Canvas);
  border: 1px solid var(--dsw-alias-border-l2, #999);
  border-radius: 6px;
  font: inherit;
}
.dsh-ie-note-actions {
  display: flex;
  justify-content: end;
  gap: .25rem;
  inline-size: 100%;
}
.dsh-ie-note-actions .dsh-ie-note-ok {
  background: var(--dsw-alias-button-primary-fill, Highlight);
  color: var(--dsw-alias-label-primary-foreground, #fff);
}
.dsh-ie-stage {
  display: grid;
  grid-template-rows: minmax(0, 1fr);
  min-inline-size: 0;
  padding: .75rem;
  container-type: size;
  background: var(--dsw-alias-bg-base, Canvas);
}
.dsh-ie-viewport {
  display: flex;
  overflow: auto;
  min-inline-size: 0;
  min-block-size: 0;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--dsw-alias-border-l2, #8888) transparent;
}
.dsh-ie-board {
  position: relative;
  flex: none;
  margin: auto;
  inline-size: calc(min(100cqw - var(--dsh-ie-sb, 0px), (100cqh - var(--dsh-ie-sb, 0px)) * var(--dsh-ie-ratio)) * var(--dsh-ie-zoom, 1));
  background-color: var(--dsw-alias-bg-layer-1, Canvas);
  background-image: conic-gradient(#8883 25%, transparent 0 50%, #8883 0 75%, transparent 0);
  background-size: 1rem 1rem;
  box-shadow: 0 0 0 1px var(--dsw-alias-border-l1, #8885);
}
.dsh-ie-board canvas { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; }
.dsh-ie-draw { cursor: crosshair; touch-action: none; }
.dsh-ie-draw[data-tool='pan'] { cursor: grab; }
.dsh-ie-draw[data-panning] { cursor: grabbing; }
.dsh-ie-draw[aria-disabled='true'] { cursor: wait; }
.dsh-ie-loading { margin: auto; padding: .5rem; color: var(--dsw-alias-label-secondary, CanvasText); }
.dsh-ie-error { color: var(--dsw-alias-state-error-primary, #c43b3b); overflow-wrap: anywhere; }
.dsh-ie-error:not(:empty) { padding: .55rem 1rem; }
.dsh-ie-footer {
  justify-content: end;
  flex-wrap: wrap;
  border-block-start: 1px solid var(--dsw-alias-border-l1, #8885);
}
.dsh-ie-footer button { padding-inline: .75rem; border-color: var(--dsw-alias-border-l2, #999); }
.dsh-ie-footer .dsh-ie-done {
  background: var(--dsw-alias-button-primary-fill, Highlight);
  border-color: transparent;
  color: var(--dsw-alias-label-primary-foreground, #fff);
}
.dsh-ie-footer .dsh-ie-done:enabled:not([aria-disabled='true']):hover {
  background: var(--dsw-alias-button-primary-hover, Highlight);
}
.dsh-ie-sr {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (pointer: coarse) {
  .dsh-ie button { min-inline-size: 2.75rem; min-block-size: 2.75rem; }
  .dsh-ie-color-trigger { min-inline-size: 2.75rem; min-block-size: 2.75rem; }
  .dsh-ie .dsh-ie-note-marker { inline-size: 2.75rem; block-size: 2.75rem; }
  .dsh-ie-note textarea { min-block-size: 2.75rem; font-size: max(1rem, 1em); }
}
@media (forced-colors: active) {
  .dsh-ie-swatch span,
  .dsh-ie-color-trigger > span { forced-color-adjust: none; }
  .dsh-ie button[aria-pressed='true'] { border-color: Highlight; }
}
`
