import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import CaesarTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/CaesarTool/CaesarTool'
import CaesarWheelPanel from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/CaesarTool/CaesarWheelPanel/CaesarWheelPanel'
import { catalog } from '../../data/catalog'

describe('Caesar cipher wheel', () => {
    it('lines each plain letter up with its shifted letter', () => {
        render(<CaesarWheelPanel shift={3} setShift={() => {}} mode="encrypt" text="" />)

        const wheel = screen.getByRole('img', { name: /cipher wheel/i })
        expect(wheel).toHaveAccessibleName(expect.stringContaining('A becomes D'))
        expect(screen.getByTestId('inner-ring')).toHaveStyle({ transform: 'rotate(-41.538deg)' })
    })

    it('rotates the inner ring with the buttons', () => {
        let shift = 3
        const { rerender } = render(<CaesarWheelPanel shift={shift} setShift={s => { shift = s }} mode="encrypt" text="" />)

        fireEvent.click(screen.getByRole('button', { name: /Shift \+1/ }))
        expect(shift).toBe(4)

        rerender(<CaesarWheelPanel shift={25} setShift={s => { shift = s }} mode="encrypt" text="" />)
        fireEvent.click(screen.getByRole('button', { name: /Shift \+1/ }))
        expect(shift).toBe(0)

        rerender(<CaesarWheelPanel shift={0} setShift={s => { shift = s }} mode="encrypt" text="" />)
        fireEvent.click(screen.getByRole('button', { name: /Shift −1/ }))
        expect(shift).toBe(25)
    })

    it('highlights the last letter typed and what it becomes', () => {
        render(<CaesarWheelPanel shift={3} setShift={() => {}} mode="encrypt" text="hello!" />)

        expect(screen.getByText(/O → R/)).toBeInTheDocument()
        expect(screen.getByTestId('outer-O')).toHaveClass('highlight')
        expect(screen.getByTestId('inner-R')).toHaveClass('highlight')
    })

    it('when decrypting, highlights the cipher letter and the plain letter it came from', () => {
        render(<CaesarWheelPanel shift={3} setShift={() => {}} mode="decrypt" text="KHOOR" />)

        expect(screen.getByText(/R → O/)).toBeInTheDocument()
        expect(screen.getByTestId('inner-R')).toHaveClass('highlight')
        expect(screen.getByTestId('outer-O')).toHaveClass('highlight')
    })

    it('is shown in the Caesar tool and follows the shift slider', () => {
        const { container } = render(<MemoryRouter><CaesarTool /></MemoryRouter>)
        fireEvent.change(container.querySelector('input[type="range"]')!, { target: { value: '7' } })

        const wheel = screen.getByRole('img', { name: /cipher wheel/i })
        expect(wheel).toHaveAccessibleName(expect.stringContaining('A becomes H'))

        fireEvent.click(within(container).getByRole('button', { name: /Shift \+1/ }))
        expect(container.querySelector('input[type="range"]')).toHaveValue('8')
    })

    it('marks Caesar as having a visualisation in the catalog', () => {
        expect(catalog.find(tool => tool.id === 'caesar')?.hasVisualisation).toBe(true)
    })
})
