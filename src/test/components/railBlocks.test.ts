import { describe, expect, it } from 'vitest'
import { columnsPerBlock } from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/RailFenceTool/RailFenceVisualisation/railBlocks'

describe('rail fence blocks', () => {
    it('fits whole zig-zags into the width', () => {
        // 3 rails: a zig-zag is 4 columns. 600px fits 15 cells, so 12.
        expect(columnsPerBlock(600, 3, 174)).toBe(12)
        expect(columnsPerBlock(600, 3, 174) % 4).toBe(0)
    })

    it('always shows at least one whole zig-zag, and never more columns than there are', () => {
        expect(columnsPerBlock(100, 6, 174)).toBe(10)
        expect(columnsPerBlock(2000, 3, 20)).toBe(20)
    })
})
