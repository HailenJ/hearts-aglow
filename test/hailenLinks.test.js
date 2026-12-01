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

// Run the page's share script against a fake browser.
import { runInNewContext } from 'node:vm'
const shareScript = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('.share'))

async function tapShare(navigator) {
  const btn = { textContent: 'Share', listeners: {}, addEventListener(t, f) { this.listeners[t] = f } }
  const prompted = []
  runInNewContext(shareScript, {
    document: { querySelector: () => btn },
    navigator,
    prompt: (msg, url) => prompted.push(url),
    setTimeout: () => {},
  })
  await btn.listeners.click()
  return { btn, prompted }
}

test('share falls back to the clipboard when there is no share sheet', async () => {
  let copied
  const { btn } = await tapShare({ clipboard: { writeText: async (u) => { copied = u } } })
  assert.equal(copied, 'https://hailen.info')
  assert.equal(btn.textContent, 'Link copied')
})

test('share still copies when the share sheet errors for a reason other than cancel', async () => {
  let copied
  const err = Object.assign(new Error('nope'), { name: 'NotAllowedError' })
  await tapShare({ share: async () => { throw err }, clipboard: { writeText: async (u) => { copied = u } } })
  assert.equal(copied, 'https://hailen.info')
})

test('cancelling the share sheet does nothing else', async () => {
  const err = Object.assign(new Error('x'), { name: 'AbortError' })
  const { btn, prompted } = await tapShare({ share: async () => { throw err } })
  assert.equal(btn.textContent, 'Share')
  assert.equal(prompted.length, 0)
})

test('with neither share sheet nor clipboard, the link is shown to copy by hand', async () => {
  const { prompted } = await tapShare({})
  assert.deepEqual(prompted, ['https://hailen.info'])
})

test('decorative icons and arrows are hidden from screen readers', () => {
  for (const svg of page.match(/<svg class="i">/g) ?? []) assert.fail(`icon without aria-hidden: ${svg}`)
  assert.doesNotMatch(page, /<span class="meta">↗<\/span>/)
})
