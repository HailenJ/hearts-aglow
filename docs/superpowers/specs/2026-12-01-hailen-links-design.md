# hailen.info link page — design

## Intent
A link-in-bio page for Hailen Jackson's music, replacing Linktree. It lives on
heartsaglow.io, and hailen.info points to it. It's for fans tapping a bio link
on Instagram, TikTok, Bluesky or X. It should get them listening, and it
should sell Hailen to press, sync and collaborators.

## Goals / non-goals
- Goal: loads instantly in in-app browsers and gets the visitor listening in one tap.
- Goal: looks like Hearts Aglow (dark ground, bloom palette, site fonts).
- Goal: shows credibility (press, quote, depth of catalogue) without looking like a CV.
- Non-goal: newsletter, email form, player embed, Sanity editing, audio preview (maybe later).
- Anti-goal: anything that needs the SPA boot or WebGL to show the links.

## Approaches
- **A. Standalone `public/hailen/index.html` at `heartsaglow.io/hailen`, with hailen.info redirecting to it (chosen).** It's fast, follows the `privacy.html` pattern, and works on both hosts.
- B. Serve hailen.info as its own site. Rejected because it needs extra hosting and an extra certificate for little gain.
- C. A window inside the SPA (`#/hailen`). Rejected because it's slow on phones and leaves a hash in the URL.

## Content (top to bottom)
1. **HAILEN JACKSON** — "Musician & developer. Every record is free to download."
2. Credits line, in small caps: "Featured by BBC Radio · Spotify's Ambiente · Bandcamp Daily". The Bandcamp Daily part links to the interview.
3. **Latest release card:** Drift 6 (2024) cover, glowing in the cover's own colour, linking to its Bandcamp page. Story line: "Drift is an ongoing ambient series. Drift 4 was played by houseplants; Drift 6 by human biofeedback."
4. **Buttons:**
   - Bandcamp (tagged "free download"): https://hailenjackson.bandcamp.com/
   - Spotify: https://open.spotify.com/artist/4DW7EVuc3o9ce5QcN7ugeF
   - Apple Music: https://music.apple.com/us/artist/hailen-jackson/1312703220
5. **Quote:**
   > "Jackson's soothing sounds feel more alien than ever, but his process has never been so personal."
   > — Miles Bowe, Bandcamp Daily
   - Links to https://daily.bandcamp.com/features/hailen-jackson-drift-interview
6. **Discography strip:** all 10 releases, swiped sideways. Each cover opens its Bandcamp album page. Covers and URLs are taken from `src/data/fallback.js`, and the images load lazily.
7. **Icon row:**
   - Instagram: https://www.instagram.com/hailenjackson
   - TikTok: https://www.tiktok.com/@hailenjackson
   - Bluesky: https://bsky.app/profile/hailen.info
   - X: https://x.com/hailenjackson
8. **Licensing & collaboration:** `mailto:hailen@heartsaglow.io`.
9. **Share button:** uses `navigator.share`, and falls back to copying the link when that isn't available.
10. Footer: "Hearts Aglow ↗" linking to heartsaglow.io.

## Look and motion
- **Ground:** a Turrell-style colour field made of CSS radial gradients from the `--bloom-*` colours, plus a faint grain. No WebGL.
- **Breathing:** the ground slowly pulses at 60 BPM, the resting-heart default the site already uses, because there's no measured BPM for Drift 6. It stops for anyone with `prefers-reduced-motion` set.
- **Fonts:** the same Google Fonts as the site.

## Builder's calls
- One HTML file with inline CSS and SVG icons. The only JS is GoatCounter and the share button.
- Every link gets a GoatCounter click event (`data-goatcounter-click`).
- Its own OG and Twitter tags: "Hailen Jackson", with the Drift 6 cover as the preview image.
- Links are edited by hand. When a new record drops, update the release card and the strip.
- A small node test checks that the page holds the required links (so a hand edit can't drop Bandcamp, Spotify or Apple Music).

## hailen.info (manual, outside the repo)
- Today hailen.info is a Squarespace Domains forward to `linktr.ee/hailen.info`.
- Change it to a 301 forward to `https://heartsaglow.io/hailen`.
- **Keep the `_atproto` TXT record.** It verifies the Bluesky handle `@hailen.info`.
