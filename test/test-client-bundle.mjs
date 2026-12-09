import { pathToFileURL } from 'node:url'
import path from 'node:path'
import assert from 'node:assert'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const clientPath = path.resolve(__dirname, '..', 'lib', 'client.js')

console.log('--- Test: Client Bundle Load & Registration ---')

let registeredDef = null
globalThis.window = {
  __ModuleLoader__: {
    load: (def) => {
      registeredDef = def
    }
  }
}

// Import the bundle
await import(pathToFileURL(clientPath).href)

assert.ok(registeredDef, 'Bundle must call window.__ModuleLoader__.load')
assert.strictEqual(registeredDef.id, 'dsh-scrollable-toolbar', 'Bundle ID must match plugin name')
assert.strictEqual(typeof registeredDef.factory, 'function', 'Bundle factory must be a function')

// Execute the factory with mock require
const mockRequire = (id) => {
  throw new Error(`Unexpected require: ${id}`)
}
const exports = registeredDef.factory(mockRequire)

assert.ok(exports, 'Factory must return module exports')
assert.strictEqual(typeof exports.apply, 'function', 'Export must include apply function')
assert.ok(Array.isArray(exports.inject), 'Export must include inject array')
assert.ok(typeof exports.CSS_CONTENT === 'string', 'Export must include CSS_CONTENT string')

// Test mock ctx.effect
let effectRan = false
const mockCtx = {
  get: () => ({}),
  effect: (fn, label) => {
    effectRan = true
    const disposer = fn()
    assert.strictEqual(typeof disposer, 'function', 'Effect must return a cleanup function')
  }
}

exports.apply(mockCtx)
assert.strictEqual(effectRan, true, 'ctx.effect must be invoked during apply')

console.log('✅ Client bundle loaded and registered successfully.')
