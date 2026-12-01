# hailen.info Link Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static link-in-bio page for Hailen Jackson's music at `heartsaglow.io/hailen`.

**Architecture:** One self-contained HTML file in `public/hailen/index.html`. Vite copies it verbatim to `dist/hailen/index.html`, so both hosts serve it at `/hailen/`. A node:test file guards the required links and the reduced-motion rule.

**Tech Stack:** HTML and CSS, a few lines of vanilla JS (share button), GoatCounter, Google Fonts (Anybody, Archivo, Martian Mono), node:test.

**Spec:** `docs/superpowers/specs/2026-12-01-hailen-links-design.md`

## Global Constraints
- No WebGL, no framework, no new npm dependencies. The only external requests are Google Fonts, the GoatCounter script, and bcbits/Sanity cover images.
- Colours come from the site's tokens: `--void #08070b`, `--bloom-warm #ff4d6d`, `--bloom-warm-2 #ffa878`, `--bloom-deep #7a2f43`, `--signal #dff4ff`, text `rgba(255,255,255,.95/.80/.66)`.
- All copy is verbatim from the spec. The quote is "Jackson's soothing sounds feel more alien than ever, but his process has never been so personal." — Miles Bowe, Bandcamp Daily.
- Every outbound link has `data-goatcounter-click` with a short name (for example `hailen-spotify`), plus `target="_blank" rel="noopener"`. The mailto link gets the click attribute but no target.
- Body text must stay readable on a 320px-wide screen, with no horizontal page scroll. Only the discography strip scrolls sideways.

## Review Focus
- **In-app browsers without `navigator.share`** (Instagram on Android): the share button copies the URL and confirms "Link copied". If the clipboard isn't available either, it does nothing and doesn't throw.
- **`prefers-reduced-motion: reduce`:** the breathing animation stops. The test checks for the media query.
- **A cover image that fails to load:** the card keeps its size and shows a dark tile with the title, so the layout doesn't collapse. Every `<img>` gets width, height and alt.
- **320px viewport:** the strip scrolls on its own and the page doesn't. Checked by eye in the polish passes.
- **Keyboard users:** every link and the button show a visible `:focus-visible` ring in `--signal`.

---

### Task 1: The page and its guard test

**Files:**
- Create: `public/hailen/index.html`
- Test: `test/hailenLinks.test.js`

**Interfaces:** Produces the page that Task 2 polishes. Nothing else consumes it.

- [ ] **Step 1: Write the failing test** `test/hailenLinks.test.js`. It reads `public/hailen/index.html` and asserts:
  - it includes each of the 7 spec URLs, the interview URL, `mailto:hailen@heartsaglow.io`, and all 10 album URLs from `src/data/fallback.js` (import `musicReleases`, check each `url`);
  - it matches `/prefers-reduced-motion:\s*reduce/`;
  - every `<a href="http` carries `data-goatcounter-click`;
  - it contains `og:image` and `<title>Hailen Jackson</title>`.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL, because the file doesn't exist.
- [ ] **Step 3: Build the page.** Follow the spec's section order. The ground is layered radial gradients with a 16s breathing keyframe tied to 60 BPM (scale and opacity, ease-in-out), plus an SVG-noise grain at low opacity. The release card glow uses Drift 6's dominant cover colour, sampled once and hard-coded. The strip is `overflow-x:auto; scroll-snap-type:x mandatory` with `loading="lazy"` covers. Icons are inline SVG paths. The GoatCounter tag is the same as in `index.html` but without the hash `path` override.
- [ ] **Step 4:** Run `npm test && npm run build && ls dist/hailen/index.html`. Expected: all tests pass and the file exists.
- [ ] **Step 5: Commit** `feat: hailen.info link page at /hailen`, including the spec and plan.

### Task 2: Four polish passes

Each pass: run `npm run dev`, screenshot `/hailen/` at 390px and 1280px, critique against the spec's intent (beautiful, fun, sells), fix the top issues, run `npm test`, then commit `style(hailen): polish pass N`.
- [ ] **Pass 1:** hierarchy and spacing (type scale, rhythm, release card prominence).
- [ ] **Pass 2:** colour and light (gradient field, card glow, contrast ≥ 4.5:1 for body text).
- [ ] **Pass 3:** motion and interaction (breathing, hover and press states, strip snap, share feedback, focus rings).
- [ ] **Pass 4:** edge cases and polish (320px, image failure, OG preview, copy read-through).
