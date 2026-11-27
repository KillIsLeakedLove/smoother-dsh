export const MIN_HEIGHT = 52;
const MIN_TRANSCRIPT_SPACE = 48;

export function restoreHeight(value) {
  const height = Number(value);
  return Number.isSafeInteger(height) && height >= MIN_HEIGHT ? height : null;
}

export function maxDraftHeight(availableHeight, chromeHeight) {
  return Math.max(MIN_HEIGHT, Math.floor(Math.min(availableHeight * 0.6, availableHeight - chromeHeight - MIN_TRANSCRIPT_SPACE)));
}

export function gripMove(gesture, x, y) {
  const delta = gesture.startY - y;
  gesture.resizing ||= Math.abs(delta) >= 3;
  // A captured horizontal drag can still dispatch a click on release.
  gesture.moved ||= gesture.resizing || Math.abs(gesture.startX - x) >= 3;
  return gesture.resizing ? delta : 0;
}

export function resizeHeight(start, delta, max) {
  const target = Math.min(max, Math.max(MIN_HEIGHT, Math.round(start + delta)));
  if (delta > 0) return Math.max(start, target);
  if (delta < 0) return Math.min(start, target);
  return start;
}
