#!/usr/bin/env node
/**
 * Config integrity guard.
 *
 * Fails if tracked source/config files contain the hallmarks of a hidden-payload
 * supply-chain attack (see commit 3da190e): extremely long lines (code hidden
 * behind a wall of whitespace) or loader patterns such as `global['r']=require`.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export const MAX_LINE_LENGTH = 1000
export const SUSPICIOUS = [
  /global\s*\[\s*['"][^'"]+['"]\s*\]\s*=\s*require/,
  /\beval\s*\(\s*await\b/,
  /new\s+Function\s*\(\s*await\b/,
  /_\$_[0-9a-f]{4}/,
]
const CHECKED = /\.(?:[cm]?[jt]sx?|json|ya?ml|scss|css)$/
const SKIP = /(^|\/)(package-lock\.json|pnpm-lock\.yaml)$|^supabase\/(migrations|rls-policies)\/|\.sql$|^scripts\/check-integrity\.mjs$|^test\/unit\/lib\/integrity\.test\.ts$/ // the guard and its tests contain the patterns they detect

export function scanContent(path, content) {
  const findings = []
  content.split(/\r?\n/).forEach((line, i) => {
    if (line.length > MAX_LINE_LENGTH) {
      findings.push(`${path}:${i + 1} line is ${line.length} chars long (hidden payload?)`)
    }
    for (const re of SUSPICIOUS) {
      if (re.test(line)) findings.push(`${path}:${i + 1} matches suspicious pattern ${re}`)
    }
  })
  return findings
}

export function run() {
  const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
    .split('\n')
    .filter((f) => f && CHECKED.test(f) && !SKIP.test(f))

  const findings = files.flatMap((f) => {
    try {
      return scanContent(f, readFileSync(f, 'utf8'))
    } catch {
      return []
    }
  })

  if (findings.length) {
    console.error('Integrity check FAILED:\n' + findings.map((f) => `  - ${f}`).join('\n'))
    process.exit(1)
  }
  console.log(`Integrity check passed (${files.length} files scanned).`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run()
}
