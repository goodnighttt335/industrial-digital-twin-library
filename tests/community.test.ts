import { expect, test } from 'vitest'
import {
  readStarCache,
  STAR_BACKOFF_MS,
  STAR_TTL_MS,
  writeStarCache,
} from '../src/controllers/community'

function memoryStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value)
    },
  }
}

test('caches GitHub star count for TTL and expires cleanly', () => {
  const storage = memoryStorage()
  writeStarCache(storage, 42, STAR_TTL_MS, 1000)
  expect(readStarCache(storage, 1000 + STAR_TTL_MS - 1)?.stars).toBe(42)
  expect(readStarCache(storage, 1000 + STAR_TTL_MS)).toBeNull()
})

test('caches failure backoff without storing fake stars', () => {
  const storage = memoryStorage()
  writeStarCache(storage, undefined, STAR_BACKOFF_MS, 2000)
  const hit = readStarCache(storage, 2000 + 60_000)
  expect(hit).not.toBeNull()
  expect(hit?.stars).toBeUndefined()
  expect(readStarCache(storage, 2000 + STAR_BACKOFF_MS)).toBeNull()
})

test('ignores malformed cache entries', () => {
  const storage = memoryStorage()
  storage.setItem('ly27.github.stars.v1', '{broken')
  expect(readStarCache(storage)).toBeNull()
})
