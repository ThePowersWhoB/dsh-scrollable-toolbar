# Task Plan: dsh-scrollable-toolbar Plugin Development

## Goal
Build a robust DeepSeek Harness (DSH) client plugin that converts chat input toolbar icons into a horizontally scrollable, single-row, drag-scrollable strip on mobile viewports (< 768px), preventing vertical stacking, AND manages chat icon popup windows (e.g. model selector, agent roster, command picker, prompts) to ensure they are automatically centered in the viewport above the composer.

---

## Phases & Gates

### Phase 1: Specifications & Architecture Design [DONE]
- [x] Gather requirements and examine uploaded images (`media_1792969207337_948d2db5.png`, `media_1792969219416_7957eac4.png`, `media_1793043270478_8bfc4eca.png`, `media_1793043384566_366febc6.png`)
- [x] Analyze DSH source code (`InputBar.js`, `InputBar.module.css`, slot maps, class naming, popup positioning)
- [x] Produce comprehensive PRD (`100_master_prd.md` v1.1)
- [x] Produce interactive Archify architecture visualizer (`.archify/architecture-dsh-scrollable-toolbar.html`)

### Phase 2: Core Plugin Implementation [DONE]
- [x] Configure `package.json`, `tsconfig.json`, `tsdown.config.ts`, `cordis.patch.yml`, `.npmrc`
- [x] Implement Host entry point (`src/index.ts`) conforming to Cordis plugin conventions
- [x] Implement Client entry point (`src/client/index.ts`):
  - [x] Mobile CSS injection with dynamic viewport rules & gradient fade indicators
  - [x] DOM MutationObserver to reliably target and enhance `.uV2eYG_row` / `[class*="_row"]`
  - [x] Pointer drag-to-scroll engine with velocity, momentum, and click-suppression on drag
  - [x] Touch scroll support with momentum
  - [x] Sticky primary action / send button ergonomics
  - [x] Keyboard / accessibility navigation preservation (scroll active element into view on focus)

### Phase 3: Comprehensive Testing Suite [DONE]
- [x] `test/test-css-injection.mjs`: Verify style tag injection, syntax, responsive media queries
- [x] `test/test-drag-engine.mjs`: Verify pointerdown/move/up event mechanics, drag thresholds, delta calculation
- [x] `test/test-package-structure.mjs`: Verify manifest, exports, dsh bundle configuration
- [x] `test/test-client-bundle.mjs`: Verify client bundle execution and window.__ModuleLoader__ registration

### Phase 4: Build Verification & Documentation [DONE]
- [x] Compile with `pnpm build` / `tsdown` (0 errors, clean output in `lib/index.js`, `lib/index.d.ts`, `lib/client.js`)
- [x] Verify clean bundle output and ModuleLoader compatibility
- [x] Write detailed `README.md` with installation, architecture, and configuration instructions

### Phase 5: Popup Management & Auto-Centering Engine [DONE]
- [x] Analyze popup clipping root cause across toolbar buttons (`.arp-panel`, `[role="menu"]`, `MenuSurface`)
- [x] Update `findings.md` with popup positioning and centering findings
- [x] Update Master PRD (`100_master_prd.md` v1.1) to include Popup Auto-Center specifications and features
- [x] Update Archify diagram (`.archify/architecture-dsh-scrollable-toolbar.html`) with popup centering visualizer and interactive popup simulation
- [x] Implement initial Popup Manager in `src/client/index.ts`
- [x] Author initial `test/test-popup-manager.mjs` test suite
- [x] Run `pnpm build` and `pnpm test` (5/5 suites passing 100%)

### Phase 6: Zero-Motion Guarantee & Top-Cutout Prevention [DONE]
- [x] Analyze unintended page/window and icon motion causes (`scrollIntoView` calls on trigger click and focusin)
- [x] Remove all `scrollIntoView` calls on trigger interaction and focus to enforce strict Zero-Motion Guarantee
- [x] Formulate and implement dynamic vertical space clamping (`maxAllowedHeight = Math.floor(composerTop - composerGap - topSafetyMargin)`) with `topSafetyMargin = 24px` to guarantee popups are never cut out on top
- [x] Update CSS fallback rules for guaranteed top clearance (`calc(100vh - var(--dsh-composer-height, 68px) - 36px)`)
- [x] Update `test/test-popup-manager.mjs` with assertions for Zero-Motion Guarantee and top-cutout clearance
- [x] Update Master PRD (`100_master_prd.md`) with Section 4.2 mechanics, F-034/F-042/F-044, and updated Acceptance Criteria
- [x] Update Archify interactive visualizer (`.archify/architecture-dsh-scrollable-toolbar.html`) simulation and layer descriptions
- [x] Recompile with `pnpm build` and verify all 5 test suites pass with 100% success rate
- [x] Update `README.md`, `findings.md`, and `progress.md`

### Phase 7: Desktop Toolbar Expansion & Hero Workspace Row Control [DONE]
- [x] Update CSS in `src/client/index.ts`:
  - [x] Lift toolbar nowrap, single-row, horizontal overflow-x, hidden scrollbars, and column isolation to universal viewports (Desktop + Mobile) so desktop icons never wrap or stack into multiple lines.
  - [x] Implement Hero Workspace Row styling (`[class*="_heroWorkspaceRow"]`, `[class*="_workspaceRow"]`, `div.dsh-hero-workspace-row-active`) ensuring the two icons above the chat box (`📁 Workspace selector` and `🔄 Mode selector`) in new sessions stay on a single row, side-by-side, with zero vertical stacking and zero textual collision/overlapping.
  - [x] Ensure popups escape overflow boundaries on desktop when opened from scrollable toolbar containers (`position: fixed !important; z-index: 1200 !important`).
- [x] Update JavaScript in `src/client/index.ts`:
  - [x] Add desktop mouse wheel horizontal scrolling support to `attachDragScroll` (`e.deltaY !== 0 && e.deltaX === 0` maps directly to `element.scrollLeft += e.deltaY`).
  - [x] Extend DOM observer (`checkAndAttachToolbar`) to observe and attach drag-scroll to both chat input toolbar and hero workspace row.
  - [x] Register trigger interactions from hero workspace row buttons so their popups auto-center on mobile with Zero-Motion Guarantee.
- [x] Update test suites (`test-css-injection.mjs`, `test-drag-engine.mjs`, `test-popup-manager.mjs`) to assert Desktop toolbar rules, mouse wheel panning, and Hero Workspace Row controls.
- [x] Update Master PRD (`100_master_prd.md`) to v1.2 with Desktop Expansion & Hero Workspace Row specifications (F-051 to F-060).
- [x] Update Archify interactive visualizer (`.archify/architecture-dsh-scrollable-toolbar.html`) with Hero Workspace Row simulator, interactive workspace/mode popups, and desktop non-stacking view.
- [x] Rebuild plugin (`pnpm build`) and execute tests (`pnpm test`) to 100% pass rate.
- [x] Update `README.md`, `findings.md`, and `progress.md`.

### Phase 8: Mobile Dropdown Horizontal Row Alignment & Symmetrical Spacing [DONE]
- [x] Analyze stock DSH DOM hierarchy in `dsh-client-ui-conversation` and `dsh-client-ui-agent-preset`:
  - Both `WorkspaceChip` and `AgentPresetSeat` (`[data-slot="conversation.hero.agentPreset"]`) are direct children of `wSkVaW_heroWorkspaceRow`.
  - Workspace dropdown button uses `padding: 0 8px;`.
  - Row container uses `padding: 0 16px 0 20px;`.
- [x] Fix row layout to guarantee single-row alignment on mobile (<= 768px):
  - Container (`[class*="_heroWorkspaceRow"]`): `display: flex !important; flex-direction: row !important; flex-wrap: nowrap !important; justify-content: space-between !important; align-items: center !important; width: 100% !important; padding: 0 20px !important;` (symmetrical 20px side clearance).
  - Workspace button (`[class*="_workspace"]`): `padding: 0 8px !important; margin: 0 !important; margin-right: auto !important;` (sticks to left edge).
  - Preset container & button (`[class*="_menuAnchor"]`, `[class*="_seat"]`): button `padding: 0 8px !important;` (matches workspace dropdown button padding); container `margin-left: auto !important; margin-right: 0 !important;` (sticks to right edge).
  - Slot outlet (`[data-slot="conversation.hero.agentPreset"]`): ensure it does not break flex layout (`display: contents !important;` with fallback `margin-left: auto !important;`).
- [x] Update test assertions in `test/test-css-injection.mjs`.
- [x] Build plugin (`pnpm build`) and run full test suite (`pnpm test`) (5/5 suites passing 100%).
- [x] Update `findings.md` and `progress.md`.
