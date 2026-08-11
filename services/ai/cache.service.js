const cache = new Map();

export function getCachedAIResponse(key) {
  const item = cache.get(key);
  if (!item || item.expiresAt < Date.now()) {
    cache.delete(key);
    return null;
  }
  return item.value;
}

export function setCachedAIResponse(key, value, ttlMs = 5 * 60 * 1000) {
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}

export function clearAICache() {
  cache.clear();
}
