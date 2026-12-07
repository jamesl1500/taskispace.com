#!/usr/bin/env node
/**
 * Renders every email template.
 *
 *   npm run email:build
 *
 * - Writes browsable previews to .email-preview/<id>.html (+ .txt, gitignored).
 * - Writes the Supabase Auth templates to supabase/templates/ (committed; they keep
 *   Supabase's {{ .ConfirmationURL }} style tokens).
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { render } from '@react-email/render'
import { EMAILS } from '../lib/email/registry.tsx'

const root = process.cwd()
const previewDir = path.join(root, '.email-preview')
const templatesDir = path.join(root, 'supabase/templates')
rmSync(previewDir, { recursive: true, force: true })
mkdirSync(previewDir, { recursive: true })
mkdirSync(templatesDir, { recursive: true })

for (const email of EMAILS) {
  const html = await render(email.element)
  const text = await render(email.element, { plainText: true })
  writeFileSync(path.join(previewDir, `${email.id}.html`), html)
  writeFileSync(path.join(previewDir, `${email.id}.txt`), text)
  if (email.supabaseTemplate) {
    writeFileSync(path.join(templatesDir, email.supabaseTemplate), html)
  }
  console.log(`${email.supabaseTemplate ? 'auth' : 'app '}  ${email.id}`)
}

console.log(`\nPreviews: ${path.relative(root, previewDir)}/   Supabase templates: ${path.relative(root, templatesDir)}/`)
