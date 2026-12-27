// Scope only the synchronous construction pass. Shared factories are also used by
// other viewers and thumbnails. Never let a quality preference leak into them.
export let precise = false
export function buildAt(quality, build) {
  const prior = precise
  precise = quality === 'fine'
  try { return build() } finally { precise = prior }
}

// Keep polygonal nuts, stock, and keyed shafts polygonal.
export function segments(n) {
  if (!precise || n < 12) return n
  return n < 24 ? n + 8 : Math.max(n, Math.min(96, Math.ceil(n * 1.5)))
}
