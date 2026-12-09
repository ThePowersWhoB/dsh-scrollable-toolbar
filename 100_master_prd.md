# 100 Master PRD: DeepSeek Harness Universal Scrollable Toolbar, Popup Manager & Hero Row Controller (`dsh-scrollable-toolbar`)

> **Document ID:** PRD-DSH-SCROLLABLE-TOOLBAR-v1.2  
> **Package:** `dsh-scrollable-toolbar`  
> **Runtime Target:** DeepSeek Harness (DSH) Web / Mobile Browser / Electron (Cordis 4.0.2 / Node 22+)  
> **Status:** Production-Ready Blueprint  
> **Author:** Antigravity AI Architecture Team  
> **Created:** 2026-10-26 (Updated v1.2)  

---

## 1. Executive Summary & Vision

The `dsh-scrollable-toolbar` plugin provides an end-to-end toolbar and session header interaction system for the DeepSeek Harness (DSH) chat interface across both mobile and desktop viewports.

It accomplishes three fundamental missions:
1. **Universal Single-Row Toolbar (Desktop & Mobile):** Eradicates vertical multi-row icon stacking across all viewports. When multiple plugins and tools are installed, all chat input buttons remain on a clean, single horizontal strip with pointer drag-to-scroll, desktop mouse wheel horizontal panning, touch momentum, and hidden scrollbars.
2. **Hero Workspace Row Control (New Sessions):** Governs the two controls above the chat box (`📁 Workspace selector` and `🔄 Mode selector`) in new sessions. On mobile viewports, prevents them from stacking vertically or textually colliding/overlapping, guaranteeing a clean side-by-side, single-row layout with drag-scroll capabilities.
3. **Popup Window Auto-Centering Engine:** Manages all popup panels, dropdown menus, and dialogs spawned by toolbar icons and hero controls (such as `@` agent rosters, model pickers, command lists, workspace selectors, mode presets). On mobile, popups are automatically centered above the composer with Zero-Motion Guarantee and Top-Cutout Prevention (guaranteed top clearance ≥ 24px).

### Core Value Proposition
- **Universal Non-Stacking Layout:** Eliminates toolbar button stacking on both desktop and mobile viewports.
- **Hero Workspace Row Non-Stacking:** Keeps `📁 Workspace` and `🔄 Mode` side-by-side on a single row in new sessions, eliminating awkward vertical stacking and textual overlap.
- **Desktop Mouse Wheel Panning:** Automatically converts vertical mouse wheel scrolling into horizontal toolbar panning on desktop displays.
- **Bi-Directional Drag & Touch Scrolling:** Supports native touch flicking (`-webkit-overflow-scrolling: touch`) and desktop mouse drag panning with grab/grabbing feedback.
- **Zero-Motion Guarantee:** Opening any popup never moves the rest of the page, the window, or the toolbar icons.
- **Top-Cutout Prevention:** Mathematically clamps popup height against composer position so search bars, headers, and close buttons are never cut off at the top.
- **Universal Popup Elevation:** Ensures popups (like `.arp-panel`) escape `overflow-y: hidden` boundaries across all viewports.
- **Hash-Agnostic Resilient Selectors:** Bypasses CSS-module hash churn using scoped attribute wildcard matching (`[class*="_row"]`, `[class*="_heroWorkspaceRow"]`, `[class*="_workspaceRow"]`).

---

## 2. Problem Statement & System Objectives

### Identified Architectural Pain Points
1. **Vertical Multi-Row Stacking on Mobile:** In `@deepseek-ai/dsh-client-ui-conversation`, the class `InputBar_module_css_default.row` (e.g. `uV2eYG_row`) is declared with `flex-wrap: wrap; justify-content: space-between;`. On narrow screens, the trailing control group (`standardControls`, `activity`, `primary`) wraps underneath the leading tool group, pushing the composer boundary upwards and eating 50% of the mobile viewport.
2. **Partial Popup Rendering and Off-Screen Clipping:** Plugins such as `dsh-custom-agents` position popups with `position: absolute; left: 0; bottom: calc(100% + 8px); width: 360px;`. When the trigger button is scrolled towards the right of the mobile screen (e.g., at `x = 220px` on a 375px display), `left: 0` causes the popup to extend from 220px to 580px, clipping over 200px off-screen. Users see only a narrow slice of the dialog.
3. **Overflow Clipping of Subtree Popups:** When a toolbar has `overflow-x: auto; overflow-y: hidden;`, non-fixed absolute popup children are clipped by the vertical overflow boundary or cause unwanted horizontal scroll expansion.
4. **Lack of Mouse Drag-to-Scroll on Desktop Resizing:** Desktop users working in narrow tiled windows (split screens) have no native mouse horizontal wheel gesture, leaving overflowing buttons unreachable without clumsy scrollbars.

### SMART Objectives
- **OBJ-1 (Layout Integrity):** Restrict toolbar height to exactly 1 row (max 40px) across all viewports down to 320px width.
- **OBJ-2 (Popup Centering):** Ensure 100% of popups triggered from toolbar icons render with horizontal centering (`left: 50%; transform: translateX(-50%)`) and full visibility within viewport bounds (`width: min(400px, calc(100vw - 32px))`).
- **OBJ-3 (Smooth Interaction):** Achieve 60fps drag/swipe panning with zero layout reflow spikes.
- **OBJ-4 (Disambiguation Precision):** Guarantee 100% click pass-through for stationary taps (< 4px delta) and 0% accidental button clicks during continuous drag sweeps.
- **OBJ-5 (Clean Lifecycle):** Enable seamless hot-mounting and disposal via Cordis lifecycle without leaving lingering DOM listeners, observers, or style tags.

---

## 3. User Personas & Scenarios

### Persona 1: The Mobile Developer ("Nomvula on Phone")
- **Context:** Accessing DSH through Chrome or Safari on mobile while on the go.
- **Scenario:** Nomvula scrolls across the single-row toolbar to the `@` custom agents icon. She taps `@`. The toolbar automatically centers the `@` icon in the scroll strip, and the Agent Roster panel opens gracefully in the dead center of the screen above the composer card—fully readable, with no cut-off columns or truncated text.

### Persona 2: The Model Switcher ("Fast Experimenter")
- **Context:** Switching between DeepSeek-V3, reasoning models, and free models on a narrow mobile display.
- **Scenario:** The user taps the model indicator button. The model popup menu appears centered with balanced 16px margins, crisp search bar, and full accessibility, exactly matching the exemplary layout in benchmark screenshots.

### Persona 3: The Tiled Desktop Multitasker ("Dev with Split Screen")
- **Context:** Running DSH in a 400px side-panel alongside VS Code or Station Hub.
- **Scenario:** The user clicks and drags horizontally with the mouse to slide the microphone and model selector into view, taps a button, and sees the centered popup without any window overflow.

---

## 4. Architectural Deep Dive

### 4.1 DOM Topology & Selector Strategy

The DSH conversation bar renders inside a card with the following hierarchy:

```
div[class*="_card"]
  └── div[class*="_row"]   <-- TARGET CONTAINER (dsh-scrollable-toolbar-active)
        ├── div[class*="_tools"]
        │     ├── button[class*="_add"] (Plus icon)
        │     ├── div[class*="_modes"]
        │     │     ├── [permission selector]
        │     │     └── [plan toggle]
        │     └── [conversation.input.left slot entries (agents, prompts, etc.)]
        └── div[class*="_trailing"]
              ├── div[class*="_standardControls"]
              │     ├── [conversation.input.right slot entries]
              │     └── [model selector]
              ├── div[class*="_activity"]
              └── button[class*="_primary"] (Stop / Send button)
```

### 4.2 Popup Auto-Centering, Zero-Motion Guarantee & Top-Cutout Prevention Mechanics

When a user taps a toolbar icon:
1. **Trigger Tracking:** The client listener registers the interacted button as the `lastTriggerElement` without invoking any scrolling.
2. **DOM Observer Catch:** A MutationObserver monitors `document.body` for:
   - Newly inserted elements matching `[role="menu"]`, `[role="listbox"]`, `[role="dialog"]`, `.arp-panel`, `[class*="_menu"]`, `.dsw-menu-surface`.
   - Elements rendered as siblings or portal children of the active trigger.
3. **Position Normalization & Auto-Centering:**
   - On viewports `<= 768px`, the manager forces the popup into a fixed overlay mode:
     - `position: fixed !important`
     - `left: 50% !important; transform: translateX(-50%) !important;`
     - `bottom: calc(var(--dsh-composer-height, 68px) + 12px) !important;`
     - `width: calc(100vw - 24px) !important; max-width: 390px !important;`
     - `z-index: 1200 !important; margin: 0 !important;`
     - `display: flex !important; flex-direction: column !important; overflow: hidden !important;`
   - Applies CSS class `.dsh-popup-centered`.
4. **Zero-Motion Guarantee:**
   - Opening popups **must NOT move the rest of the page/window around, nor should it move the toolbar icons**.
   - No `scrollIntoView` calls occur on icon click, tap, or focus.
   - The user's toolbar scroll offset (`scrollLeft`) and window document scroll offset (`scrollY`) remain 100% stationary.
5. **Top-Cutout Prevention (Guaranteed Top Clearance):**
   - Popups dynamically clamp vertical height against the actual measured position of the composer:
     `maxAllowedHeight = Math.floor(composerTop - composerGap - topSafetyMargin)` where `topSafetyMargin = 24px` and `composerGap = 10px`.
   - Popups are guaranteed to have `top >= 24px` under all conditions, completely preventing search bars, headers, or close buttons from being clipped at the top of the mobile viewport.
   - Internal lists (`.arp-list`, menu groups) are configured with `flex: 1 1 auto; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch` so tall lists scroll smoothly inside the centered modal.

---

## 5. Feature Catalogue (100+ Capabilities & Attributes)

| Feature ID | Category | Name | Description | Status |
|---|---|---|---|---|
| F-001 | Layout | Mobile Single Row | Forces all toolbar buttons into a single row on viewports ≤ 768px | Complete |
| F-002 | Layout | No-Wrap Flex | Overrides `flex-wrap: wrap` to `flex-wrap: nowrap !important` | Complete |
| F-003 | Layout | Auto Horizontal Overflow | Sets `overflow-x: auto !important` on the toolbar container | Complete |
| F-004 | Layout | Hidden Vertical Overflow | Prevents vertical scroll bounce via `overflow-y: hidden !important` | Complete |
| F-005 | Layout | Firefox Scrollbar Hide | Sets `scrollbar-width: none !important` | Complete |
| F-006 | Layout | Webkit Scrollbar Hide | Hides Webkit scrollbars via `::-webkit-scrollbar { display: none }` | Complete |
| F-007 | Layout | IE/Edge Scrollbar Hide | Sets `-ms-overflow-style: none !important` | Complete |
| F-008 | Layout | Column Isolation | Sets `flex: 0 0 auto !important` on each button and dropdown | Complete |
| F-009 | Layout | Trailing Reset | Resets `margin-left: auto` on trailing group to `margin-left: 0` | Complete |
| F-010 | Layout | Gap Normalization | Normalizes flex gaps to consistent 8px spacing on mobile | Complete |
| F-011 | Touch | iOS Momentum Scrolling | Activates `-webkit-overflow-scrolling: touch` | Complete |
| F-012 | Touch | Passive Touch Listeners | Ensures non-blocking 60fps touch panning | Complete |
| F-013 | Touch | Native Swipe Velocity | Leverages browser native inertia for realistic swipe deceleration | Complete |
| F-014 | Drag | Pointer Event Engine | Unified pointer events handling mouse, stylus, and touch inputs | Complete |
| F-015 | Drag | Drag Activation Threshold | 4px threshold prevents accidental dragging when clicking buttons | Complete |
| F-016 | Drag | Click Suppression | Blocks click events on child buttons if a drag occurred | Complete |
| F-017 | Drag | Pointer Capture | Invokes `setPointerCapture(e.pointerId)` for smooth out-of-bounds drag | Complete |
| F-018 | Drag | Capture Release | Invokes `releasePointerCapture(e.pointerId)` on pointerup/cancel | Complete |
| F-019 | Drag | Grab Cursor | Sets `cursor: grab` when hovering over scrollable container | Complete |
| F-020 | Drag | Grabbing Cursor | Sets `cursor: grabbing` dynamically during active drag | Complete |
| F-021 | Indicator | Left Fade Mask | Renders subtle gradient mask on left edge when scrolled right | Complete |
| F-022 | Indicator | Right Fade Mask | Renders subtle gradient mask on right edge when more items exist | Complete |
| F-023 | Indicator | Dynamic Fade Toggle | Updates `fade-left` and `fade-right` classes on `scroll` event | Complete |
| F-024 | Indicator | Theme Color Adaptive | Uses `var(--dsw-specific-input-major)` to match light/dark theme | Complete |
| F-025 | Desktop | Zero Desktop Regression | All CSS strictly gated behind `@media (max-width: 768px)` | Complete |
| F-026 | Desktop | Desktop Passthrough | Retains native multi-column desktop layout on screens ≥ 769px | Complete |
| F-027 | Selector | Hash-Resilient Selectors | Uses `[class*="_row"]` to survive CSS module hash regenerations | Complete |
| F-028 | Selector | Tools Wildcard | Targets `[class*="_tools"]` | Complete |
| F-029 | Selector | Trailing Wildcard | Targets `[class*="_trailing"]` | Complete |
| F-030 | Selector | Modes Wildcard | Targets `[class*="_modes"]` | Complete |
| F-031 | Lifecycle | Cordis Hot-Mount | Mounts cleanly via Cordis client `apply(ctx)` | Complete |
| F-032 | Lifecycle | MutationObserver Mount | Watches document body for dynamic appearance of composer bar | Complete |
| F-033 | Lifecycle | Auto-Cleanup on Unload | Disconnects observers and removes injected styles on plugin dispose | Complete |
| F-034 | Accessibility | Focus Isolation | Eliminates unintended scrollIntoView jumps on button focus or mobile tap | Complete |
| F-035 | Accessibility | Keyboard Tab Navigation | Allows tab key to navigate through all buttons seamlessly | Complete |
| F-036 | Popup | Auto-Center Positioning | Centers toolbar popup panels horizontally (`left: 50%; transform: translateX(-50%)`) | Complete |
| F-037 | Popup | Viewport Boundary Guard | Constrains popup width to `min(390px, calc(100vw - 24px))` on mobile | Complete |
| F-038 | Popup | Composer Clearance | Positions popup immediately above composer card (`bottom: calc(composerH + 12px)`) | Complete |
| F-039 | Popup | Agent Roster Centering | Repositions `.arp-panel` from relative `left: 0` to fixed centered layout | Complete |
| F-040 | Popup | Model Selector Centering | Aligns model selection menus with responsive centered layout | Complete |
| F-041 | Popup | Command Menu Centering | Positions `+` slash command dropdowns centered above input | Complete |
| F-042 | Popup | Top-Cutout Clamping | Dynamically clamps popup height to guarantee top clearance ≥ 24px under all conditions | Complete |
| F-043 | Popup | Escape from Scroll Parent | Elevates popups with `position: fixed` to prevent `overflow: hidden` clipping | Complete |
| F-044 | Popup | Zero-Motion Architecture | Opening popups never moves toolbar icons, page, or window; only popup appears | Complete |
| F-045 | Popup | Backdrop Coordination | Coordinates full-screen dismissal backdrops (`.arp-backdrop`, etc.) | Complete |
| F-046 | Popup | Elevation & Shadow Sync | Preserves high-elevation drop shadows (`var(--dsw-elevation-prominent)`) | Complete |
| F-047 | Popup | Window Resize Auto-Sync | Re-computes popup position on device orientation change and window resize | Complete |
| F-048 | Popup | MutationObserver Integration | Seamlessly captures late-mounted portal popups via MutationObserver | Complete |
| F-049 | Popup | Non-Disruptive Desktop Mode | Disables mobile centering on desktop (≥ 769px), restoring native anchor | Complete |
| F-050 | Popup | Zero Third-Party Conflict | Works across any DSH plugin injecting dropdowns into toolbar slots | Complete |
| F-051 | Desktop | Desktop Single Row | Forces toolbar icons into a single non-stacking row on desktop viewports | Complete |
| F-052 | Desktop | Mouse Wheel Panning | Converts vertical mouse wheel `deltaY` into smooth horizontal `scrollLeft` panning | Complete |
| F-053 | Desktop | Overflow Boundary Escape | Elevates `.arp-panel` with `position: fixed` so desktop popups escape `overflow-y: hidden` | Complete |
| F-054 | Hero | Hero Row Single Row | Forces `[class*="_heroWorkspaceRow"]` into a single row (`flex-wrap: nowrap !important`) | Complete |
| F-055 | Hero | Workspace Chip Isolation | Sets `position: static !important; max-width: max-content !important` on Workspace chip | Complete |
| F-056 | Hero | Mode Selector Isolation | Sets `position: static !important; max-width: max-content !important` on Agent Preset seat | Complete |
| F-057 | Hero | Anti-Collision Engine | Permanently eliminates textual collision and overlapping between hero buttons on mobile | Complete |
| F-058 | Hero | Hero Drag-Scroll Support | Attaches pointer drag-to-scroll to the hero row for narrow mobile displays | Complete |
| F-059 | Hero | Hero Trigger Tracking | Records clicks on hero buttons to enable auto-centering of their opened menus | Complete |
| F-060 | Hero | Hero Observer Attachment | MutationObserver automatically attaches drag-scroll to new-session hero workspace rows | Complete |
| F-061 | Hero | Hero Vertical Breathing Room | Enforces `min-height: 40px` and `padding: 6px 16px 8px 20px` preventing ascender/descender clipping | Complete |
| F-062 | Hero | Hero Spacing Expansion | Opens up gap between hero items to `12px` and chip padding to `4px 10px` for comfortable touch | Complete |
| F-063 | Hero | Hero Label Un-Clipping | Overrides stock `overflow: hidden` on `_workspaceLabel` and `_seatLabel` to prevent font ascender slice | Complete |
| F-064 | Hero | Icon & Chevron Clearance | Ensures SVGs and icons inside hero chips render with `overflow: visible` without boundary cutoffs | Complete |

---

## 6. Testing & Quality Assurance Plan

### 6.1 Test Suites
1. **`test/test-css-injection.mjs`**: Asserts style rules for universal toolbar scrolling, hero workspace row rules, vertical clearance, label un-clipping, and mobile popup auto-centering.
2. **`test/test-drag-engine.mjs`**: Asserts stationary tap vs drag threshold disambiguation and desktop mouse wheel panning.
3. **`test/test-popup-manager.mjs`**: Asserts trigger tracking, popup detection (including hero menus), centering math, top-cutout prevention, zero-motion guarantee, and desktop overflow escape.
4. **`test/test-package-structure.mjs`**: Asserts manifest, exports, and cordis patch configuration.
5. **`test/test-client-bundle.mjs`**: Validates client bundle execution inside `window.__ModuleLoader__`.

### 6.2 Acceptance Criteria
- [x] On all viewports (desktop & mobile), all chat input buttons render in a single horizontal row without vertical stacking.
- [x] Dragging with mouse or touch scrolls the toolbar horizontally.
- [x] Mouse wheel over the toolbar smoothly pans horizontally across icons on desktop.
- [x] In new sessions, the two icons above the chat box (`📁 Workspace selector` and `🔄 Mode selector`) appear side-by-side in a single row on mobile without vertical stacking.
- [x] The two icons above the chat box never collide or textually overlap each other on mobile viewports.
- [x] Words and icons in the hero workspace row (`📁 Law School ⌵` and `🔄 Standard mode ⌵`) have generous breathing room and are never cut off or clipped at the top, bottom, or sides.
- [x] Tapping a button triggers its action without accidental scrolling.
- [x] All icon popups appear horizontally centered above the composer on mobile.
- [x] No popup is clipped or cut off at the left or right edges of the mobile screen.
- [x] Opening popups does NOT move the rest of the page/window around, nor does it move the toolbar icons (Zero-Motion Guarantee).
- [x] Popups are never cut out on top, strictly maintaining at least 24px top clearance.
- [x] Build passes typecheck and produces clean `lib/index.js` and `lib/client.js`.
