import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('./client.js', import.meta.url), 'utf8');

test('the model trigger leads with a direct svg icon for compact and side-pane folding rules', () => {
  assert.ok(source.includes("}, icon('M3 4h10v8H3zM5 7h6M5 9h4', 16, 'lcsl-trigger-icon'),"),
    "the model trigger icon must be a direct <svg> child, not wrapped in a <span>");
  assert.ok(!source.includes("className: 'lcsl-trigger-icon' },"),
    "wrapping the trigger icon in a span lets sidechat folding rules hide every child of the button");
  assert.ok(source.includes('.lcsl-trigger-icon { display: var(--dsh-composer-model-icon-display, none); flex: none; }'));
});
