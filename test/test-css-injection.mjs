import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const srcPath = path.resolve(__dirname, '..', 'src', 'client', 'index.ts')

console.log('--- Test: CSS Responsive & Layout Rules ---')

assert.ok(fs.existsSync(srcPath), 'src/client/index.ts must exist')
const src = fs.readFileSync(srcPath, 'utf8')

// 1. Verify media query gating (must target <= 768px for mobile)
assert.ok(src.includes('@media (max-width: 768px)'), 'CSS must be gated behind @media (max-width: 768px)')

// 2. Verify horizontal single-row flex rules
assert.ok(src.includes('flex-wrap: nowrap !important;'), 'Must enforce nowrap')
assert.ok(src.includes('overflow-x: auto !important;'), 'Must allow horizontal scrolling')
assert.ok(src.includes('overflow-y: hidden !important;'), 'Must hide vertical overflow')

// 3. Verify scrollbar hiding
assert.ok(src.includes('scrollbar-width: none !important;'), 'Must hide Firefox scrollbar')
assert.ok(src.includes('::-webkit-scrollbar'), 'Must hide WebKit scrollbar')
assert.ok(src.includes('-ms-overflow-style: none !important;'), 'Must hide IE/Edge scrollbar')

// 4. Verify touch momentum and interaction
assert.ok(src.includes('-webkit-overflow-scrolling: touch !important;'), 'Must enable iOS touch momentum')
assert.ok(src.includes('cursor: grab'), 'Must provide grab cursor')
assert.ok(src.includes('cursor: grabbing !important;'), 'Must provide grabbing cursor')

// 5. Verify column and button isolation
assert.ok(src.includes('flex: 0 0 auto !important;'), 'Must prevent button shrinking')
assert.ok(src.includes('white-space: nowrap !important;'), 'Must prevent label wrapping')

// 6. Verify wildcard selector coverage
assert.ok(src.includes('[class*="_row"]'), 'Must target _row container')
assert.ok(src.includes('[class*="_tools"]'), 'Must target _tools container')
assert.ok(src.includes('[class*="_trailing"]'), 'Must target _trailing container')
assert.ok(src.includes('[class*="_modes"]'), 'Must target _modes container')
assert.ok(src.includes('[class*="_standardControls"]'), 'Must target _standardControls container')
assert.ok(src.includes('dsh-scrollable-toolbar-active'), 'Must target explicit active class')

// 7. Verify Hero Workspace Row controls (Mobile Only)
assert.ok(src.includes('[class*="_heroWorkspaceRow"]'), 'Must target _heroWorkspaceRow container')
assert.ok(src.includes('[class*="_workspaceRow"]'), 'Must target _workspaceRow container')
assert.ok(src.includes('dsh-hero-workspace-row-active'), 'Must target active hero workspace row class')
assert.ok(src.includes('[class*="_workspace"]'), 'Must target workspace chip')
assert.ok(src.includes('[class*="_menuAnchor"]'), 'Must target preset menu anchor')
assert.ok(src.includes('position: static !important;'), 'Must enforce position: static to eliminate textual overlap')
assert.ok(src.includes('margin-left: auto !important;'), 'Must stick preset dropdown to the right side with margin-left: auto')
assert.ok(src.includes('justify-content: space-between !important;'), 'Must distribute workspace and preset dropdowns across row')
assert.ok(src.includes('padding: 0 20px !important;'), 'Must enforce symmetrical 20px side clearance mirroring both edges')
assert.ok(src.includes('padding: 0 8px !important;'), 'Must enforce identical 0 8px button padding on both dropdown buttons')
assert.ok(src.includes('min-height: 34px !important;'), 'Must provide clearance for hero row')

console.log('✅ CSS rules and selectors validated successfully.')
