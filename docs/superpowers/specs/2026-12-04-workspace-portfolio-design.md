# Portfolio Redesign — "Developer Workspace" + MooTrack Entry

**Date:** 2026-12-04
**Repo:** `/Users/jatisampurna/Projects/Side/agungputrap.github.io` (zero-build, GitHub Pages, branch `master`)
**Supersedes:** `docs/superpowers/specs/2026-11-09-retro-portfolio-design.md` (visual direction only)

---

## 1. Approved decisions

| # | Decision | Choice |
|---|---|---|
| 1 | Aesthetic | **Hybrid dev-workspace** — keep pixel fonts as identity on headings/badges/buttons, re-skin panels as editor windows (title bar, tabs, gutter). Drop the `PRESS START` boot screen and the chiptune loop. Keep the audio toggle for UI blips. |
| 2 | three.js scene | **Behind-the-shoulder desk.** Low-poly desk, monitor front-and-center showing a live typing code editor (canvas texture), dark head/shoulder silhouette in the foreground, keyboard with animated key presses, warm lamp light, dust motes. |
| 3 | MooTrack claims | **React web app + Android app.** Web: React + TypeScript + TanStack Query. Mobile: Android app shipped as APK with offline sync. |
| 4 | Assets | **Capture screenshots** of mootrack.live with `agent-browser`, optimize under `assets/mootrack/`, use in the card and refresh the OG image. |

Not in scope: build tooling, frameworks, light theme, CMS, analytics, contact form, i18n, scroll-driven 3D, game navigation.

---

## 2. What changes at a glance

| Area | Today | After |
|---|---|---|
| Hero 3D | `starfield.js` — drifting `Points` | `workspace.js` — lit low-poly desk diorama with a live editor on the monitor |
| Hero fallback | static star dots in CSS | static CSS editor window mock (also the no-JS / mobile / reduced-motion view) |
| Panels | flat `.panel` with hard shadow | `.window` chrome: title bar, tabs, dotted file label, optional gutter |
| Sections | `01 ·` + pixel title | `01 ·` + pixel title + mono path (`~/portfolio`) |
| Experience | "quest" cards with `level` plate | git-log style entries: mono hash + date + role |
| Boot screen | PRESS START overlay | removed (with `.boot` CSS and `BOOT_KEY`) |
| Music | procedural chiptune loop | removed (`music.js` deleted); UI blips kept |
| Portfolio | SEATrax, Digitalisasi SIP | **MooTrack (new, first)**, SEATrax, Digitalisasi SIP |
| OG image | retro card | regenerated with new chrome |

---

## 3. Aesthetic system

### 3.1 Tokens — keep the palette, shift the surface
Keep `--bg`, `--bg-deep`, `--panel`, `--panel-hi`, `--ink`, `--ink-dim`, `--title`, `--blue`, `--green`, `--yellow`, `--purple`, `--red` exactly as they are (they already read as a dark IDE theme and are contrast-verified).

Add:
```css
--editor-bg: #12142a;      /* monitor glass / window body */
--editor-bg-hi: #171a33;   /* title bar */
--gutter-ink: #5d6486;     /* line numbers, faint paths */
--caret: #7fe3a0;          /* typing caret / active line accent */
--mono: ui-monospace, 'SFMono-Regular', 'Menlo', 'Consolas', monospace;
```
No new webfont is downloaded — code text uses the system mono stack, keeping the font budget at its current 28 KB.

### 3.2 Window chrome (replaces plain `.panel` for content cards)
New classes in `retro.css`; `.panel` stays as the base (border + hard shadow + bevel) so existing markup keeps working.

- `.window` — a `.panel` plus `overflow: hidden` and zero padding.
- `.window__bar` — 40px flex strip on `--editor-bg-hi`, bottom 3px border, contains:
  - `.window__dots` — three 10×10 squares (red/yellow/green), pixel-styled, `aria-hidden`
  - `.window__title` — `--mono` 12px, `--gutter-ink`, e.g. `mootrack.card.tsx`
  - `.window__badge` — right-aligned `.badge` (the category chip moves here)
- `.window__tabs` — optional strip of `.tab` items for the Featured Portfolio section (`mootrack.tsx`, `seatrax.sol`, `sip.java`), decorative but keyboard-free (`tabindex="-1"`, `aria-hidden`).
- `.window__body` — `padding: clamp(20px, 3vw, 32px)`, keeps `.card__body`, `.list`, `.card__title` working unchanged.
- `.window--gutter .window__body` — adds a left rail with `counter`-based line numbers in `--gutter-ink` (`::before` on each `.list li`), used only on Featured Portfolio cards.

### 3.3 Section heads
`.section__head` keeps `01 ·` + pixel `h2`. Add `.section__path` (mono, `--gutter-ink`, 12px) after the rule: `~/portfolio`, `~/experience`, `~/skills`, `~/education`. Purely decorative → `aria-hidden="true"`.

### 3.4 Experience as a log
Keep `.quest` markup shape, restyle:
- `.level` → `.commit` : mono 11px, `--gutter-ink`, showing `a1b2c3d` style hash + the date. Hash is decorative → `aria-hidden` on the hash span, date stays readable.
- Role title stays pixel font; org stays `--blue`.
- Left border tinted `--editor-bg-hi` to suggest a log rail.

### 3.5 Hero
- Keep the portrait panel (restyle the plate text to `~/me` — a path, not flavor copy).
- `h1` name, `.badge--gold` role, intro paragraph, CTA row: unchanged structurally.
- Hero copy gains one functional sentence about MooTrack (see §5.3).
- `.hero` keeps the left-weighted scrim (`::after`) — the 3D monitor is composed right-of-center so the text never sits on the bright screen.
- Add `.hero__mock` — a CSS editor window (title bar + ~8 syntax-colored lines + caret) that is visible by default and hidden when `workspace.js` mounts the canvas (`.hero.is-3d .hero__mock { display: none }`).

---

## 4. three.js workspace scene (`assets/js/workspace.js`)

Replaces `starfield.js`. Delete `starfield.js`; update the module `src` in `index.html`.

### 4.1 Keep the existing load/failure strategy
Copy these behaviours verbatim from `starfield.js` — they are already tuned and reviewed:
- lazy vendored import: `await import('./vendor/three.module.min.js')` after `window.load` + `requestIdleCallback` (2000 ms timeout, `setTimeout(200)` fallback)
- skip when: `prefers-reduced-motion: reduce`, `innerWidth < 768`, `navigator.connection.saveData`, or WebGL unavailable
- `try/catch` around init and around the import; any failure leaves the CSS mock in place
- `canvas` gets `class="hero__canvas"`, `aria-hidden="true"`, `role="presentation"`, inserted as `hero.firstChild`
- `ResizeObserver` on the hero (150 ms debounce), `IntersectionObserver` (threshold 0.01) + `visibilitychange` to pause/resume, `prefers-reduced-motion` change listener
- delta-time clamped to 0.05 s so speed is frame-rate independent

### 4.2 Renderer
```js
new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.setClearColor(0x000000, 0)
```
`PerspectiveCamera(45, aspect, 0.1, 100)`.

### 4.3 Set composition (units, y=0 = desk top)

| Object | Geometry | Position / notes |
|---|---|---|
| Desk top | `BoxGeometry(11, 0.35, 4.2)` | y `-0.17`, flatShading, `#241f2e` |
| Monitor frame | `BoxGeometry(4.0, 2.4, 0.18)` | `(1.7, 2.35, -0.5)`, rotated `-0.14` rad on X (tilted back) |
| Monitor screen | `PlaneGeometry(3.72, 2.12)` + `CanvasTexture` | `z +0.10` in front of frame, `MeshBasicMaterial` (self-lit, unaffected by lights) |
| Monitor stand | `BoxGeometry(0.5, 0.9, 0.18)` + foot `BoxGeometry(1.4, 0.1, 0.7)` | under the frame |
| Keyboard | `BoxGeometry(2.3, 0.08, 0.75)` | `(1.55, 0.04, 1.35)`, `#1b1e2e` |
| Keycaps | 14 × `BoxGeometry(0.14, 0.07, 0.14)` | two rows on the keyboard, `InstancedMesh` not required; 3 of them animate |
| Mug | `CylinderGeometry(0.18, 0.16, 0.42, 10)` | `(-0.55, 0.21, 1.55)`, flatShading |
| Lamp | arm `CylinderGeometry` ×2 + shade `ConeGeometry(0.34, 0.4, 8)` | `(-2.3, 0, 0.3)`, shade pointing at the desk |
| Chair back | `BoxGeometry(1.3, 1.9, 0.25)` | `(-1.2, 1.05, 2.1)`, barely visible behind the silhouette |
| Head | `SphereGeometry(0.6, 12, 10)` | `(1.25, 1.62, 2.75)`, `#05060f`, flatShading |
| Shoulders | `BoxGeometry(1.9, 0.9, 0.9)` | `(1.25, 0.85, 3.0)`, `#05060f` |
| Dust motes | `THREE.Points`, 180 particles | volume `x[-4,4] y[0,4] z[-2,3]`, size 0.035, additive, opacity 0.5 |

**Lighting**
- `AmbientLight(0x5a6188, 0.35)`
- `PointLight(0xffc978, 22, 14, 2)` at the lamp shade tip — the warm key light
- `PointLight(0x41a6f6, 9, 9, 2)` at `(1.7, 2.1, -0.1)` — the cool screen spill
- Materials: `MeshLambertMaterial` with `flatShading: true` (cheap, and gives the low-poly facets)
- No shadows, no postprocessing, no controls (shadow maps are the main cost sink here and add nothing at this scale)

**Camera & framing**
- `camera.position.set(0.15, 2.75, 6.4)`, `lookAt(0.85, 2.05, 0.1)`
- The monitor lands right-of-center so the left-weighted hero scrim keeps the copy legible.
- Framing is tuned empirically against screenshots (§8.4) — treat the numbers above as a starting point, not gospel.

**Motion (all subtle — the page must not feel animated)**
- camera breathing: `y += sin(t * 0.4) * 0.02`, ±0.03 rad yaw on pointer X
- head: tiny bob `sin(t * 0.9) * 0.012` and `rotation.y` drifting toward the screen
- 3 keycaps dip 0.03 units on independent 180–320 ms timers
- dust motes drift up and wrap
- monitor screen redraw throttled to ~12 fps (see §4.4)

### 4.4 Live code editor on the monitor (the centrepiece)

`assets/js/editor-texture.js` — a small self-contained module exporting `createEditorTexture({ width, height, lines })`.

- Owns an offscreen `<canvas>` (1024 × 584, matching the 3.72:2.12 plane ratio) and a `THREE.CanvasTexture`.
- `texture.colorSpace = THREE.SRGBColorSpace`, `minFilter = LinearFilter` (no mipmaps needed).
- `tick(dt)` advances the typing position and redraws; the scene calls it at most every 80 ms and sets `texture.needsUpdate = true` only on redraw — so texture uploads cost ~12/s, not 60/s.
- `reset()` clears the buffer and restarts.

**Draw routine (2D context, no dependencies)**
1. Fill `#12142a`.
2. Title bar: 34 px `#171a33`, three 9 px squares (`#ff5c5c/#f9c333/#7fe3a0`), filename `mootrack.ts` in 15 px monospace `#8b91b4`.
3. Tab strip: active tab `mootrack.ts` (`#12142a` bg + `--caret` top rule), inactive `reproduction.ts`.
4. Gutter: line numbers 1..N right-aligned in `#5d6486`, 26 px wide.
5. Current-line highlight rect `rgba(127,227,160,0.06)`.
6. Syntax tokens with a tiny regex-free tokenizer (keyword → `#c86bd8`, string → `#7fe3a0`, number → `#f9c333`, function → `#41a6f6`, punctuation → `#a3a9c9`, comment → `#5d6486`).
7. Caret: 2 px `#7fe3a0` block at the typing head, blurred/visible on a 530 ms blink while idle.
8. Status bar: `main*  TypeScript  UTF-8  Ln 18, Col 27`.

**Typing behaviour**
- Snippet is ~16 lines of plausible, domain-relevant TypeScript (a herd-event recorder: reproduction states `FRESH | IB | BRED | DRY`, a `recordMilk` call). Types at ~28 chars/s, waits 2.2 s at the end, then resets and loops. Code text is a visual prop, not a claim about a specific file — keep it generic enough that it never reads as a real file listing.

**Perf**: one 1024×584 canvas redrawn ≤12/s, ~25 meshes, 180 points. Well inside the existing three.js budget (the library itself still loads lazily at idle).

### 4.5 Statics (no WebGL / mobile / reduced motion)
`.hero__mock` in `assets/css/retro.css`: a real DOM editor window — `.window__bar` + 10 `<span>` lines with token classes + a blinking caret. Same colours as the 3D texture so the composition looks intentional either way. Marked `aria-hidden="true"`; it is decoration, not content.

---

## 5. MooTrack entry

### 5.1 Position
First card in **01 · Featured Portfolio**, before SEATrax. Tabs in the window bar read `mootrack.tsx` / `seatrax.sol` / `sip.java`.

### 5.2 Card content (semantic HTML, no claims beyond what the live product shows)
- Badge: `SaaS · Agritech`
- Title: `MooTrack`
- Link: `https://mootrack.live` → `.btn--primary` "Visit Site" (same SVG as the existing cards)
- Body: MooTrack is a dairy-herd management SaaS for Indonesian farmers that I designed and built end to end. Producers record reproduction and health events, log daily milk yield, and get automatic reminders for insemination, pregnancy checks, drying-off, and calving.
- Bullets:
  - React + TypeScript web platform (TanStack Query, CSV reporting, multi-tenant plans)
  - Android app with offline-first storage that syncs when connectivity returns
  - Domain automation for DIM / DCC / DOPEN / XBRED, ARIA/NAB breeding analytics
  - Runs in production today — free Starter tier through Pro (500 head, 10 users)
- Product-at-a-glance strip (`.stat-row`): `500+` cattle tracked · `1,000+` events recorded · `10,000+` L milk logged. Numbers are MooTrack's own published figures; keep them attributed (`Live counters from mootrack.live` as a `<p class="stat-note">`) so they never read as personally audited metrics.
- Screenshots: 2-up figure grid inside the card body (see §5.4).

### 5.3 Hero copy
Append one sentence to the existing `.hero__copy`:
> …at the Ministry of Communications and Digital Affairs, and shipping **MooTrack**, a dairy-farm management platform for Indonesian producers.

Keep the `10+ years` figure and everything else verbatim.

### 5.4 Asset capture with `agent-browser`
Confirm the CLI is present first: `agent-browser --version` (if missing, stop and ask for `npm i -g agent-browser && agent-browser install`).

Capture into a scratch dir, then move finals into the repo:

| Target | Command shape | Viewport | Use |
|---|---|---|---|
| `hero-desktop` | `open https://mootrack.live`, wait for the mesh/hero + fonts, screenshot | 1440 × 900 | wide card image |
| `hero-mobile` | same page, mobile viewport | 390 × 844 | phone-shaped card image |
| `og-refresh` | `open` the local `assets/og-card.html` after it is restyled | 1200 × 630 | regenerate `assets/og-image.png` |

Steps:
1. `agent-browser open https://mootrack.live` → `agent-browser resize 1440 900` (or the equivalent supported flag — read `agent-browser skills get core` before scripting) → allow the reveal animations to settle → `agent-browser screenshot <scratch>/hero-desktop.png`.
2. Repeat at 390 × 844 for the mobile capture.
3. Crop the phone-mock region if the wide shot includes it awkwardly (`sips -c h w` offset cropping).
4. Optimize into `assets/mootrack/`:
   - prefer `cwebp -q 82 -m 6` → `hero-desktop.webp`, `hero-mobile.webp`
   - fallback 1: `sips -s format jpeg -s formatOptions 82`
   - fallback 2: `sips -Z 1200` on the PNG
   - hard ceiling: each file ≤ 180 KB; re-encode lower if over.
5. In the card: `<img loading="lazy" decoding="async" width="1440" height="900" alt="…">` with real alt text ("MooTrack landing page …", "MooTrack dashboard on a phone …"). Never `alt=""` for these — they carry information.
6. Keep raw PNGs out of the repo (scratchpad only).

If a URL turns out to need auth or the capture looks wrong (cookie banner, wrong fold), skip images rather than ship a bad screenshot — the card is designed to read fine as text + link.

---

## 6. File-by-file changes

| File | Change |
|---|---|
| `index.html` | Hero: add `.hero__mock` + `.hero__copy` sentence + plate path. Section heads: add `.section__path`. Wrap Featured Portfolio + Experience cards in `.window` chrome (bar/title/dots/body), add `.window__tabs` for the portfolio section. Insert the MooTrack card first. Experience: `level` → `commit` markup. Skills: unchanged markup, new class only if styling needs it. Swap the module `src` to `workspace.js`. Remove the `Insert coin to continue` footer line (it belonged to the boot-screen gag). |
| `assets/css/retro.css` | Add `--editor-*`, `--gutter-ink`, `--caret`, `--mono` tokens; `.window*`, `.tab`, `.section__path`, `.commit`, `.hero__mock`, `.stat-row`, `.shot-grid`/`.shot`; remove `.boot` block and its `@keyframes blink` usage for boot; keep `blink` for the mock caret; extend the responsive + reduced-motion + forced-colors blocks for the new classes. |
| `assets/js/workspace.js` | **New** — the scene per §4. |
| `assets/js/editor-texture.js` | **New** — the canvas-texture editor per §4.4. |
| `assets/js/ui.js` | Remove `createMusic` import, `music.*` calls and the whole `showBootScreen()` block + `BOOT_KEY`. Keep year, sound preference, `blip()`, hover/click blips, unlock-on-first-gesture, visibility handling for the toggle only. |
| `assets/js/starfield.js` | **Delete.** |
| `assets/js/music.js` | **Delete.** |
| `assets/mootrack/` | **New** — `hero-desktop.webp`, `hero-mobile.webp`. |
| `assets/og-card.html` | Restyle to the new chrome (editor window framing, same 1200×630 box, same vendored fonts) so the social preview matches. |
| `assets/og-image.png` | Regenerate via agent-browser from the updated `og-card.html`. |
| `docs/superpowers/specs/2026-12-04-workspace-portfolio-design.md` | **New** — copy this plan in as the standing design spec. |
| `README.md` | Update the structure tree + the "16-bit console–styled" description; note three.js is now the workspace scene and that `music.js`/boot screen are gone. |

---

## 7. Accessibility, fallbacks, performance

- Canvas stays `aria-hidden` + `pointer-events: none`; the scene conveys nothing that isn't in the DOM.
- `.hero__mock`, `.window__dots`, `.window__tabs`, `.section__path` are `aria-hidden="true"` / `tabindex="-1"` — decoration only, no tab stops added to the page.
- Heading order unchanged: one `h1`, `h2` per section, `h3` per card/role. The MooTrack `h3` slots in as the first of the portfolio `h3`s.
- `prefers-reduced-motion`: no canvas, no mock caret animation, no hovering transforms (existing block already does most of this — extend it to `.window*` and `.mock__caret`).
- No-JS: `.hero__mock` is pure CSS and stays visible; all copy is in the served HTML; the audio toggle degrades to a dead button (`aria-pressed` still present, no listeners) — acceptable, or hide `.sound` behind a `js` class set by a one-line inline script if it bothers you during review.
- Contrast: no new text/background pairs beyond `--gutter-ink` on `--editor-bg` (verify ≥ 4.5:1; darken `--gutter-ink` to `#6b7396` if it fails) and `--mono` code text on `--editor-bg` inside the mock (decorative, but keep it readable anyway).
- Budgets: own JS `workspace.js` + `editor-texture.js` ≈ 9–11 KB uncompressed combined; CSS grows ≈ 3 KB; images ≤ 360 KB total, all `loading="lazy"`; three.js still lazy at idle; no new fonts. LCP must stay ≤ 1.8 s on mobile (the hero mock is CSS-only, so the hero paints without waiting on WebGL).

---

## 8. Verification

1. **Serve locally**: `python3 -m http.server 8080` in the repo root.
2. **Scene**: `agent-browser open http://localhost:8080` at 1440 × 900 — monitor visible right-of-center, code text legible on the monitor, silhouette reads as a person, hero copy never overlapping the bright screen.
3. **Framing iteration**: capture at 1440 × 900, 1280 × 800 and 1024 × 768; tune camera position/lookAt until the composition holds at all three. Also confirm the scene does not run below 768 px (should fall back to `.hero__mock`).
4. **Console**: no errors or warnings in the agent-browser console log; confirm `workspace.js` imports the vendored three and that no request goes to a CDN (network log must contain only same-origin requests + no font CDN).
5. **Fallbacks**: `prefers-reduced-motion` forced (DevTools rendering panel) → no canvas, mock visible, no caret blink. Disable JS → mock visible, full content readable, no layout break. Disable WebGL (`about:flags`/context override) → same as reduced motion.
6. **MooTrack card**: images load at both breakpoints, alt text present, `Visit Site` opens `https://mootrack.live`, no horizontal overflow at 390 px (`document.documentElement.scrollWidth === window.innerWidth`).
7. **Regression sweep**: `grep -rn "music\|boot\|starfield" index.html assets/ README.md` → only intentional hits.
8. **A11y**: axe DevTools zero critical/serious; keyboard pass (skip link first, no new tab stops); heading order `h1 → h2 → h3`.
9. **OG**: re-screenshot `og-card.html` at exactly 1200 × 630 and confirm `og-image.png` is the new art.
10. **Lighthouse** (mobile emulation): performance ≥ 95, accessibility 100, best practices 100, SEO 100 — matching the previous run; if images push performance under, reduce to one screenshot on mobile via `media` or `picture`.
11. **Two reloads**: sound preference persists, no boot overlay anywhere, no duplicated audio.

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| Scene fights the hero copy for legibility | Composition puts the monitor right-of-center, hero scrim already left-weighted; verified by screenshot at three widths before merge. |
| Live canvas texture upload per frame tanks mobile GPU | Redraw throttled to ~12 fps, texture 1024×584, mipmaps off; scene is desktop-only anyway. |
| `agent-browser` capture yields a bad crop or a cookie banner | Raw captures reviewed in scratchpad first; if unusable, the card ships text-only rather than with a poor image. |
| "Behind the shoulder" reads as an unreadable monitor back | Camera sits above head height looking down ~15°, monitor tilted back — screen stays visible; screenshot check at step 2–3 is the gate. |
| Removing boot screen + chiptune loses the site's personality | Pixel typography, badges, hard shadows and blips are retained as the identity layer; the workspace scene is the new personality. |
| MooTrack metrics read as inflated claims | Numbers are attributed inline to mootrack.live as live counters, never presented as audited results. |
| 16-bit palette on editor chrome looks muddy | Reuse the already contrast-verified palette and only add `--editor-bg*`, `--gutter-ink`, `--caret`; verify contrast in step 8. |
