import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')

console.log('--- Test: Package Structure & Manifest ---')

// 1. package.json validation
const pkgPath = path.join(root, 'package.json')
assert.ok(fs.existsSync(pkgPath), 'package.json must exist')
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))

assert.strictEqual(pkg.name, 'dsh-scrollable-toolbar')
assert.strictEqual(pkg.type, 'module')
assert.ok(pkg.engines && pkg.engines.node, 'engines.node must be specified')
assert.ok(pkg.exports && pkg.exports['.'], 'Root export must be defined')
assert.ok(pkg.exports['./client'], './client export must be defined')
assert.ok(pkg.exports['./cordis.patch.yml'], './cordis.patch.yml export must be defined')
assert.ok(pkg.dsh && pkg.dsh.bundle && pkg.dsh.bundle.patch, 'dsh.bundle.patch must point to cordis.patch.yml')

// 2. cordis.patch.yml validation
const patchPath = path.join(root, 'cordis.patch.yml')
assert.ok(fs.existsSync(patchPath), 'cordis.patch.yml must exist')
const patchContent = fs.readFileSync(patchPath, 'utf8')
assert.ok(patchContent.includes('dsh-scrollable-toolbar'), 'cordis.patch.yml must declare dsh-scrollable-toolbar')

// 3. tsconfig & tsdown configs
assert.ok(fs.existsSync(path.join(root, 'tsconfig.json')), 'tsconfig.json must exist')
assert.ok(fs.existsSync(path.join(root, 'tsdown.config.ts')), 'tsdown.config.ts must exist')

// 4. Source entries
assert.ok(fs.existsSync(path.join(root, 'src', 'index.ts')), 'src/index.ts must exist')
assert.ok(fs.existsSync(path.join(root, 'src', 'client', 'index.ts')), 'src/client/index.ts must exist')

// 5. Documentation
assert.ok(fs.existsSync(path.join(root, '100_master_prd.md')), '100_master_prd.md must exist')
assert.ok(fs.existsSync(path.join(root, '.archify', 'architecture-dsh-scrollable-toolbar.html')), 'Architecture diagram must exist')

console.log('✅ Package structure and manifest verified successfully.')
