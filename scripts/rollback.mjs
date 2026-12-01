#!/usr/bin/env node
/**
 * Roll the plugin back to the checkpoint recorded before the composer UI
 * polish (annotation entry, file-editor bookmark, annotation cards).
 *
 * The plugin is loaded from this working directory by the DSH profile
 * (`link:` dependency), so restoring the files here and refreshing the Web page
 * is a complete rollback — no reinstall, no process restart.
 *
 *   node scripts/rollback.mjs                 # show the plan (no writes)
 *   node scripts/rollback.mjs --yes           # restore the checkpoint files
 *   node scripts/rollback.mjs --yes --tag v1 # restore another git revision
 *
 * The annotation store (`<DSH_HOME>/file-editor/annotations.json`) is never
 * touched: notes written by the new code remain readable, and legacy CRLF
 * records are still re-anchored by the old code as far as it can.
 */

import { execFileSync } from 'node:child_process'
import path from 'node:path'
import process from 'node:process'

/** The revision to fall back to, created before the composer UI polish. */
const DEFAULT_TAG = 'checkpoint/pre-ui-polish'

/** Files that make up the running plugin. */
const FILES = ['index.js', 'annotations.js', 'client.js', 'package.json']

const repoRoot = path.resolve(import.meta.dirname, '..')
const args = process.argv.slice(2)
const apply = args.includes('--yes')
const tagIndex = args.indexOf('--tag')
const tag = tagIndex >= 0 && typeof args[tagIndex + 1] === 'string' ? args[tagIndex + 1] : DEFAULT_TAG

/**
 * Run git in the repository and return its stdout.
 * @param {string[]} argv - git arguments.
 * @returns {string} trimmed stdout.
 */
function git(argv) {
  return execFileSync('git', ['-C', repoRoot, ...argv], { encoding: 'utf8' }).trim()
}

let commit
try {
  commit = git(['rev-parse', '--verify', `${tag}^{commit}`])
} catch {
  console.error(`rollback: git revision not found: ${tag}`)
  console.error('rollback: run `git tag` and pass a revision with --tag <revision>')
  process.exit(1)
}

const changed = git(['status', '--porcelain', '--', ...FILES])
if (!apply) {
  console.log(`rollback: would restore ${FILES.join(', ')} from ${tag} (${commit})`)
  if (changed !== '') {
    console.log('rollback: the working tree has changes in those files; they would be overwritten:')
    console.log(changed)
  }
  console.log('rollback: run `node scripts/rollback.mjs --yes` to apply, then refresh the Web page (F5).')
  process.exit(0)
}

git(['checkout', tag, '--', ...FILES])
console.log(`rollback: restored ${FILES.join(', ')} from ${tag} (${commit})`)
console.log('rollback: refresh the Web page (F5). If package.json changed, run `pnpm install` once.')
