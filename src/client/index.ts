// dsh-scrollable-toolbar — client half (browser).
// 1. Transforms the DSH chat composer toolbar into a single-row, horizontally
//    scrollable button strip on mobile viewports (< 768px), preventing icon stacking.
// 2. Popup Window Auto-Centering Engine: automatically manages and centers popup panels
//    (agent roster, model selector, commands menu, prompts, etc.) in the viewport above
//    the composer on mobile, eliminating partial or clipped popup rendering.

export const inject = ['slots']

interface ClientContext {
  get(key: string): any
  effect(factory: () => unknown, label?: string): unknown
  reflect?: { get(key: string): any }
  slots?: {
    inject(slot: string, factory: () => unknown): void
    register(options: Record<string, unknown>, component: unknown): unknown
  }
}

// ---- CSS Rules (Universal Toolbar & Hero Workspace Row + Mobile Popup Centering) ----
export const CSS_CONTENT = `
/* ------------------------------------------------------------------ */
/* 1. UNIVERSAL TOOLBAR RULES (Desktop & Mobile)                       */
/* Enforces single horizontal row, scrollable, no stacking on any view */
/* ------------------------------------------------------------------ */
[class*="_card"] > div[class*="_row"],
div.dsh-scrollable-toolbar-active {
  display: flex !important;
  flex-wrap: nowrap !important;
  justify-content: flex-start !important;
  align-items: center !important;
  overflow-x: auto !important;
  overflow-y: hidden !important;
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
  -webkit-overflow-scrolling: touch !important;
  touch-action: pan-x pinch-zoom !important;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
  position: relative;
  padding: 4px 8px 6px !important;
  gap: 8px !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}

/* Hide scrollbars across all browser engines */
[class*="_card"] > div[class*="_row"]::-webkit-scrollbar,
div.dsh-scrollable-toolbar-active::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
}

/* Active drag cursor feedback */
[class*="_card"] > div[class*="_row"]:active,
div.dsh-scrollable-toolbar-active.is-dragging {
  cursor: grabbing !important;
}

/* Leading tools and trailing controls groups: inline, no wrap */
[class*="_card"] > div[class*="_row"] > div[class*="_tools"],
[class*="_card"] > div[class*="_row"] > div[class*="_trailing"],
div.dsh-scrollable-toolbar-active > div[class*="_tools"],
div.dsh-scrollable-toolbar-active > div[class*="_trailing"] {
  display: flex !important;
  flex: 0 0 auto !important;
  flex-shrink: 0 !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  min-width: max-content !important;
  margin-left: 0 !important;
  gap: 8px !important;
}

/* Mode selectors and standard controls groups */
[class*="_card"] > div[class*="_row"] div[class*="_modes"],
[class*="_card"] > div[class*="_row"] div[class*="_standardControls"],
div.dsh-scrollable-toolbar-active div[class*="_modes"],
div.dsh-scrollable-toolbar-active div[class*="_standardControls"] {
  display: flex !important;
  flex: 0 0 auto !important;
  flex-shrink: 0 !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  gap: 8px !important;
}

/* Every toolbar button, dropdown, and widget gets its own column */
[class*="_card"] > div[class*="_row"] button,
[class*="_card"] > div[class*="_row"] .arp-root,
[class*="_card"] > div[class*="_row"] select,
[class*="_card"] > div[class*="_row"] [role="button"],
div.dsh-scrollable-toolbar-active button,
div.dsh-scrollable-toolbar-active .arp-root,
div.dsh-scrollable-toolbar-active select,
div.dsh-scrollable-toolbar-active [role="button"] {
  flex: 0 0 auto !important;
  flex-shrink: 0 !important;
  white-space: nowrap !important;
}

/* Primary button (Send/Stop) styling inside the scrollable strip */
[class*="_card"] > div[class*="_row"] button[class*="_primary"],
div.dsh-scrollable-toolbar-active button[class*="_primary"] {
  flex: 0 0 auto !important;
  flex-shrink: 0 !important;
  margin-left: 4px !important;
}

/* Ensure .arp-panel escapes overflow-y: hidden on desktop when inside the scrollable row */
[class*="_card"] > div[class*="_row"] .arp-panel,
div.dsh-scrollable-toolbar-active .arp-panel {
  position: fixed !important;
  bottom: calc(var(--dsh-composer-height, 68px) + 12px) !important;
  z-index: 1200 !important;
}

/* ------------------------------------------------------------------ */
/* 2. HERO WORKSPACE ROW RULES (Mobile <= 768px ONLY)                 */
/* Controls the two dropdowns above the chat box on mobile:           */
/* - Workspace selection dropdown (global-workspace)                  */
/* - Preset selector dropdown (Creator mode / Bounty Orchestrator)    */
/* Desktop and tablet are untouched (native DSH layout preserved)     */
/* Guarantees side-by-side single row layout without vertical stacking*/
/* Workspace dropdown sticks to left; Preset dropdown sticks to right */
/* Symmetrical mirrored side clearance from viewport edges            */
/* ------------------------------------------------------------------ */
@media (max-width: 768px) {
  [class*="_heroWorkspaceRow"],
  [class*="_workspaceRow"],
  div.dsh-hero-workspace-row-active {
    display: flex !important;
    flex-direction: row !important;
    flex-wrap: nowrap !important;
    align-items: center !important;
    justify-content: space-between !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    min-height: 34px !important;
    height: auto !important;
    overflow-x: visible !important;
    overflow-y: visible !important;
    box-sizing: border-box !important;
    cursor: default;
    user-select: none;
    -webkit-user-select: none;
    position: relative;
    margin-top: 4px !important;
    margin-bottom: 4px !important;
    padding: 0 20px !important;
    line-height: normal !important;
  }

  [class*="_heroWorkspaceRow"]::-webkit-scrollbar,
  [class*="_workspaceRow"]::-webkit-scrollbar,
  div.dsh-hero-workspace-row-active::-webkit-scrollbar {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
  }

  /* Hide empty workspace slot outlet so it never pushes space-between layout */
  [class*="_heroWorkspaceRow"] > [data-slot="conversation.hero.workspace"]:empty,
  [class*="_workspaceRow"] > [data-slot="conversation.hero.workspace"]:empty,
  div.dsh-hero-workspace-row-active > [data-slot="conversation.hero.workspace"]:empty {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
  }

  /* Workspace selector chip - sticks to the left side */
  [class*="_heroWorkspaceRow"] > button,
  [class*="_heroWorkspaceRow"] [class*="_workspace"],
  [class*="_workspaceRow"] > button,
  [class*="_workspaceRow"] [class*="_workspace"],
  div.dsh-hero-workspace-row-active > button,
  div.dsh-hero-workspace-row-active [class*="_workspace"],
  button[class*="_workspace"] {
    display: inline-flex !important;
    align-items: center !important;
    gap: 4px !important;
    padding: 0 8px !important;
    flex: 0 0 auto !important;
    flex-shrink: 0 !important;
    position: static !important;
    white-space: nowrap !important;
    max-width: max-content !important;
    min-height: 28px !important;
    line-height: 20px !important;
    font-size: 13px !important;
    font-weight: 500 !important;
    width: auto !important;
    margin: 0 !important;
    margin-right: auto !important;
  }

  /* Slot wrapper for preset dropdown - pass through layout */
  [class*="_heroWorkspaceRow"] [data-slot="conversation.hero.agentPreset"],
  [class*="_workspaceRow"] [data-slot="conversation.hero.agentPreset"],
  div.dsh-hero-workspace-row-active [data-slot="conversation.hero.agentPreset"],
  [data-slot="conversation.hero.agentPreset"] {
    display: contents !important;
    margin-left: auto !important;
    margin-right: 0 !important;
  }

  /* Preset selector container - sticks to the right side, mirroring workspace dropdown */
  [class*="_heroWorkspaceRow"] [class*="_menuAnchor"],
  [class*="_workspaceRow"] [class*="_menuAnchor"],
  div.dsh-hero-workspace-row-active [class*="_menuAnchor"],
  [class*="_heroWorkspaceRow"] > [class*="_menuAnchor"],
  [class*="_workspaceRow"] > [class*="_menuAnchor"],
  div.dsh-hero-workspace-row-active > [class*="_menuAnchor"] {
    display: inline-flex !important;
    flex: 0 0 auto !important;
    flex-shrink: 0 !important;
    position: static !important;
    white-space: nowrap !important;
    max-width: max-content !important;
    min-width: 0 !important;
    width: auto !important;
    align-items: center !important;
    margin: 0 !important;
    margin-left: auto !important;
    margin-right: 0 !important;
    left: auto !important;
    bottom: auto !important;
    top: auto !important;
    transform: none !important;
  }

  /* Preset selector button - matches workspace dropdown padding (0 8px) identically */
  [class*="_heroWorkspaceRow"] button[class*="_seat"],
  [class*="_workspaceRow"] button[class*="_seat"],
  div.dsh-hero-workspace-row-active button[class*="_seat"],
  button[class*="_seat"] {
    display: inline-flex !important;
    align-items: center !important;
    gap: 4px !important;
    padding: 0 8px !important;
    margin: 0 !important;
    flex: 0 0 auto !important;
    flex-shrink: 0 !important;
    position: static !important;
    white-space: nowrap !important;
    max-width: max-content !important;
    min-height: 28px !important;
    line-height: 20px !important;
    font-size: 13px !important;
    font-weight: 500 !important;
    width: auto !important;
  }

  /* Extra controls in the hero row (e.g. extension buttons) */
  [class*="_heroWorkspaceRow"] > *,
  [class*="_workspaceRow"] > *,
  div.dsh-hero-workspace-row-active > * {
    flex: 0 0 auto !important;
    flex-shrink: 0 !important;
    white-space: nowrap !important;
  }
}

/* ------------------------------------------------------------- */
/* 3. POPUP AUTO-CENTERING RULES (Mobile <= 768px)               */
/* Ensures all toolbar popups appear centered above the composer */
/* ------------------------------------------------------------- */
@media (max-width: 768px) {
  /* Agent Roster Picker (.arp-panel) & Centered Popups */
  .arp-panel,
  .dsh-popup-centered,
  [class*="_card"] > div[class*="_row"] .arp-panel,
  [class*="_heroWorkspaceRow"] .arp-panel,
  [class*="_workspaceRow"] .arp-panel {
    position: fixed !important;
    left: 50% !important;
    right: auto !important;
    top: auto !important;
    transform: translateX(-50%) !important;
    bottom: calc(var(--dsh-composer-height, 68px) + 12px) !important;
    width: calc(100vw - 24px) !important;
    max-width: 390px !important;
    /* Strict top clearance: guarantees at least 24px clearance from top of viewport */
    max-height: calc(100vh - var(--dsh-composer-height, 68px) - 36px) !important;
    box-sizing: border-box !important;
    z-index: 1200 !important;
    margin: 0 !important;
    box-shadow: 0 12px 36px rgba(0, 0, 0, 0.4) !important;
    display: flex !important;
    flex-direction: column !important;
    overflow: hidden !important;
  }

  /* Fullscreen backdrop for custom agent panel and centered popups */
  .arp-backdrop,
  .dsh-popup-backdrop {
    position: fixed !important;
    inset: 0 !important;
    z-index: 1199 !important;
  }

  /* Standalone menu/listbox popups without sub-containers scroll directly */
  div[role="menu"].dsh-popup-centered,
  div[role="listbox"].dsh-popup-centered,
  div._7KE1Ra_menu.dsh-popup-centered {
    overflow-y: auto !important;
    -webkit-overflow-scrolling: touch !important;
    overscroll-behavior: contain !important;
  }

  /* Sub-containers inside agent roster and compound popups scroll smoothly */
  .arp-panel .arp-list,
  .dsh-popup-centered .arp-list,
  .dsh-popup-centered [class*="_groups"],
  .dsh-popup-centered [class*="_list"],
  .dsh-popup-centered ul,
  .dsh-popup-centered ol {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    overflow-y: auto !important;
    overscroll-behavior: contain !important;
    -webkit-overflow-scrolling: touch !important;
  }

  /* Model Selection, MenuSurface, & Workspace Picker Dropdowns on Mobile */
  [class*="_menu"]:not([class*="_input"]),
  div[role="menu"]._7KE1Ra_menu,
  div[role="menu"].dsw-menu-surface,
  div[role="listbox"]:not([class*="_input"]) {
    max-width: calc(100vw - 24px) !important;
    box-sizing: border-box !important;
  }
}
`

const CSS_TAG_ID = 'dsh-scrollable-toolbar/client.css'

/** Inject responsive stylesheet into document head */
export function injectStyles(): () => void {
  if (typeof document === 'undefined') return () => {}
  const existing = document.querySelector(`style[data-plugin-css="${CSS_TAG_ID}"]`)
  if (existing) return () => {}

  const styleTag = document.createElement('style')
  styleTag.dataset.plugin = 'dsh-scrollable-toolbar'
  styleTag.dataset.pluginCss = CSS_TAG_ID
  styleTag.textContent = CSS_CONTENT
  document.head.appendChild(styleTag)

  return () => {
    if (styleTag.parentNode) {
      styleTag.parentNode.removeChild(styleTag)
    }
  }
}

export interface DragScrollCleanup {
  (): void
}

// -------------------------------------------------------------
// TRIGGER TRACKING & POPUP AUTO-CENTERING ENGINE
// -------------------------------------------------------------

let lastTriggerElement: HTMLElement | null = null
let lastTriggerTimestamp = 0

/**
 * Records an interactive trigger click from within the scrollable toolbar.
 * Zero-Motion Guarantee:
 * Does NOT call scrollIntoView or alter scroll positions of the toolbar,
 * window, or page. The icons and page remain completely static.
 */
export function handleTriggerInteraction(target: HTMLElement): void {
  lastTriggerElement = target
  lastTriggerTimestamp = Date.now()
}

/**
 * Checks whether an element qualifies as a popup triggered by toolbar icons.
 */
export function isToolbarPopup(el: HTMLElement): boolean {
  if (!el || !(el instanceof HTMLElement)) return false

  // Never capture menu anchors, seat buttons, or workspace chips
  const classStr = el.className ? String(el.className) : ''
  if (classStr.includes('Anchor') || classStr.includes('_seat') || classStr.includes('_workspace')) {
    return false
  }
  if (el.tagName === 'BUTTON' || el.tagName === 'A') {
    return false
  }

  // 1. Direct class match for Agent Roster
  if (el.classList.contains('arp-panel')) return true

  // 2. ARIA roles for menus/listboxes/dialogs
  const role = el.getAttribute('role')
  if (role === 'menu' || role === 'listbox' || role === 'dialog') {
    // Avoid capturing main text inputs
    if (el.tagName === 'TEXTAREA' || classStr.includes('_input')) return false
    return true
  }

  // 3. Class patterns for MenuSurface or ModelSelect menus (must be actual menu surfaces, not anchors)
  if ((classStr.includes('_menu') && !classStr.includes('Anchor')) ||
      classStr.includes('dsw-menu-surface') ||
      classStr.includes('MenuSurface')) {
    return true
  }

  // 4. Elements opened shortly after a toolbar interaction with fixed/absolute position
  const isRecentTrigger = Date.now() - lastTriggerTimestamp < 1200
  if (isRecentTrigger && el.style && (el.style.position === 'fixed' || el.style.position === 'absolute' || el.style.zIndex)) {
    return true
  }

  return false
}

/**
 * Centers a popup element horizontally in the viewport above the composer.
 * Zero-Motion Guarantee & Top-Cutout Prevention:
 * 1. Zero Motion: Fixed viewport overlay prevents layout shifts or window/toolbar scrolling.
 * 2. Top-Cutout Clamping: Computes dynamic max-height based on available space above composer,
 *    guaranteeing at least 24px top clearance so popup headers, search inputs,
 *    and close affordances are never cut off at the top.
 * 3. Desktop Elevation: On desktop (> 768px), ensures popups like .arp-panel escape
 *    the overflow-y: hidden boundary using fixed positioning.
 */
export function centerPopup(popup: HTMLElement): void {
  if (typeof window === 'undefined') return

  if (window.innerWidth > 768) {
    // Desktop: Ensure .arp-panel or toolbar popups escape overflow clipping
    if (popup.classList.contains('arp-panel')) {
      popup.style.setProperty('position', 'fixed', 'important')
      const composer = document.querySelector('[class*="_card"]') as HTMLElement | null
      const composerTop = composer ? composer.getBoundingClientRect().top : (window.innerHeight - 80)
      const bottomPx = Math.max(12, Math.round(window.innerHeight - composerTop + 10))
      popup.style.setProperty('bottom', `${bottomPx}px`, 'important')
      popup.style.setProperty('z-index', '1200', 'important')
      if (lastTriggerElement) {
        const rect = lastTriggerElement.getBoundingClientRect()
        const leftPx = Math.max(16, Math.min(window.innerWidth - 380, Math.round(rect.left)))
        popup.style.setProperty('left', `${leftPx}px`, 'important')
      }
    }
    return
  }

  const composer = document.querySelector('[class*="_card"]') as HTMLElement | null
  const composerTop = composer ? composer.getBoundingClientRect().top : (window.innerHeight - 80)
  const composerGap = 10
  const topSafetyMargin = 24

  // Distance from bottom of screen to composer top + gap
  const bottomPx = Math.max(12, Math.round(window.innerHeight - composerTop + composerGap))

  // Available vertical height between top safety margin (24px) and popup bottom
  const availableHeight = Math.floor(composerTop - composerGap - topSafetyMargin)
  // Clamp maxAllowedHeight so the popup top can NEVER exceed topSafetyMargin
  const maxAllowedHeight = Math.max(120, Math.min(480, availableHeight))

  popup.style.setProperty('position', 'fixed', 'important')
  popup.style.setProperty('left', '50%', 'important')
  popup.style.setProperty('right', 'auto', 'important')
  popup.style.setProperty('transform', 'translateX(-50%)', 'important')
  popup.style.setProperty('width', 'calc(100vw - 24px)', 'important')
  popup.style.setProperty('max-width', '390px', 'important')
  popup.style.setProperty('box-sizing', 'border-box', 'important')
  popup.style.setProperty('z-index', '1200', 'important')
  popup.style.setProperty('margin', '0', 'important')
  popup.style.setProperty('display', 'flex', 'important')
  popup.style.setProperty('flex-direction', 'column', 'important')
  popup.style.setProperty('overflow', 'hidden', 'important')

  if (availableHeight >= 140) {
    // Standard bottom-anchored mode above composer
    popup.style.setProperty('top', 'auto', 'important')
    popup.style.setProperty('bottom', `${bottomPx}px`, 'important')
    popup.style.setProperty('max-height', `${maxAllowedHeight}px`, 'important')
  } else {
    // Extreme low-clearance fallback (e.g. mobile keyboard push): top-anchored with safety margin
    popup.style.setProperty('top', `${topSafetyMargin}px`, 'important')
    popup.style.setProperty('bottom', 'auto', 'important')
    popup.style.setProperty('max-height', `calc(100vh - ${topSafetyMargin + 16}px)`, 'important')
  }

  popup.classList.add('dsh-popup-centered')
}

/**
 * Re-centers all active centered popups on window resize or scroll.
 */
export function recomputeActivePopups(): void {
  if (typeof document === 'undefined') return
  const activePopups = document.querySelectorAll<HTMLElement>('.dsh-popup-centered, .arp-panel')
  activePopups.forEach((p) => centerPopup(p))
}

// -------------------------------------------------------------
// POINTER DRAG ENGINE
// -------------------------------------------------------------

/**
 * Attaches pointer-based drag-to-scroll to an element.
 * Distinguishes taps (no movement) from drags (>= 4px delta) so button
 * clicks are never swallowed on taps, but are prevented after dragging.
 */
export function attachDragScroll(element: HTMLElement): DragScrollCleanup {
  let isDown = false
  let isDragging = false
  let startX = 0
  let scrollStart = 0
  let activePointerId: number | null = null
  const DRAG_THRESHOLD = 4

  function onPointerDown(e: PointerEvent) {
    if (e.button !== 0 && e.pointerType === 'mouse') return

    const target = e.target as HTMLElement | null
    if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT')) {
      return
    }

    // Register trigger interaction for buttons inside the toolbar or hero workspace row
    if (target) {
      const btn = target.closest('button, [role="button"], .arp-root, select, [class*="_workspace"], [class*="_seat"]') as HTMLElement | null
      if (btn && element.contains(btn)) {
        handleTriggerInteraction(btn)
      }
    }

    isDown = true
    isDragging = false
    startX = e.clientX
    scrollStart = element.scrollLeft
    activePointerId = e.pointerId
  }

  function onPointerMove(e: PointerEvent) {
    if (!isDown) return

    const delta = e.clientX - startX
    if (!isDragging && Math.abs(delta) >= DRAG_THRESHOLD) {
      isDragging = true
      element.classList.add('is-dragging')
      try {
        if (activePointerId !== null) {
          element.setPointerCapture(activePointerId)
        }
      } catch {
        // Safe to ignore pointer capture errors
      }
    }

    if (isDragging) {
      element.scrollLeft = scrollStart - delta
    }
  }

  function onPointerUp(e: PointerEvent) {
    if (!isDown) return

    if (isDragging) {
      // Suppress the click event that would fire on mouseup/pointerup after a drag
      const suppressClick = (clickEvent: MouseEvent) => {
        clickEvent.stopPropagation()
        clickEvent.preventDefault()
      }
      window.addEventListener('click', suppressClick, { capture: true, once: true })
      setTimeout(() => {
        window.removeEventListener('click', suppressClick, { capture: true })
      }, 100)
    }

    isDown = false
    isDragging = false
    element.classList.remove('is-dragging')

    if (activePointerId !== null) {
      try {
        element.releasePointerCapture(activePointerId)
      } catch {
        // Ignored
      }
      activePointerId = null
    }
  }

  function onPointerCancel(e: PointerEvent) {
    onPointerUp(e)
  }

  function onWheel(e: WheelEvent) {
    if (e.deltaY !== 0 && e.deltaX === 0) {
      // Allow mouse wheel to horizontally scroll the toolbar or hero row on desktop
      element.scrollLeft += e.deltaY
    }
  }

  element.addEventListener('pointerdown', onPointerDown)
  element.addEventListener('pointermove', onPointerMove)
  element.addEventListener('pointerup', onPointerUp)
  element.addEventListener('pointercancel', onPointerCancel)
  element.addEventListener('wheel', onWheel, { passive: true })

  return () => {
    element.removeEventListener('pointerdown', onPointerDown)
    element.removeEventListener('pointermove', onPointerMove)
    element.removeEventListener('pointerup', onPointerUp)
    element.removeEventListener('pointercancel', onPointerCancel)
    element.removeEventListener('wheel', onWheel)
    element.classList.remove('is-dragging', 'dsh-scrollable-toolbar-active', 'dsh-hero-workspace-row-active')
  }
}

// -------------------------------------------------------------
// DOM OBSERVER & LIFECYCLE
// -------------------------------------------------------------

/**
 * Monitors the DOM for:
 * 1. The DSH composer toolbar row -> attaches drag-scroll & non-stacking.
 * 2. The Hero Workspace row above chat box in new sessions -> attaches drag-scroll & single-row control.
 * 3. Newly mounted popups / menus -> centers them above composer on mobile.
 */
export function setupToolbarObserver(): () => void {
  if (typeof document === 'undefined') return () => {}

  const attachedElements = new WeakSet<HTMLElement>()
  const cleanups: (() => void)[] = []
  let rafPending = false

  function enforceHeroRowLayout(row: HTMLElement) {
    try {
      // Desktop and tablet (> 768px) are untouched: native DSH layout is preserved
      if (typeof window !== 'undefined' && window.innerWidth > 768) return

      row.style.setProperty('display', 'flex', 'important')
      row.style.setProperty('flex-direction', 'row', 'important')
      row.style.setProperty('flex-wrap', 'nowrap', 'important')
      row.style.setProperty('align-items', 'center', 'important')
      row.style.setProperty('justify-content', 'space-between', 'important')
      row.style.setProperty('width', '100%', 'important')
      row.style.setProperty('max-width', '100%', 'important')
      row.style.setProperty('min-width', '0', 'important')
      row.style.setProperty('min-height', '34px', 'important')
      row.style.setProperty('overflow-x', 'visible', 'important')
      row.style.setProperty('overflow-y', 'visible', 'important')
      row.style.setProperty('box-sizing', 'border-box', 'important')
      row.style.setProperty('padding', '0 20px', 'important')

      // Ensure workspace chip button sticks to the left
      const workspaceBtn = row.querySelector<HTMLElement>(
        'button[class*="_workspace"], [class*="_workspace"]'
      )
      if (workspaceBtn) {
        workspaceBtn.style.setProperty('display', 'inline-flex', 'important')
        workspaceBtn.style.setProperty('align-items', 'center', 'important')
        workspaceBtn.style.setProperty('gap', '4px', 'important')
        workspaceBtn.style.setProperty('padding', '0 8px', 'important')
        workspaceBtn.style.setProperty('flex', '0 0 auto', 'important')
        workspaceBtn.style.setProperty('flex-shrink', '0', 'important')
        workspaceBtn.style.setProperty('position', 'static', 'important')
        workspaceBtn.style.setProperty('white-space', 'nowrap', 'important')
        workspaceBtn.style.setProperty('max-width', 'max-content', 'important')
        workspaceBtn.style.setProperty('width', 'auto', 'important')
        workspaceBtn.style.setProperty('margin', '0', 'important')
        workspaceBtn.style.setProperty('margin-right', 'auto', 'important')
      }

      // Hide empty workspace slot outlet if present so space-between works cleanly
      const emptySlot = row.querySelector<HTMLElement>('[data-slot="conversation.hero.workspace"]:empty')
      if (emptySlot) {
        emptySlot.style.setProperty('display', 'none', 'important')
        emptySlot.style.setProperty('width', '0', 'important')
      }

      // Slot wrapper for preset dropdown
      const slotPreset = row.querySelector<HTMLElement>('[data-slot="conversation.hero.agentPreset"]')
      if (slotPreset) {
        slotPreset.style.setProperty('display', 'contents', 'important')
      }

      // Shift preset dropdown container to stick to the right side (margin-left: auto mirrors workspace dropdown on the left)
      const presetContainer = row.querySelector<HTMLElement>(
        '[class*="_menuAnchor"]'
      )
      if (presetContainer) {
        // Strip any false-positive centered popup classes or fixed styles
        if (presetContainer.classList.contains('dsh-popup-centered')) {
          presetContainer.classList.remove('dsh-popup-centered')
        }
        presetContainer.style.setProperty('display', 'inline-flex', 'important')
        presetContainer.style.setProperty('flex', '0 0 auto', 'important')
        presetContainer.style.setProperty('flex-shrink', '0', 'important')
        presetContainer.style.setProperty('position', 'static', 'important')
        presetContainer.style.setProperty('white-space', 'nowrap', 'important')
        presetContainer.style.setProperty('max-width', 'max-content', 'important')
        presetContainer.style.setProperty('width', 'auto', 'important')
        presetContainer.style.setProperty('margin', '0', 'important')
        presetContainer.style.setProperty('margin-left', 'auto', 'important')
        presetContainer.style.setProperty('margin-right', '0', 'important')
        presetContainer.style.setProperty('left', 'auto', 'important')
        presetContainer.style.setProperty('bottom', 'auto', 'important')
        presetContainer.style.setProperty('top', 'auto', 'important')
        presetContainer.style.setProperty('transform', 'none', 'important')

        // Ensure seat button matches workspace button padding (0 8px) identically
        const seatBtn = presetContainer.querySelector<HTMLElement>('button[class*="_seat"], button')
        if (seatBtn) {
          seatBtn.style.setProperty('display', 'inline-flex', 'important')
          seatBtn.style.setProperty('align-items', 'center', 'important')
          seatBtn.style.setProperty('gap', '4px', 'important')
          seatBtn.style.setProperty('padding', '0 8px', 'important')
          seatBtn.style.setProperty('margin', '0', 'important')
        }
      }
    } catch {
      // ignore
    }
  }

  function checkAndAttachToolbar() {
    // 1. Chat input toolbar container
    const rows = document.querySelectorAll<HTMLElement>(
      '[class*="_card"] > div[class*="_row"], div[class*="_tools"]'
    )

    rows.forEach((row) => {
      const toolbarRow = row.classList.toString().includes('_tools')
        ? (row.parentElement as HTMLElement | null)
        : row

      if (toolbarRow && !attachedElements.has(toolbarRow)) {
        attachedElements.add(toolbarRow)
        toolbarRow.classList.add('dsh-scrollable-toolbar-active')
        const cleanup = attachDragScroll(toolbarRow)
        cleanups.push(cleanup)
      }
    })

    // 2. Hero workspace row (new session controls: workspace and mode selector above chat box)
    const heroRows = document.querySelectorAll<HTMLElement>(
      '[class*="_heroWorkspaceRow"], [class*="_workspaceRow"], div.dsh-hero-workspace-row-active'
    )

    heroRows.forEach((heroRow) => {
      enforceHeroRowLayout(heroRow)
      if (!attachedElements.has(heroRow)) {
        attachedElements.add(heroRow)
        heroRow.classList.add('dsh-hero-workspace-row-active')
        const cleanup = attachDragScroll(heroRow)
        cleanups.push(cleanup)
      }
    })

    // Also look for any standalone workspace/preset button whose parent should be a single row
    const workspaceButtons = document.querySelectorAll<HTMLElement>(
      'button[class*="_workspace"], button[class*="_seat"], [class*="_menuAnchor"]'
    )
    workspaceButtons.forEach((btn) => {
      const parent = btn.closest<HTMLElement>('[class*="_heroWorkspaceRow"], [class*="_workspaceRow"], div:has(> [class*="_workspace"])')
      if (parent) {
        enforceHeroRowLayout(parent)
        if (!attachedElements.has(parent)) {
          attachedElements.add(parent)
          parent.classList.add('dsh-hero-workspace-row-active')
          const cleanup = attachDragScroll(parent)
          cleanups.push(cleanup)
        }
      }
    })
  }

  function checkAndCenterPopups(root: ParentNode = document) {
    // Check known panel classes & menus (explicitly exclude menu anchors and seat buttons)
    const panels = root.querySelectorAll<HTMLElement>(
      '.arp-panel, [role="menu"], [role="listbox"], [class*="_menu"]:not([class*="_menuAnchor"]):not([class*="menuAnchor"])'
    )
    panels.forEach((p) => {
      if (isToolbarPopup(p)) {
        centerPopup(p)
      }
    })
  }

  function scheduleCheck() {
    if (rafPending) return
    rafPending = true
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        rafPending = false
        checkAndAttachToolbar()
        checkAndCenterPopups()
      })
    } else {
      setTimeout(() => {
        rafPending = false
        checkAndAttachToolbar()
        checkAndCenterPopups()
      }, 16)
    }
  }

  // Initial check
  checkAndAttachToolbar()
  checkAndCenterPopups()

  // Observe DOM mutations: Debounced with requestAnimationFrame and strictly scoped
  const observer = new MutationObserver((mutations) => {
    let shouldSchedule = false

    for (const m of mutations) {
      if (m.addedNodes.length > 0 || m.type === 'attributes') {
        shouldSchedule = true
        if (m.addedNodes.length > 0) {
          for (const node of m.addedNodes) {
            if (node instanceof HTMLElement && isToolbarPopup(node)) {
              centerPopup(node)
            }
          }
        }
      }
    }

    if (shouldSchedule) {
      scheduleCheck()
    }
  })

  // Watch structural and phase changes ONLY (exclude 'style' to eliminate microtask feedback loops)
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'data-phase', 'data-composer-seat']
  })

  // Resize & Orientation listeners
  const onResize = () => recomputeActivePopups()
  window.addEventListener('resize', onResize)
  window.addEventListener('orientationchange', onResize)

  return () => {
    observer.disconnect()
    window.removeEventListener('resize', onResize)
    window.removeEventListener('orientationchange', onResize)
    cleanups.forEach((fn) => fn())
  }
}

/**
 * Main client plugin entry point (Cordis apply).
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => {
    const removeStyles = injectStyles()
    const stopObserver = setupToolbarObserver()

    return () => {
      stopObserver()
      removeStyles()
    }
  }, 'dsh-scrollable-toolbar: mount')
}
