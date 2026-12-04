# Portfolio Revision 2 — Interactive Terminal, New Type, Fixed Layout

**Date:** 2026-12-04
**Repo:** `/Users/jatisampurna/Projects/Side/agungputrap.github.io`
**Supersedes:** `docs/superpowers/specs/2026-12-04-workspace-portfolio-design.md` (visual + interaction layer)
**Baseline commit:** `91f8c81`

---

## 1. Approved decisions

| # | Feedback | Choice |
|---|---|---|
| 1 | More than a hero background animation | **Interactive terminal** as the hero's right-hand panel, plus page-wide scroll motion and a scroll-progress bar. |
| 2 | Remove or change audio | **Remove audio entirely** — no Web Audio, no toggle. |
| 3 | Screenshot layout leaves dead space | Equal-height tiles with `object-fit: cover`; no gaps under the landscape shot. |
| 4 | Fonts can change | **Modern sans + mono** — Inter for UI/copy, JetBrains Mono for code/labels. Press Start 2P and Silkscreen are removed. |
| 5 | Editor code must not depict MooTrack | Generic, unrelated snippet; the 3D monitor is removed entirely so the terminal is the only "screen". |

Scope guard: still a zero-build, single-page GitHub Pages site. No bundler, no runtime CDN, no analytics. Every string the terminal prints is drawn from content already on the page — no invented claims, no decorative flavour text.

---

## 2. Structure after this pass

```
Hero ─┬─ left:  name, role, copy, CTAs
      └─ right: INTERACTIVE TERMINAL  (real DOM, keyboard + mouse)
      behind: three.js desk band, keyboard, mug, seated figure, dust

01 Featured Portfolio   (MooTrack, SEATrax, Digitalisasi SIP)
02 Experience
03 Skills
04 Education
```

The 3D monitor and its canvas-texture editor are **removed**. The terminal is now the screen: it is real selectable text, screen-reader friendly, and keyboard driven. `assets/js/editor-texture.js` is deleted.

---

## 3. The terminal (`assets/js/terminal.js`, new)

### 3.1 Markup contract (`index.html`)

```html
<section class="term" id="term" aria-labelledby="term-title">
  <div class="term__bar">
    <span class="term__dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="term__title" id="term-title">terminal — agung@portfolio</span>
  </div>

  <div class="term__out" id="term-out" role="log" aria-live="polite" aria-atomic="false">
    <!-- static, readable with JS off -->
    <p class="term__line term__line--dim">Type <b>help</b> for commands.</p>
  </div>

  <form class="term__prompt" id="term-form" autocomplete="off">
    <label class="sr-only" for="term-input">Terminal input</label>
    <span class="term__ps1" aria-hidden="true">agung@portfolio:~$</span>
    <input class="term__input" id="term-input" type="text" name="cmd"
           autocomplete="off" autocapitalize="off" autocorrect="off"
           spellcheck="false" enterkeyhint="go" />
  </form>

  <noscript><p class="term__line term__line--dim">The terminal needs JavaScript.
    All content is available below.</p></noscript>
</section>
```

- Clicking anywhere in `.term` focuses the input (delegated listener, ignores clicks on links).
- The prompt is a real `<form>`; Enter submits, so it works with assistive tech and mobile keyboards without keydown hacks.
- Not a focus trap: Tab leaves normally.

### 3.2 Command set

| Command | Behaviour |
|---|---|
| `help` | Lists the commands below, one per line. |
| `whoami` | Name, role, current employer — from the hero. |
| `ls` | `portfolio  experience  skills  education  contact` |
| `cat <topic>` | Prints that section's content as plain lines. `cat portfolio` includes each project and its URL. |
| `projects` | Alias for `cat portfolio`. |
| `stack` | The skills list. |
| `contact` | Email, GitHub, LinkedIn as plain text. |
| `goto <section>` | Scrolls to `#portfolio`, `#experience`, `#skills`, `#education`. **Real side effect** — this is the "real-time feedback" moment. |
| `theme` | Cycles the accent between blue → green → amber → purple, persisted in `localStorage`. Updates `--accent` live. |
| `clear` | Empties the log (keeps the hint line). |
| `date` | `new Date().toLocaleString()`. |
| `<empty>` | Re-prints the prompt, does nothing. |
| unknown | `command not found: <x>` + `try: help`. |

No `sudo`/joke commands, no ASCII banner — functional output only.

### 3.3 Interaction details

- **History**: ArrowUp/ArrowDown walk submitted commands; the draft is preserved when returning to the bottom.
- **Tab completion**: completes command names and `cat`/`goto` targets from a static list; two candidates print both.
- **Ctrl+L** clears; **Escape** blurs the input.
- Output appends as `.term__line` elements and auto-scrolls the log (only if already near the bottom, so reading history isn't yanked).
- The log keeps the last 100 lines; older nodes are dropped to bound DOM growth.
- A live clock in the terminal title bar (`terminal — agung@portfolio · 14:32`) updates once a minute via `setInterval`, cleared on `pagehide`.

### 3.4 Boot sequence

On first load the log types out two lines character-by-character (**~22 chars/s, 120 ms between lines**), then reveals the prompt and focuses nothing (no focus stealing). Under `prefers-reduced-motion: reduce`, both lines print instantly. Skipped entirely if the visitor has scrolled past the terminal.

### 3.5 Accessibility

- `role="log"` + `aria-live="polite"` so screen readers hear output without interrupting.
- Visible `:focus-visible` ring on the input.
- Command output is plain text; `goto` also moves focus to the target heading so keyboard users land correctly.
- Fully operable with keyboard only. The terminal is not required to reach any content.

---

## 4. Brand-identity pass (page-wide style)

### 4.1 Typography

Vendor two variable woff2 files under `assets/fonts/` (both SIL OFL 1.1 — extend `assets/fonts/OFL.txt` with their notices):

```
assets/fonts/inter-var.woff2              # latin, wght 100–900
assets/fonts/jetbrains-mono-var.woff2     # latin, wght 100–800
```

Sources (verified reachable):
- `https://cdn.jsdelivr.net/npm/@fontsource-variable/inter@5.2.8/files/inter-latin-wght-normal.woff2` → 200
- `https://cdn.jsdelivr.net/npm/@fontsource-variable/jetbrains-mono@5/files/jetbrains-mono-latin-wght-normal.woff2` → verify at implementation

If the JetBrains variable build 404s, fall back to the confirmed static pair and declare two `@font-face` rules at 400 and 700:
`@fontsource/jetbrains-mono@5.2.5/files/jetbrains-mono-latin-400-normal.woff2` and `-700-normal.woff2`.
Fail the step loudly if either family can't be vendored — do not silently ship a fallback stack.

Replace tokens:

```css
--font-display: 'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;
--font-body:    'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;
--font-mono:    'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
```

Type scale (replaces the pixel ramp):

| Role | Family | Size / weight / tracking |
|---|---|---|
| Hero name | Inter | `clamp(2.2rem, 5vw, 3.6rem)`, 700, `-0.03em`, line-height 1.05 |
| Section title | Inter | `1.125rem`, 600, `-0.01em` |
| Card title | Inter | `1.5rem`, 600 |
| Role badge | mono | `0.75rem`, 500, uppercase, `0.08em` |
| Body | Inter | `1rem`, 400, line-height 1.7, max 68ch |
| Code / paths / labels | mono | `0.8125rem` |
| Buttons | Inter | `0.875rem`, 600 |

Delete both old `@font-face` blocks and the two font preloads; add preloads for the new pair.

### 4.2 Palette and chrome

Shift from "16-bit console" to "dark IDE". Same semantic tokens, new values (verify AA after the swap):

```css
--bg:          #0e1016;
--bg-deep:     #090a0f;
--surface:     #14171f;
--surface-2:   #1b1f29;
--border:      #262b38;
--ink:         #e5e8f0;
--ink-dim:     #9aa3b8;
--title:       #f2f5ff;
--accent:      #6ea8fe;   /* swapped by `theme` */
--green:       #7ee787;
--amber:       #f0b429;
--red:         #ff6b6b;
```

- Windows keep their title bar + dots (they're the design's through-line) but lose the 3px black border, 5px offset shadow and inner bevel. Replace with `1px solid var(--border)`, `border-radius: 10px`, `box-shadow: 0 1px 0 rgba(255,255,255,.03), 0 12px 32px -12px rgba(0,0,0,.6)`.
- Buttons: `1px` border, `6px` radius, `--accent` fill for primary, ghost (transparent + border) for secondary. Keep the press-down feedback via `transform: translateY(1px)`.
- Monospace is the accent voice: section numbers, paths, badges, card metadata, terminal.
- `--wrap` becomes `min(1120px, 100% - 48px)` to give the terminal room.

### 4.3 Page-wide motion

- **Scroll progress**: 2px `--accent` bar fixed under the topbar, width driven by `scrollY / (scrollHeight - innerHeight)` in a `requestAnimationFrame`-throttled listener.
- **Scroll reveal**: sections and cards start at `opacity: 0; translateY(12px)` and gain `.is-in` from an `IntersectionObserver` (`threshold 0.12`, `rootMargin: -8% 0px`). One shared observer; elements are unobserved after revealing.
- **Card hover**: border brightens to `--accent` at 28% alpha, title underline grows, 160 ms ease.
- **Reduced motion**: reveal, progress transitions, hover transforms and the boot typing all disabled. Content is never hidden without JS — `.reveal` is only applied once JS confirms it will reveal (JS adds the class to `<html>` first).

---

## 5. hero + 3D changes (`assets/js/workspace.js`)

The scene keeps its load strategy verbatim (lazy vendored import at idle, skip on reduced-motion / `<768px` / `saveData` / no WebGL, `IntersectionObserver` + `visibilitychange` pause, one static frame while paused, silent failure to the CSS background).

**Remove:** `monitorGroup`, `monitorFrame`, `bezel`, `monScreen`, `stand`, `foot`, the `editor`/`CanvasTexture` block, `screenLight`, and the `editor-texture.js` import. Delete `assets/js/editor-texture.js`.

**Recompose for a terminal-forward hero** (the terminal DOM panel is opaque and sits in the right column):

| Object | Position / notes |
|---|---|
| Desk surface | Wide band along the bottom: `BoxGeometry(20, 0.4, 8)` at `y -0.2`, `z 1.6` — reads as a foreground surface, never behind the copy |
| Keyboard | `(1.4, 0.05, 2.0)`, 2.7 × 0.08 × 0.85, 10×3 keycaps with 3 animated |
| Mug / notebook | Left of the keyboard, on the desk band |
| Seated figure | Far right, cropped by the frame edge — head + torso only, as today |
| Dust motes | 150 points drifting up |
| Lights | ambient + warm key + cool fill; **drop `screenLight` and `fillLight` re-tuning** if the scene reads flat |
| Camera | `PerspectiveCamera(42)`, `(0.3, 2.3, 8.2)` looking at `(0.9, 1.2, 0.8)` — low enough that the desk fills the lower third |

Keep the `placeFigure()` screen-space anchoring helper; re-tune `FIGURE` for the new camera.

The hero canvas stays `aria-hidden`, `pointer-events: none`, and is skipped below 768px (existing `resize()` teardown already handles that).

### Hero layout

```css
@media (min-width: 960px) {
  .hero { display: grid; grid-template-columns: minmax(0, 1fr) minmax(360px, 460px); gap: 40px; }
}
```

The terminal column is `position: relative; z-index: 2`. The 3D canvas stays `z-index: 0` behind both.

---

## 6. Screenshot fix

Root cause: `hero-desktop.webp` is 1440×900 (1.60) and `dashboard.webp` is 700×1218 (0.575) sitting in a `1.42fr 1fr` grid with `align-items: start`. The row is as tall as the portrait shot, so the landscape column ends early and leaves dead space beneath it.

Fix — equal-height tiles that fill their column:

```css
.shot-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 16px; align-items: stretch; }
.shot { display: flex; flex-direction: column; }
.shot__frame { height: clamp(230px, 26vw, 320px); overflow: hidden; }
.shot img { width: 100%; height: 100%; object-fit: cover; object-position: top center; }
.shot--tall img { object-position: top center; }
```

Both tiles share the same fixed frame height, so the baselines and captions line up and no column is left short. Wrap each `<img>` in `.shot__frame` in `index.html`.

Re-check at 390px: the grid collapses to one column and `.shot__frame` height becomes `auto` with `object-fit: contain` so the phone screenshot isn't cropped on mobile.

---

## 7. Audio removal

- Delete every Web Audio path from `assets/js/ui.js` (context creation, `blip()`, unlock listeners, `SOUND_KEY`, the toggle handler).
- Remove the `#sound-toggle` button and the `.topbar__path`-adjacent control from `index.html`; the topbar keeps the `AP` brand and the path label.
- Drop `.sound` rules and the `aria-pressed` styling from the stylesheet.
- `ui.js` is replaced by `assets/js/site.js` (year, scroll progress, scroll reveal). Removing the old file rather than leaving it half-used.

---

## 8. File-by-file

| File | Change |
|---|---|
| `index.html` | Hero becomes text + terminal grid; terminal markup; remove `#sound-toggle`, `.hero__mock` and its code block; wrap screenshots in `.shot__frame`; add `theme-color`/preload updates; swap module `src`s; export the snippet's replacement out of the page (the only code shown now lives in the terminal's `cat` output, which is prose, not a code listing) |
| `assets/css/retro.css` → `assets/css/site.css` | Full retheme: new tokens, Inter/JetBrains `@font-face`, type scale, flat chrome, terminal styles, `.reveal`, progress bar, fixed `.shot-grid`; delete all pixel-font, boot-adjacent and `.sound` rules |
| `assets/js/terminal.js` | **New** — command engine, history, completion, renderer, boot typing |
| `assets/js/site.js` | **New** (from `ui.js`) — year, scroll progress, scroll reveal |
| `assets/js/workspace.js` | Remove monitor + editor texture; recompose desk band, keyboard, figure; re-tune camera |
| `assets/js/editor-texture.js` | **Delete** |
| `assets/js/ui.js` | **Delete** (superseded by `site.js`) |
| `assets/fonts/inter-var.woff2`, `jetbrains-mono-var.woff2` | **New**, vendored; extend `OFL.txt` |
| `assets/fonts/press-start-2p.woff2`, `silkscreen-*.woff2` | **Delete** once nothing references them |
| `assets/og-card.html`, `assets/og-image.png` | Restyle in Inter + mono and re-shoot at 1200×630 |
| `docs/superpowers/specs/2026-12-04-portfolio-v2-design.md` | **New** spec (copy of this plan) |
| `README.md` | Update structure tree and notes (terminal, fonts, no audio) |

---

## 9. Verification

1. `python3 -m http.server 8080` in the repo root.
2. **Terminal — desktop 1440×900**: click it, type `help` → command list; `whoami`; `ls`; `cat portfolio` → all three projects; `goto experience` → page scrolls and the heading receives focus; `theme` → accent changes and survives a reload; `clear`; a nonsense command → `command not found`.
3. **Keyboard**: Tab reaches the input; ArrowUp recalls the previous command; Tab completes `goto sk` → `goto skills`; Ctrl+L clears; Escape blurs. No focus trap.
4. **Fallbacks**: reduced motion → no boot typing, no reveals, no progress-bar easing, 3D disabled. JS off → terminal shows its static hint, all page content readable, nothing hidden by `.reveal`.
5. **Screenshots**: both tiles are exactly the same height at 1440, 1280 and 1024; no gap under the landscape image; single column and no crop at 390.
6. **Type**: verify no `Press Start 2P` / `Silkscreen` requests in the network log; confirm the two new woff2 requests are same-origin; check the rendered hero name and body in the browser (not just the CSS).
7. **Contrast**: recompute every text/background pair against the new palette (body ≥ 4.5:1, large text ≥ 3:1) — especially `--ink-dim` on `--surface`, `--accent` on `--surface`, and terminal output on `--bg-deep`.
8. **Console/network**: no errors, no 404s, no CDN requests.
9. **axe DevTools**: zero critical/serious; heading order `h1 → h2 → h3`; `role="log"` present.
10. **Lighthouse mobile**: performance ≥ 95 (fonts add ~60–90 KB; watch LCP), accessibility 100, best practices 100, SEO 100.
11. **OG**: re-render `og-card.html` at 1200×630 and overwrite `assets/og-image.png`.

---

## 10. Risks

| Risk | Mitigation |
|---|---|
| Terminal becomes a gimmick that hurts the recruiter read | It sits beside the copy, not over it; all content stays in normal HTML below; `help` is the first printed hint. |
| Variable font download unavailable at implementation time | Verified fallback pair for JetBrains Mono (static 400/700); stop and report rather than shipping a substitute sans. |
| Removing the 3D monitor loses the scene's focal point | Desk band, keyboard and figure are recomposed as a foreground composition; screenshot check at step 2 gates it. |
| Fixed-height screenshot frames crop important UI | `object-position: top center` keeps the headline and the dashboard header; mobile uses `contain`. |
| `goto` scrolling fights `scroll-behavior: smooth` under reduced motion | The handler reads the same media query and uses `behavior: 'auto'` when reduced motion is set. |
| New palette drops contrast below AA | Step 7 recomputes all pairs before the pass is called done. |
| Terminal DOM grows unbounded | 100-line cap with oldest-node removal. |

---

## 11. Out of scope

No arcade game, no page-wide parallax scroll on the 3D camera, no build tooling, no CMS, no contact form, no i18n, no light theme.
