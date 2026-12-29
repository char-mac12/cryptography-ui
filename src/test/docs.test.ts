/// <reference types="node" />
import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

// Keeps CONTRIBUTING.md honest: every file or folder it names must exist.
const ROOT = process.cwd()
const guide = readFileSync(join(ROOT, 'CONTRIBUTING.md'), 'utf8')

const SEARCH_ROOTS = ['', 'src', 'src/cryptography', 'src/data', 'src/components/pages/Shared', 'src/components/pages', 'src/components/pages/WorkshopPage', 'src/components/pages/WorkshopPage/WorkshopTool', 'src/components/pages/WorkshopPage/WorkshopTool/Tools', 'src/components/pages/AnalysisPage']

function exists(path: string) {
    return SEARCH_ROOTS.some(root => existsSync(join(ROOT, root, path)))
}

describe('CONTRIBUTING.md', () => {
    const paths = [...guide.matchAll(/`([\w./-]+\/[\w./-]*|[\w-]+\.(?:ts|tsx|css|md))`/g)]
        .map(match => match[1])
        .filter(path => !path.includes('X') && !path.includes('<'))

    it('names some paths', () => {
        expect(paths.length).toBeGreaterThan(15)
    })

    it.each(paths)('%s exists', path => {
        expect(exists(path)).toBe(true)
    })
})
