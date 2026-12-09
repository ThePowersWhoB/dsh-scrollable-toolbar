# dsh-scrollable-toolbar 📱💻

> **DeepSeek Harness (DSH) Plugin (v1.2):** Transforms chat composer toolbar buttons and hero workspace selectors into a single-row, horizontally scrollable strip across **both desktop and mobile viewports**, preventing icon stacking. Additionally provides a **Popup Auto-Centering Engine** that centers all icon popups (workspace picker, mode selector, model picker, agent roster, command picker, prompts) above the composer, preventing clipped or partial dialog rendering with a strict **Zero-Motion Guarantee** and **Guaranteed Top Clearance**.

---

## 🌟 The Problems Solved

In default DeepSeek Harness setups:
1. **Vertical Multi-Row Stacking on Mobile & Desktop:** On mobile screens (< 768px) and desktop split-screens or environments with many installed plugins/tools, toolbar buttons wrap into 2 to 3 rows, consuming vertical real estate and obscuring the typed prompt.
2. **Hero Workspace Row Stacking & Collision in New Sessions:** In new sessions, the two controls above the chat box (`📁 Workspace selector ⌵` and `🔄 Mode selector ⌵`, e.g. "Law School" / "Standard mode") wrap vertically into separate lines on mobile or collide and textually overlap each other awkwardly.
3. **Partial Popup Rendering & Edge Clipping:** When buttons in the toolbar open popups (e.g. the `@` Custom Agent picker `.arp-panel`, model selector, prompt drawers), local absolute anchors (`left: 0`) cause the popup to extend off-screen when scrolled towards the right, cutting off buttons and options.

---

## 🚀 The Solution (v1.2)

`dsh-scrollable-toolbar` provides a complete universal layout and interaction upgrade:

1. **Universal Single-Row Toolbar (Desktop + Mobile):** All toolbar buttons line up on the exact same row with zero vertical wrapping or stacking.
2. **Hero Workspace Row Control (New Sessions):** The two controls above the chat box (`📁 Workspace` and `🔄 Mode`) remain strictly side-by-side on a single non-stacking row on mobile viewports, with `position: static !important; max-width: max-content !important; flex: 0 0 auto !important;` completely eliminating textual collisions and overlapping.
3. **Each Button in its Own Column:** Buttons never shrink, distort, or squash (`flex: 0 0 auto !important`).
4. **Bi-Directional Drag, Swipe & Mouse Wheel Scrolling:**
   - **Mobile Touch:** Smooth native touch inertia (`-webkit-overflow-scrolling: touch; touch-action: pan-x pinch-zoom;`).
   - **Desktop Mouse Wheel Panning:** Converts vertical mouse wheel `deltaY` into smooth horizontal scrolling across icons (`element.scrollLeft += e.deltaY`).
   - **Pointer Drag-to-Scroll:** Mouse drag-to-scroll with intelligent 4px threshold so stationary clicks/taps always trigger buttons without scrolling.
5. **Popup Window Auto-Centering Engine:**
   - Automatically intercepts and centers any popup, dropdown, or panel triggered by toolbar or hero icons (`left: 50%; transform: translateX(-50%)`).
   - Elevates popups with `position: fixed` to escape overflow container clipping on mobile and desktop.
   - Constrains widths gracefully to the mobile viewport (`width: min(390px, calc(100vw - 24px))`).
   - Places the popup immediately above the composer card with balanced padding.
6. **Zero-Motion Guarantee:**
   - Opening popups **does NOT move the rest of the page/window around, nor does it move the toolbar icons**.
   - No `scrollIntoView` calls occur on icon click or focus. Only the popup appears cleanly at the center.
7. **Top-Cutout Prevention (Guaranteed Top Clearance):**
   - Dynamically clamps popup height based on available space above the composer (`maxAllowedHeight = composerTop - 34px`).
   - Strictly enforces at least 24px clearance from the top of the viewport, guaranteeing search bars, headers, and close buttons are never cut off at the top.
8. **Clean Hidden Scrollbars:** Scrollbars are completely hidden across WebKit, Gecko, and Blink (`scrollbar-width: none`).

---

## 📦 Architecture & Key Artifacts

- **PRD:** [`100_master_prd.md`](./100_master_prd.md) — Master PRD v1.2 covering user stories, technical architecture, and 100+ feature catalogue.
- **Architecture & Live Simulation:** [`.archify/architecture-dsh-scrollable-toolbar.html`](./.archify/architecture-dsh-scrollable-toolbar.html) — Interactive visualizer demonstrating DOM hierarchy, sequence flow, and an interactive draggable mobile phone preview with centered popups for toolbar tools, workspace, and execution mode.
- **Task Plan:** [`task_plan.md`](./task_plan.md) — Phased task breakdown and completion gates.
- **Findings:** [`findings.md`](./findings.md) — Technical findings on DOM topology, popup clipping, and hero workspace row selectors.

---

## 🛠️ Installation & Usage

### 1. Build the Plugin
```sh
cd C:\Users\nomvu\OneDrive\Desktop\RooWorkflows\dsh-plugins\dsh-scrollable-toolbar
pnpm install
pnpm build
```

### 2. Add to DSH
```sh
dsh plugin add C:\Users\nomvu\OneDrive\Desktop\RooWorkflows\dsh-plugins\dsh-scrollable-toolbar
```
Or register it in your profile's `cordis.yml`:
```yaml
- insert:
    - id: dsh-scrollable-toolbar
      name: dsh-scrollable-toolbar
```

---

## 🧪 Verification & Automated Tests

Run the complete test suite:
```sh
pnpm test
```

Test coverage includes:
- **`test-package-structure.mjs`**: Validates manifest, exports, cordis patch, and TypeScript configs.
- **`test-css-injection.mjs`**: Validates universal nowrap layout, hero workspace row rules, anti-collision chip styles, and selector coverage.
- **`test-drag-engine.mjs`**: Asserts stationary tap vs drag threshold disambiguation, scroll delta mechanics, and desktop mouse wheel panning.
- **`test-popup-manager.mjs`**: Asserts popup identification, trigger tracking, centering math, viewport bounds, and hero dropdown menus.
- **`test-client-bundle.mjs`**: Verifies dynamic loading and registration inside the DSH web client `window.__ModuleLoader__`.

---

## 📄 License

MIT © 2026 Antigravity
