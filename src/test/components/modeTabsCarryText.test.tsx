import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Base64Tool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/EncodingTools/Base64Tool/Base64Tool'
import AsciiTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/EncodingTools/AsciiTool/AsciiTool'
import BinaryTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/EncodingTools/BinaryTool/BinaryTool'
import MorseTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/EncodingTools/MorseTool/MorseTool'
import NatoPhoneticTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/EncodingTools/NatoPhoneticTool/NatoPhoneticTool'
import PolybiusTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/EncodingTools/PolybiusTool/PolybiusTool'
import SemaphoreTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/EncodingTools/SemaphoreTool/SemaphoreTool'
import ColumnarTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/ColumnarTool/ColumnarTool'
import BookCipherTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/BookCipherTool/BookCipherTool'
import CaesarTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/CaesarTool/CaesarTool'

const TOOLS: Array<[string, () => React.ReactElement, string, string]> = [
    ['Base64', Base64Tool, 'Encode', 'Decode'],
    ['ASCII', AsciiTool, 'Encode', 'Decode'],
    ['Binary', BinaryTool, 'Encode', 'Decode'],
    ['Morse', MorseTool, 'Encode', 'Decode'],
    ['NATO phonetic', NatoPhoneticTool, 'Encode', 'Decode'],
    ['Polybius', PolybiusTool, 'Encode', 'Decode'],
    ['Semaphore', SemaphoreTool, 'Encode', 'Decode'],
    ['Columnar', ColumnarTool, 'Encrypt', 'Decrypt'],
    ['Book cipher', BookCipherTool, 'Encrypt', 'Decrypt'],
    ['Caesar (already right)', CaesarTool, 'Encrypt', 'Decrypt'],
]

describe('switching mode with the tabs carries the text over, like ⇄', () => {
    for (const [name, Tool, forward, back] of TOOLS) {
        it(name, () => {
            const { container } = render(<MemoryRouter><Tool /></MemoryRouter>)
            const boxes = () => Array.from(container.querySelectorAll('textarea'))
            fireEvent.change(boxes()[0], { target: { value: 'hello' } })
            const output = boxes()[1].value
            expect(output, 'tool produced output').not.toBe('')

            fireEvent.click(screen.getByRole('button', { name: back }))
            // The old output is now the input, and decoding it gives the text back.
            const inputBox = boxes().find(box => !box.readOnly)!
            expect(inputBox.value).toBe(output)
            expect(boxes().map(box => box.value).join(' ').toLowerCase()).toContain('hello')

            fireEvent.click(screen.getByRole('button', { name: forward }))
            expect(boxes().find(box => !box.readOnly)!.value.toLowerCase()).toContain('hello')
        })
    }
})
