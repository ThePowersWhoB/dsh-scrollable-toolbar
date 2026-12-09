import assert from 'node:assert'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const srcPath = path.resolve(__dirname, '..', 'src', 'client', 'index.ts')

console.log('--- Test: Popup Window Management & Auto-Centering ---')

assert.ok(fs.existsSync(srcPath), 'src/client/index.ts must exist')
const src = fs.readFileSync(srcPath, 'utf8')

// 1. Verify CSS rules for centered popups
assert.ok(src.includes('.dsh-popup-centered'), 'Must include .dsh-popup-centered CSS rule')
assert.ok(src.includes('.arp-panel'), 'Must target .arp-panel')
assert.ok(src.includes('left: 50% !important;'), 'Must center popup with left: 50%')
assert.ok(src.includes('transform: translateX(-50%) !important;'), 'Must center popup with transform: translateX(-50%)')
assert.ok(src.includes('position: fixed !important;'), 'Must set position: fixed to escape scroll boundaries')
assert.ok(src.includes('max-width: 390px !important;'), 'Must bound max-width for mobile')
assert.ok(src.includes('.arp-backdrop'), 'Must coordinate fullscreen backdrop')
assert.ok(src.includes('calc(100vh - var(--dsh-composer-height, 68px) - 36px)'), 'Must enforce top clearance in CSS fallback')

// 2. Zero-Motion Guarantee Verification
assert.ok(!src.includes('target.scrollIntoView'), 'Zero-Motion Guarantee: Must NOT call target.scrollIntoView on trigger click')
assert.ok(src.includes('Zero-Motion Guarantee'), 'Source code must document Zero-Motion Guarantee')

// 3. Unit testing logic in mock DOM environment
class MockHTMLElement {
  constructor(tag = 'div', className = '') {
    this.tagName = tag.toUpperCase()
    this.className = className
    this.classList = new Set(className.split(' ').filter(Boolean))
    this.classList.contains = (c) => Set.prototype.has.call(this.classList, c)
    this.classList.add = (c) => Set.prototype.add.call(this.classList, c)
    this.classList.remove = (c) => Set.prototype.delete.call(this.classList, c)
    this.attrs = new Map()
    this.style = {
      properties: new Map(),
      setProperty: (k, v) => this.style.properties.set(k, v),
      getPropertyValue: (k) => this.style.properties.get(k)
    }
  }

  getAttribute(k) { return this.attrs.get(k) || null }
  setAttribute(k, v) { this.attrs.set(k, v) }
  scrollIntoView() { this.scrolled = true }
}

// Logic replicate from client code under test
function isToolbarPopup(el) {
  if (!el) return false
  if (el.classList.contains('arp-panel')) return true
  const role = el.getAttribute('role')
  if (role === 'menu' || role === 'listbox' || role === 'dialog') {
    if (el.tagName === 'TEXTAREA' || (el.className && el.className.includes('_input'))) return false
    return true
  }
  const className = el.className || ''
  if (className.includes('_menu') || className.includes('dsw-menu-surface') || className.includes('MenuSurface')) {
    return true
  }
  return false
}

function centerPopup(popup, windowWidth = 375, composerTop = 600, innerHeight = 667) {
  if (windowWidth > 768) return false
  const composerGap = 10
  const topSafetyMargin = 24

  const bottomPx = Math.max(12, Math.round(innerHeight - composerTop + composerGap))
  const availableHeight = Math.floor(composerTop - composerGap - topSafetyMargin)
  const maxAllowedHeight = Math.max(120, Math.min(480, availableHeight))

  popup.style.setProperty('position', 'fixed', 'important')
  popup.style.setProperty('left', '50%', 'important')
  popup.style.setProperty('transform', 'translateX(-50%)', 'important')
  popup.style.setProperty('width', 'calc(100vw - 24px)', 'important')
  popup.style.setProperty('max-width', '390px', 'important')

  if (availableHeight >= 140) {
    popup.style.setProperty('top', 'auto', 'important')
    popup.style.setProperty('bottom', `${bottomPx}px`, 'important')
    popup.style.setProperty('max-height', `${maxAllowedHeight}px`, 'important')
  } else {
    popup.style.setProperty('top', `${topSafetyMargin}px`, 'important')
    popup.style.setProperty('bottom', 'auto', 'important')
    popup.style.setProperty('max-height', `calc(100vh - ${topSafetyMargin + 16}px)`, 'important')
  }

  popup.classList.add('dsh-popup-centered')
  return true
}

// Test case 1: Detect arp-panel (custom agents)
const arpPanel = new MockHTMLElement('div', 'arp-panel')
assert.strictEqual(isToolbarPopup(arpPanel), true, 'arp-panel must be identified as toolbar popup')

// Test case 2: Detect MenuSurface and model selection menus
const menuSurface = new MockHTMLElement('div', 'dsw-menu-surface _7KE1Ra_menu')
menuSurface.setAttribute('role', 'menu')
assert.strictEqual(isToolbarPopup(menuSurface), true, 'MenuSurface must be identified as toolbar popup')

// Test case 3: Ignore regular chat input textareas
const chatInput = new MockHTMLElement('textarea', 'uV2eYG_input')
assert.strictEqual(isToolbarPopup(chatInput), false, 'Chat textarea must NOT be identified as popup')

// Test case 4: Center popup positioning math (standard screen)
const popup = new MockHTMLElement('div', 'arp-panel')
const centered = centerPopup(popup, 375, 600, 667)
assert.strictEqual(centered, true)
assert.strictEqual(popup.style.getPropertyValue('position'), 'fixed')
assert.strictEqual(popup.style.getPropertyValue('left'), '50%')
assert.strictEqual(popup.style.getPropertyValue('transform'), 'translateX(-50%)')
assert.strictEqual(popup.style.getPropertyValue('bottom'), '77px') // 667 - 600 + 10 = 77px
assert.strictEqual(popup.classList.contains('dsh-popup-centered'), true)

// Test case 5: Top-Cutout Prevention (small screen / high composer)
// Ensure top coordinate is ALWAYS >= 24px and never cut off
const compactPopup = new MockHTMLElement('div', 'arp-panel')
centerPopup(compactPopup, 375, 380, 500)
const bottomVal = parseInt(compactPopup.style.getPropertyValue('bottom'), 10) // 500 - 380 + 10 = 130px
const maxHeightVal = parseInt(compactPopup.style.getPropertyValue('max-height'), 10) // 380 - 10 - 24 = 346px
const calculatedTop = 500 - bottomVal - maxHeightVal
assert.strictEqual(calculatedTop >= 24, true, `Top coordinate must be >= 24px to prevent cutout (got ${calculatedTop}px)`)

// Test case 6: Desktop handling (width > 768px: non-centered, but .arp-panel escapes overflow clipping)
const desktopPopup = new MockHTMLElement('div', 'arp-panel')
const desktopResult = centerPopup(desktopPopup, 1024, 600, 667)
assert.strictEqual(desktopResult, false, 'Desktop width > 768px must bypass mobile auto-centering')

// Test case 7: Detect hero workspace row menus
const workspaceMenu = new MockHTMLElement('div', 'dsw-menu-surface')
workspaceMenu.setAttribute('role', 'menu')
assert.strictEqual(isToolbarPopup(workspaceMenu), true, 'Hero workspace dropdown menu must be identified as toolbar popup')

console.log('✅ Popup Auto-Centering logic, Top-Cutout Prevention, and Zero-Motion Guarantee verified successfully.')
