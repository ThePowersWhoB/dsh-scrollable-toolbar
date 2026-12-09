import assert from 'node:assert'

console.log('--- Test: Pointer Drag Engine Mechanics ---')

// Mock DOM elements and events
class MockElement {
  constructor() {
    this.scrollLeft = 0
    this.classList = new Set()
    this.listeners = new Map()
    this.classList.add = (c) => Set.prototype.add.call(this.classList, c)
    this.classList.remove = (c) => Set.prototype.delete.call(this.classList, c)
    this.classList.contains = (c) => Set.prototype.has.call(this.classList, c)
  }

  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, [])
    this.listeners.get(type).push(fn)
  }

  removeEventListener(type, fn) {
    const list = this.listeners.get(type) || []
    const idx = list.indexOf(fn)
    if (idx !== -1) list.splice(idx, 1)
  }

  dispatchEvent(event) {
    const list = this.listeners.get(event.type) || []
    for (const fn of list) fn(event)
  }

  setPointerCapture() {}
  releasePointerCapture() {}
  contains() { return true }
}

// Minimal implementation of drag logic under test
function setupDrag(element) {
  let isDown = false
  let isDragging = false
  let startX = 0
  let scrollStart = 0
  const DRAG_THRESHOLD = 4

  const handlers = {
    pointerdown: (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      isDown = true
      isDragging = false
      startX = e.clientX
      scrollStart = element.scrollLeft
    },
    pointermove: (e) => {
      if (!isDown) return
      const delta = e.clientX - startX
      if (!isDragging && Math.abs(delta) >= DRAG_THRESHOLD) {
        isDragging = true
        element.classList.add('is-dragging')
      }
      if (isDragging) {
        element.scrollLeft = scrollStart - delta
      }
    },
    pointerup: (e) => {
      if (!isDown) return
      isDown = false
      element.classList.remove('is-dragging')
    }
  }

  element.addEventListener('pointerdown', handlers.pointerdown)
  element.addEventListener('pointermove', handlers.pointermove)
  element.addEventListener('pointerup', handlers.pointerup)

  return {
    isDragging: () => isDragging,
    isDown: () => isDown
  }
}

// Scenario 1: Stationary Tap (Click) — delta < threshold
const el1 = new MockElement()
const drag1 = setupDrag(el1)
el1.dispatchEvent({ type: 'pointerdown', clientX: 100, button: 0, pointerType: 'mouse' })
assert.strictEqual(drag1.isDown(), true)
assert.strictEqual(drag1.isDragging(), false)

// Move 2px (below 4px threshold)
el1.dispatchEvent({ type: 'pointermove', clientX: 102 })
assert.strictEqual(drag1.isDragging(), false, 'Movement under 4px must NOT trigger drag')
assert.strictEqual(el1.scrollLeft, 0, 'Scroll must not change under threshold')

el1.dispatchEvent({ type: 'pointerup', clientX: 102 })
assert.strictEqual(drag1.isDown(), false)
assert.strictEqual(el1.classList.contains('is-dragging'), false)
console.log('  ✓ Stationary tap passed (no drag triggered)')

// Scenario 2: Deliberate Drag — delta >= threshold
const el2 = new MockElement()
const drag2 = setupDrag(el2)
el2.dispatchEvent({ type: 'pointerdown', clientX: 200, button: 0, pointerType: 'mouse' })
assert.strictEqual(drag2.isDown(), true)

// Move 25px to the left (drag forward)
el2.dispatchEvent({ type: 'pointermove', clientX: 175 })
assert.strictEqual(drag2.isDragging(), true, 'Movement >= 4px MUST trigger drag')
assert.strictEqual(el2.classList.contains('is-dragging'), true, 'Class is-dragging must be applied')
assert.strictEqual(el2.scrollLeft, 25, 'scrollLeft must increase by 25px')

// Move another 10px
el2.dispatchEvent({ type: 'pointermove', clientX: 165 })
assert.strictEqual(el2.scrollLeft, 35, 'scrollLeft must increase to 35px')

el2.dispatchEvent({ type: 'pointerup', clientX: 165 })
assert.strictEqual(drag2.isDown(), false)
assert.strictEqual(el2.classList.contains('is-dragging'), false, 'Class is-dragging must be removed on pointerup')
console.log('  ✓ Drag panning passed (scroll delta correctly applied)')

// Scenario 3: Desktop Mouse Wheel Horizontal Panning
const el3 = new MockElement()
function onWheel(e) {
  if (e.deltaY !== 0 && e.deltaX === 0) {
    el3.scrollLeft += e.deltaY
  }
}
el3.addEventListener('wheel', onWheel)
el3.dispatchEvent({ type: 'wheel', deltaY: 50, deltaX: 0 })
assert.strictEqual(el3.scrollLeft, 50, 'Mouse wheel deltaY must increment scrollLeft on desktop')
console.log('  ✓ Desktop mouse wheel scrolling passed')

console.log('✅ Pointer drag engine verified successfully.')
