# agungputrap.github.io

Personal portfolio for Agung Putra Pasaribu — a dark "developer workspace" single page. The hero runs a decorative three.js scene of a low-poly desk with a live, typing code editor on the monitor and a silhouetted figure in the foreground.

- No build step. Push to `master` and GitHub Pages serves it as-is.
- Every runtime asset is vendored under `assets/`: three.js (r187), the two OFL fonts, and the tech icons. No CDN calls at runtime.
- All content is semantic HTML and remains fully readable with CSS, JS, or WebGL disabled. The hero falls back to a CSS-only editor window.
- Design spec: `docs/superpowers/specs/2026-12-04-workspace-portfolio-design.md`.

## Structure

```
index.html                   page content and metadata
assets/css/retro.css         design tokens, window chrome, components
assets/js/ui.js              audio toggle and UI blips
assets/js/workspace.js       three.js hero scene (lazy, optional)
assets/js/editor-texture.js  canvas-texture code editor for the monitor
assets/js/vendor/            three.module.min.js + three.core.js
assets/fonts/                Press Start 2P, Silkscreen, OFL license
assets/icons/                tech stack SVGs
assets/mootrack/             MooTrack screenshots used in the portfolio card
assets/og-card.html          source for the social preview image
```

## Notes

- Typography: Press Start 2P for headings, badges, and buttons; Silkscreen for body copy; the system monospace stack for code, file labels, and section paths. No additional webfonts are downloaded.
- The 3D scene is skipped below 768px, when the visitor prefers reduced motion, when `saveData` is set, or when WebGL is unavailable. In each case the CSS editor window in the hero takes over.
- There is no background music and no boot overlay.
