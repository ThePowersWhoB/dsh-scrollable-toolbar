# Progress Log: dsh-scrollable-toolbar

## Status: Complete & Verified (v1.2) ✅

### Completed Milestones
- [x] Initialized project repository at `C:\Users\nomvu\OneDrive\Desktop\RooWorkflows\dsh-plugins\dsh-scrollable-toolbar`
- [x] Researched DSH conversation input source code and identified exact DOM hierarchy and root cause of mobile stacking
- [x] Identified popup clipping failure modes (local relative anchors extending off-screen when scrolled)
- [x] Authored comprehensive Master PRD (`100_master_prd.md` v1.2) with feature requirements, user stories, and 100+ feature breakdown
- [x] Created interactive Archify architecture visualizer (`.archify/architecture-dsh-scrollable-toolbar.html`) with live interactive mobile preview demonstrating drag-scroll, hero workspace row, and centered popups
- [x] Established `task_plan.md` and `findings.md`
- [x] Created `package.json`, `tsconfig.json`, `tsdown.config.ts`, `cordis.patch.yml`, and `.npmrc`
- [x] Implemented host entry point (`src/index.ts`)
- [x] Implemented client entry point (`src/client/index.ts`) with:
  - Universal CSS injection for single-row non-stacking scrolling across desktop and mobile
  - Hero workspace row control (`[class*="_heroWorkspaceRow"]`, `[class*="_workspaceRow"]`, `div.dsh-hero-workspace-row-active`) guaranteeing side-by-side single-row layout without stacking or textual collision/overlapping
  - Pointer drag-to-scroll engine with tap/drag disambiguation
  - Desktop mouse-wheel horizontal panning (`element.scrollLeft += e.deltaY`)
  - Popup Window Auto-Centering Engine (`centerPopup`, `isToolbarPopup`, `handleTriggerInteraction`, `recomputeActivePopups`)
  - MutationObserver tracking dynamic popups and auto-centering them above the composer
  - Zero-Motion Guarantee: opening popups never moves the toolbar icons, page, or window
  - Top-Cutout Prevention: dynamic vertical height clamping (top clearance ≥ 24px) ensuring headers, search inputs, and close buttons are never cut off on top
- [x] Created automated test suite in `test/`:
  - `test-package-structure.mjs`
  - `test-css-injection.mjs` (verifies universal nowrap, hero row rules, chip anti-collision)
  - `test-drag-engine.mjs` (verifies stationary tap, drag threshold, and desktop mouse-wheel panning)
  - `test-popup-manager.mjs` (verifies detection, centering, top-cutout prevention, zero-motion guarantee, hero menus, desktop overflow escaping)
  - `test-client-bundle.mjs`
- [x] Executed `pnpm install` and `pnpm build` — generated valid `lib/index.js`, `lib/index.d.ts`, and `lib/client.js`
- [x] Ran `pnpm test` with 5/5 test suites passing (100% pass rate)
- [x] Authored comprehensive `README.md`, updated `100_master_prd.md` (v1.2), updated `findings.md`, and updated interactive Archify architecture visualizer `.archify/architecture-dsh-scrollable-toolbar.html`

### Phase 8: Mobile Dropdown Horizontal Row Alignment & Symmetrical Spacing (Complete ✅)
- [x] Discovered false-positive popup classification in `isToolbarPopup` capturing `cubgiG_menuAnchor` and applying `position: fixed; left: 50%; transform: translateX(-50%)`, which pulled the preset selector out of the hero row and pinned it to the screen center.
- [x] Excluded `_menuAnchor` / `Anchor` / buttons / chips from `isToolbarPopup` and filtered `checkAndCenterPopups` with `:not([class*="_menuAnchor"]):not([class*="menuAnchor"])`.
- [x] Applied symmetrical `padding: 0 20px !important;` on `heroWorkspaceRow` and matching `padding: 0 8px !important;` on both dropdown buttons (`[class*="_workspace"]` and `[class*="_seat"]`).
- [x] Pinned workspace dropdown to left (`margin: 0 !important; margin-right: auto !important;`) and preset dropdown to right (`margin-left: auto !important; margin-right: 0 !important;`).
- [x] Applied `display: contents !important;` to `[data-slot="conversation.hero.agentPreset"]` so layout behaves as direct flex siblings.
- [x] Maintained MattSkillsDeck untouched in the center below the hero row.
- [x] Recompiled plugin bundle (`lib/client.js`) and verified all 5 test suites pass with 100% success rate.
