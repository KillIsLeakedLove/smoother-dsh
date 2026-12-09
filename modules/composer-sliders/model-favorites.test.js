import test from 'node:test';
import assert from 'node:assert/strict';
import { favoriteKey, hasFavorite, matchesQuery, resolveFavorites, toggleFavorite } from './model-favorites.js';

const groups = [
  { id: 'openlux', name: 'OpenLux', models: [
    { id: 'gpt-6.2-astra', name: 'GPT 6.2 Astra' },
    { id: 'gpt-6.2-sol', name: 'GPT 6.2 Sol' },
  ] },
  { id: 'bearlab', name: 'BearLab', models: [
    { id: 'gpt-6.2-astra', name: 'GPT 6.2 Astra' },
    { id: 'minimax-m4', name: 'MiniMax M4' },
  ] },
];

test('favorites are keyed by provider and model', () => {
  assert.notEqual(favoriteKey('a/b', 'c'), favoriteKey('a', 'b/c'));
  assert.equal(hasFavorite([{ provider: 'openlux', model: 'x' }], 'openlux', 'x'), true);
  assert.equal(hasFavorite([{ provider: 'openlux', model: 'x' }], 'bearlab', 'x'), false);
});

test('toggling adds a favorite or removes it without mutating the input', () => {
  const start = [];
  const added = toggleFavorite(start, 'openlux', 'gpt-6.2-astra');
  assert.deepEqual(added, [{ provider: 'openlux', model: 'gpt-6.2-astra' }]);
  assert.deepEqual(start, []);
  assert.deepEqual(toggleFavorite(added, 'openlux', 'gpt-6.2-astra'), []);
  assert.deepEqual(toggleFavorite(added, 'bearlab', 'gpt-6.2-astra'), [
    { provider: 'openlux', model: 'gpt-6.2-astra' },
    { provider: 'bearlab', model: 'gpt-6.2-astra' },
  ]);
});

test('resolveFavorites orders available rows by natural display name and keeps duplicate names', () => {
  const rows = resolveFavorites(groups, [
    { provider: 'bearlab', model: 'gpt-6.2-astra' },
    { provider: 'openlux', model: 'gpt-6.2-sol' },
    { provider: 'openlux', model: 'gpt-6.2-astra' },
    { provider: 'openlux', model: 'missing' },
  ]);
  assert.deepEqual(rows.map(({ group, item }) => `${group.id}/${item.id}`), [
    'openlux/gpt-6.2-astra', 'bearlab/gpt-6.2-astra', 'openlux/gpt-6.2-sol',
  ]);
  // Identical labels keep the provider-group order (openlux before bearlab).
  assert.equal(rows[0].group.id, 'openlux');
  assert.equal(rows[1].group.id, 'bearlab');
});

test('natural ordering treats numbers as values', () => {
  const numeric = [{ id: 'p', models: [
    { id: 'a', name: 'GPT 6.10 Sol' },
    { id: 'b', name: 'GPT 6.2 Astra' },
  ] }];
  const rows = resolveFavorites(numeric, [{ provider: 'p', model: 'a' }, { provider: 'p', model: 'b' }]);
  assert.deepEqual(rows.map(row => row.item.name), ['GPT 6.2 Astra', 'GPT 6.10 Sol']);
});

test('favorites without available models resolve to nothing', () => {
  assert.deepEqual(resolveFavorites(groups, []), []);
  assert.deepEqual(resolveFavorites(groups, [{ provider: 'gone', model: 'x' }]), []);
});

test('search matches names as case-insensitive subsequences', () => {
  assert.equal(matchesQuery('GPT 6.2 Astra', 'gt6a'), true);
  assert.equal(matchesQuery('GPT 6.2 Astra', '  ASTRA  '), true);
  assert.equal(matchesQuery('GPT 6.2 Astra', '6.3'), false);
  assert.equal(matchesQuery('GPT 6.2 Astra', ''), true);
});
