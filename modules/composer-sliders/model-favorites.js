const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export function favoriteKey(provider, model) {
  return JSON.stringify([provider, model]);
}

export function hasFavorite(favorites, provider, model) {
  const key = favoriteKey(provider, model);
  return favorites.some(entry => favoriteKey(entry.provider, entry.model) === key);
}

export function toggleFavorite(favorites, provider, model) {
  const key = favoriteKey(provider, model);
  if (hasFavorite(favorites, provider, model)) {
    return favorites.filter(entry => favoriteKey(entry.provider, entry.model) !== key);
  }
  return [...favorites, { provider, model }];
}

// Models that are still available, in display-name order. The stable sort keeps
// the provider-group order for identical names.
export function resolveFavorites(groups, favorites) {
  if (favorites.length === 0) return [];
  const wanted = new Set(favorites.map(entry => favoriteKey(entry.provider, entry.model)));
  const rows = [];
  for (const group of groups) {
    for (const item of group.models) {
      if (wanted.has(favoriteKey(group.id, item.id))) rows.push({ group, item });
    }
  }
  return rows.sort((a, b) => collator.compare(a.item.name ?? '', b.item.name ?? ''));
}

export function matchesQuery(value, query) {
  const needle = query.trim().toLocaleLowerCase();
  let index = 0;
  for (const character of value.toLocaleLowerCase()) if (character === needle[index]) index++;
  return index === needle.length;
}
