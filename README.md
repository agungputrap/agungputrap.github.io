# agungputrap.github.io

Personal portfolio for Agung Putra Pasaribu. A single dark page with a small interactive
terminal in the hero, a decorative three.js desk scene behind it, and the portfolio,
experience, skills and education sections below.

- No build step. Push to `master` and GitHub Pages serves it as-is.
- Every runtime asset is vendored under `assets/` — three.js (r187), the two variable
  fonts, and the tech icons. No CDN calls at runtime.
- All content is semantic HTML and stays readable with CSS, JS, or WebGL disabled.
- Design spec: `docs/superpowers/specs/2026-12-04-portfolio-v2-design.md`.

## The terminal

`assets/js/terminal.js` powers the hero terminal. It answers `help`, `whoami`, `ls`,
`cat <topic>`, `projects`, `stack`, `contact`, `goto <section>`, `theme`, `date` and
`clear`. Arrow keys walk history, Tab completes commands, Ctrl/Cmd+L clears, Escape
blurs. `theme` cycles the accent colour and remembers it. It is keyboard-first, not
required to reach any content, and announces output through `role="log"`.

## Structure

```
index.html                   page content and metadata
assets/css/site.css          tokens, terminal, window chrome, components
assets/js/terminal.js        hero terminal (commands, history, completion)
assets/js/site.js            scroll progress and reveal
assets/js/workspace.js       three.js hero scene (lazy, optional)
assets/js/vendor/            three.module.min.js + three.core.js
assets/fonts/                Inter + JetBrains Mono (variable woff2) and licences
assets/icons/                tech stack SVGs
assets/mootrack/             MooTrack screenshots used in the portfolio card
assets/og-card.html          source for the social preview image
```

## Notes

- Typography: Inter for copy, JetBrains Mono for paths, labels, badges and the terminal.
  Both ship as variable woff2 files, preloaded, with no CDN.
- The 3D scene is skipped below 768px, when the visitor prefers reduced motion, when
  `saveData` is set, or when WebGL is unavailable. The page is designed to read without it.
- No audio. The site is silent by construction.
