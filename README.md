# dsh-scrollable-toolbar — DSH Plugin v1.2

**dsh-scrollable-toolbar** is a DeepSeek Harness plugin that transforms the chat composer toolbar and hero workspace selectors into a single-row, horizontally scrollable strip across desktop and mobile viewports.

## The Problem

Default DeepSeek Harness layouts break under real-world use:

1. **Vertical multi-row stacking** — Toolbar buttons wrap into 2–3 rows on mobile and split-screen desktop, consuming vertical space and obscuring the typed prompt.
2. **Hero row collision** — The Workspace selector and Mode selector wrap vertically or overlap textually on mobile.
3. **Popup clipping** — Popups anchored with `left: 0` extend off-screen when scrolled right, cutting off buttons and options.

## The Solution (v1.2)

A complete layout and interaction upgrade:

| Feature | What it does |
|---------|-------------|
| **Universal Single-Row Toolbar** | All buttons on one row, zero wrapping (desktop + mobile) |
| **Hero Row Control** | Workspace + Mode stay side-by-side, no collision |
| **Per-Button Columns** | Buttons never shrink or distort (`flex: 0 0 auto`) |
| **Bi-Directional Scrolling** | Touch inertia, mouse wheel panning, pointer drag-to-scroll |
| **Popup Auto-Centering** | Popups center above composer, escape overflow clipping |
| **Zero-Motion Guarantee** | Opening popups doesn't move the page or toolbar |
| **Top-Cutout Prevention** | Popups clamp height with 24px+ top clearance |

## Getting Started

### Install

```bash
# From the project root
pnpm install
pnpm build
```

Then add the package to your DSH web profile and hard-refresh the browser so the built `lib/client.js` is served.

## License

MIT License — Copyright (c) 2026 Bonga Ngubo. See `LICENSE` for details.
