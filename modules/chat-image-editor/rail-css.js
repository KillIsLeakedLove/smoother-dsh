export const railCss = `
.dci-rail,.dci-preview,.dci-drop {
  color: var(--dsw-alias-label-primary);
  font: inherit;
}
.dci-rail-line { display: flex; align-items: center; gap: 3px; }
.dci-page { flex: none; }
.dci-action[aria-disabled='true'] { opacity: .5; cursor: default; }
.dci-rail-notice:not(:empty) {
  margin: 0 3px 4px;
  font-size: 12px;
  color: var(--dsw-alias-state-error-primary);
  overflow-wrap: anywhere;
}
.dci-items {
  display: flex;
  flex: 1;
  min-width: 0;
  gap: 8px;
  list-style: none;
  margin: 0;
  padding: 4px 3px 10px;
  overflow-x: auto;
  scrollbar-width: thin;
}
.dci-image,.dci-file {
  flex: none;
  box-sizing: border-box;
  position: relative;
  block-size: 64px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
  overflow: hidden;
}
.dci-image { inline-size: 80px; }
.dci-file { inline-size: 216px; }
.dci-thumb {
  display: block;
  width: 100%; height: 100%;
  border: 0; padding: 0;
  background: none;
  cursor: zoom-in;
}
.dci-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }
.dci-file-body {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 8px 52px 8px 8px;
  height: 100%;
  box-sizing: border-box;
}
.dci-file-body > svg { flex: none; color: var(--dsw-alias-brand-primary); }
.dci-file-info { min-width: 0; display: grid; gap: 2px; }
.dci-file-info > span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.dci-file-info > small { color: var(--dsw-alias-label-secondary); }
.dci-item-actions {
  position: absolute;
  display: flex;
  gap: 2px;
  inset: 3px 3px auto auto;
}
.dci-action {
  display: inline-grid;
  place-items: center;
  min-width: 24px;
  min-height: 24px;
  padding: 0;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-overlay);
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 5px;
  cursor: pointer;
}
.dci-action:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.dci-action:disabled { opacity: .5; cursor: default; }
.dci-action:focus-visible,.dci-thumb:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
}
.dci-failure {
  position: absolute;
  inset: auto 0 0;
  padding: 1px 4px;
  font-size: 11px;
  line-height: 1.2;
  color: var(--dsw-alias-state-error-primary);
  background: var(--dsw-alias-bg-overlay);
  overflow-wrap: anywhere;
}
.dci-upload {
  position: absolute;
  inset: auto 0 0;
  display: block;
  width: 100%; height: 4px;
  accent-color: var(--dsw-alias-brand-primary);
}
.dci-preview {
  padding: 0;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  max-width: min(92vw, 1080px);
  max-height: 92dvh;
  background: var(--dsw-alias-bg-layer-1);
}
.dci-preview:modal { overscroll-behavior: contain; }
.dci-preview::backdrop {
  overflow: hidden;
  overscroll-behavior: contain;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 36%, transparent);
}
.dci-preview header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
.dci-preview h1 { margin: 0; min-width: 0; overflow-wrap: anywhere; font-size: 14px; }
.dci-preview > img { display: block; max-width: 100%; max-height: 78dvh; object-fit: contain; margin: auto; }
.dci-drop {
  position: fixed;
  inset: 10px;
  z-index: 999;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 8px;
  border: 2px dashed var(--dsw-alias-brand-primary);
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 90%, transparent);
  pointer-events: none;
}
@media (pointer: coarse) {
  .dci-action { min-width: 29px; min-height: 29px; }
  .dci-image { inline-size: 97px; }
}
`;
