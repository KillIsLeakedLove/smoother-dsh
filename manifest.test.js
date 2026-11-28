import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const changelog = readFileSync(new URL('./CHANGELOG.md', import.meta.url), 'utf8');

test('the manifest declares the DSH versions this plugin supports', () => {
  assert.equal(typeof manifest.engines, 'object');
  assert.equal(typeof manifest.engines.dsh, 'string');
  assert.ok(manifest.engines.dsh.trim() !== '');
  assert.ok(!manifest.engines.dsh.includes('workspace:'), 'workspace: ranges are rejected in engines.dsh');
});

test('every released version has a changelog entry', () => {
  assert.ok(changelog.includes(`## ${manifest.version} `), `CHANGELOG.md has no entry for ${manifest.version}`);
});
