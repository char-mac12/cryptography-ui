import { describe, expect, it } from 'vitest'
import { formatTick, niceMax } from '../../components/pages/Shared/ChartAxis/niceMax'

describe('chart axis', () => {
    it('rounds the top up to a tidy number just above the data', () => {
        expect(niceMax(13.1)).toBe(15)
        expect(niceMax(0.068)).toBeCloseTo(0.08)
        expect(niceMax(97)).toBe(100)
        expect(niceMax(20)).toBe(20)
        expect(niceMax(0)).toBe(1)
    })

    it('labels ticks without needless decimals', () => {
        expect(formatTick(10)).toBe('10')
        expect(formatTick(7.5)).toBe('7.5')
        expect(formatTick(0.04)).toBe('0.04')
    })
})
