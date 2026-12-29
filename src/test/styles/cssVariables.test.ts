/// <reference types="node" />
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'

// Vitest doesn't process CSS (imports come back empty), so read the files directly.
const SRC = join(process.cwd(), 'src')

function cssFiles(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const path = join(dir, entry.name)
        if (entry.isDirectory()) return cssFiles(path)
        return entry.name.endsWith('.css') ? [path] : []
    })
}

const stylesheets = Object.fromEntries(cssFiles(SRC).map(path => [relative(SRC, path), readFileSync(path, 'utf8')]))

const defined = new Set(
    Object.values(stylesheets).flatMap(css => [...css.matchAll(/(--[\w-]+)\s*:/g)].map(match => match[1]))
)

describe('CSS variables', () => {
    it('reads the stylesheets', () => {
        expect(Object.keys(stylesheets).length).toBeGreaterThan(50)
        expect(stylesheets['index.css']).toContain('--bg-main')
    })

    it('only uses variables that are defined somewhere', () => {
        const undefinedUses: string[] = []

        for (const [file, css] of Object.entries(stylesheets)) {
            for (const match of css.matchAll(/var\(\s*(--[\w-]+)\s*(,[^)]*)?\)/g)) {
                const [, name, fallback] = match
                if (!defined.has(name) && !fallback) {
                    undefinedUses.push(`${file}: ${name}`)
                }
            }
        }

        expect([...new Set(undefinedUses)].sort()).toEqual([])
    })
})
