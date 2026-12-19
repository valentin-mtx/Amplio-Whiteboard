// ESLint settings for Amplio (run through node tools/lint.cjs).
// The app's scripts in dist are classic scripts sharing one global scope, loaded in the order of dist/index.html:
// each one sees, as globals, what the others declare at top level (computed here, so the list never goes stale).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import js from '@eslint/js'
import globals from 'globals'
import * as espree from 'espree'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const html = fs.readFileSync(path.join(root, 'dist', 'index.html'), 'utf8')
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !f.startsWith('engine/'))
const names = node =>
  !node
    ? []
    : node.type === 'Identifier'
      ? [node.name]
      : node.type === 'ObjectPattern'
        ? node.properties.flatMap(p => names(p.value || p.argument))
        : node.type === 'ArrayPattern'
          ? node.elements.flatMap(names)
          : node.type === 'AssignmentPattern'
            ? names(node.left)
            : node.type === 'RestElement'
              ? names(node.argument)
              : []
const declared = Object.fromEntries(
  scripts.map(f => {
    const ast = espree.parse(fs.readFileSync(path.join(root, 'dist', f), 'utf8'), {
      ecmaVersion: 'latest',
      sourceType: 'script'
    })
    return [
      f,
      ast.body.flatMap(n =>
        n.type === 'VariableDeclaration'
          ? n.declarations.flatMap(d => names(d.id))
          : n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration'
            ? [n.id.name]
            : []
      )
    ]
  })
)
const shared = except =>
  Object.fromEntries(
    scripts
      .filter(f => f !== except)
      .flatMap(f => declared[f])
      .map(n => [n, 'writable'])
  )

const rules = {
  ...js.configs.recommended.rules,
  // Top-level names of a classic script are used by the other scripts: only local names are checked.
  'no-unused-vars': ['error', { vars: 'local', args: 'none', caughtErrors: 'none', ignoreRestSiblings: true }],
  // Control characters mark placeholders inside strings (LaTeX, formulas): intended.
  'no-control-regex': 'off',
  'no-empty': ['error', { allowEmptyCatch: true }]
}
export default [
  {
    basePath: root,
    ignores: [
      'dist/engine/**',
      'dist/pdf/**',
      '**/node_modules/**',
      'desktop/out/**',
      'sauvegardes/**',
      'release/**',
      'contenu_git/**'
    ]
  },
  ...scripts.map(f => ({
    basePath: root,
    files: ['dist/' + f],
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, ...shared(f), katex: 'readonly', amplioDesktop: 'readonly' }
    },
    rules
  })),
  {
    basePath: root,
    files: ['dist/sw.js'],
    languageOptions: { sourceType: 'script', globals: globals.serviceworker },
    rules
  },
  {
    basePath: root,
    files: ['**/*.cjs', 'desktop/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
    rules
  },
  { basePath: root, files: ['**/*.mjs'], languageOptions: { sourceType: 'module', globals: globals.node }, rules }
]
