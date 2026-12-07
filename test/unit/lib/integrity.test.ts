import { describe, it, expect } from 'vitest'
import { scanContent, MAX_LINE_LENGTH } from '../../../scripts/check-integrity.mjs'
import { GET } from '@/app/api/health/route'

describe('check-integrity', () => {
  it('accepts a normal config', () => {
    expect(scanContent('postcss.config.mjs', 'const config = {\n  plugins: {},\n};\nexport default config;\n')).toEqual([])
  })

  it('flags code hidden behind a wall of whitespace', () => {
    const hidden = 'export default config;' + ' '.repeat(MAX_LINE_LENGTH + 10) + "global['r']=require;"
    const findings = scanContent('postcss.config.mjs', hidden)
    expect(findings.length).toBeGreaterThanOrEqual(2)
    expect(findings.join('\n')).toMatch(/hidden payload/)
  })

  it('flags loader patterns even on short lines', () => {
    expect(scanContent('x.js', "global['m']=require('child_process')")).toHaveLength(1)
    expect(scanContent('x.js', 'eval(await fetchPayload())')).toHaveLength(1)
  })

  it('reports file and line numbers', () => {
    expect(scanContent('a.js', "ok\nglobal['r']=require")[0]).toMatch(/^a\.js:2 /)
  })
})

describe('GET /api/health', () => {
  it('reports ok and is never cached', async () => {
    const res = GET()
    expect(res.status).toBe(200)
    expect(res.headers.get('cache-control')).toBe('no-store')
    expect((await res.json()).status).toBe('ok')
  })
})
