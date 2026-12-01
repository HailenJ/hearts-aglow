import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { musicReleases } from '../src/data/fallback.js'

// public/hailen/index.html is hand-edited (it's what hailen.info forwards to).
// This makes sure an edit can't quietly drop a way to hear or reach Hailen.
const page = readFileSync(new URL('../public/hailen/index.html', import.meta.url), 'utf8')

const REQUIRED = [
  'https://hailenjackson.bandcamp.com/',
  'https://open.spotify.com/artist/4DW7EVuc3o9ce5QcN7ugeF',
  'https://music.apple.com/us/artist/hailen-jackson/1312703220',
  'https://www.instagram.com/hailenjackson',
  'https://www.tiktok.com/@hailenjackson',
  'https://bsky.app/profile/hailen.info',
  'https://x.com/hailenjackson',
  'https://daily.bandcamp.com/features/hailen-jackson-drift-interview',
  'mailto:hailen@heartsaglow.io',
]

test('every required link is on the page', () => {
  for (const url of REQUIRED) assert.ok(page.includes(`href="${url}"`), `missing ${url}`)
})

test('the discography strip has every release', () => {
  for (const r of musicReleases) assert.ok(page.includes(`href="${r.url}"`), `missing ${r.title}`)
})

test('every outbound link is counted', () => {
  const anchors = page.match(/<a\b[^>]*href="(https?:|mailto:)[^>]*>/g) ?? []
  assert.ok(anchors.length > 0)
  for (const a of anchors) assert.match(a, /data-goatcounter-click="/, a)
})

test('motion stops for reduced-motion users', () => {
  assert.match(page, /prefers-reduced-motion:\s*reduce/)
})

test('it previews well when shared', () => {
  assert.match(page, /<title>Hailen Jackson<\/title>/)
  assert.match(page, /property="og:image"/)
})

test('every image reserves its space, so a failed cover cannot collapse the layout', () => {
  const imgs = page.match(/<img\b[^>]*>/g) ?? []
  assert.equal(imgs.length, 11)
  for (const img of imgs) {
    assert.match(img, /\bwidth="\d+"/, img)
    assert.match(img, /\bheight="\d+"/, img)
    assert.match(img, /\balt="/, img)
  }
})

test('no block content inside a phrasing <span>', () => {
  assert.doesNotMatch(page, /<span>\s*<span class="eyebrow">/)
})
