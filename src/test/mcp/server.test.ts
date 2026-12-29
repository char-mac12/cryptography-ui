// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { createServer } from '../../mcp/server'
import { CIPHER_IDS, ENCODING_IDS, type CipherParams } from '../../mcp/operations'
import { encryptVigenere } from '../../cryptography/ciphers/vigenere'
import { encryptSubstitution, keywordAlphabet } from '../../cryptography/ciphers/substitution'
import { encryptHill } from '../../cryptography/ciphers/hill'

const LETTER = 'The cargo will come ashore at the northern cove on the first dark night after the full moon. Keep the lanterns covered until you hear three short whistles, then signal twice from the cliff path. Trust nobody from the village, and burn this letter as soon as you have read it.'
const LETTERS_ONLY = LETTER.toUpperCase().replace(/[^A-Z]/g, '')

let client: Client

beforeAll(async () => {
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
    await createServer().connect(serverTransport)
    client = new Client({ name: 'test', version: '1.0.0' })
    await client.connect(clientTransport)
})

afterAll(() => client.close())

async function call(name: string, args: Record<string, unknown>) {
    const result = await client.callTool({ name, arguments: args })
    const text = (result.content as { type: string; text: string }[])[0].text
    return { isError: result.isError === true, text, data: result.isError ? undefined : JSON.parse(text) }
}

/** Settings that work for each cipher. */
const SETTINGS: Record<string, CipherParams> = {
    caesar: { shift: 3 }, rot13: {}, atbash: {}, affine: { a: 5, b: 8 }, vigenere: { key: 'LEMON' },
    beaufort: { key: 'ORBIT' }, autokey: { key: 'QUEEN' }, 'keyword-substitution': { key: 'ZEBRAS' },
    'rail-fence': { rails: 3 }, scytale: { turns: 4 }, columnar: { key: 'TIGER' }, playfair: { key: 'MONARCHY' },
    'four-square': { key: 'EXAMPLE', key2: 'KEYWORD' }, bifid: { key: 'BGWKZ', period: 5 }, hill: { key: 'DDCF' },
    adfgvx: { key: 'PRIVACY' }, 'running-key': { key: 'It was the best of times, it was the worst of times, it was the age of wisdom' }, 'double-transposition': { key: 'ZEBRAS', key2: 'STRIPE' }, 'straddling-checkerboard': { key: 'SPY', key2: '1945' }, 'turning-grille': { key: 'FLEISSNER' }, 'jefferson-wheel': { key: '7 3 12 1 25 9', shift: 6 }, bacon: {}, enigma: { enigma: { rotors: ['II', 'IV', 'V'], positions: 'BLA', rings: 'BUL', plugboard: 'AV BS CG' } },
}

describe('MCP server', () => {
    it('offers the seven tools, all read-only', async () => {
        const { tools } = await client.listTools()
        expect(tools.map(tool => tool.name).sort()).toEqual(['analyse', 'crack', 'decode', 'decrypt', 'detect', 'encode', 'encrypt'])
        expect(tools.every(tool => tool.annotations?.readOnlyHint)).toBe(true)
    })

    it('has settings for every cipher in this test', () => {
        expect(Object.keys(SETTINGS).sort()).toEqual([...CIPHER_IDS].sort())
    })

    for (const cipher of CIPHER_IDS) {
        it(`${cipher}: decrypt undoes encrypt`, async () => {
            const plain = 'meet me by the old mill at midnight'
            const encrypted = await call('encrypt', { cipher, text: plain, ...SETTINGS[cipher] })
            expect(encrypted.isError, encrypted.text).toBe(false)
            expect(encrypted.data.result.replace(/[^A-Z]/gi, '').toUpperCase()).not.toBe('MEETMEBYTHEOLDMILLATMIDNIGHT')
            const decrypted = await call('decrypt', { cipher, text: encrypted.data.result, ...SETTINGS[cipher] })
            // Some ciphers drop spaces, pad or merge letters (Playfair: X between doubles, J→I).
            expect(decrypted.data.result.toUpperCase().replace(/[^A-Z]/g, '')).toMatch(/^MEETMEBYTHEOLDMIL+X?LATMIDNIGHT/)
        })
    }

    it('says which setting is missing, as a tool error', async () => {
        const result = await call('encrypt', { cipher: 'vigenere', text: 'hello' })
        expect(result.isError).toBe(true)
        expect(result.text).toBe('Vigenère needs "key".')
    })

    it('reports cipher errors, such as a Hill key that cannot be undone', async () => {
        const result = await call('encrypt', { cipher: 'hill', text: 'hello', key: 'AAAA' })
        expect(result.isError).toBe(true)
        expect(result.text).toMatch(/can't be undone/)
    })

    for (const encoding of ENCODING_IDS) {
        it(`${encoding}: decode undoes encode`, async () => {
            const encoded = await call('encode', { encoding, text: 'SOS AT DAWN' })
            const decoded = await call('decode', { encoding, text: encoded.data.result })
            expect(decoded.data.result.toUpperCase().replace(/[^A-Z]/g, '')).toBe('SOSATDAWN')
        })
    }

    it('rejects invalid Base64 clearly', async () => {
        expect((await call('decode', { encoding: 'base64', text: '@@@' })).text).toBe("That isn't valid Base64.")
    })

    it('analyses a Vigenère ciphertext down to its key length', async () => {
        const { data } = await call('analyse', { text: encryptVigenere(LETTER, 'LEMON') })
        expect(data.letterCount).toBe(LETTERS_ONLY.length)
        expect(data.indexOfCoincidence).toBeLessThan(0.055)
        const best = [...data.columnIcByKeyLength].sort((a, b) => b.ic - a.ic)[0]
        expect(best.keyLength % 5).toBe(0)
    })

    it('detects a Caesar cipher and gives a key the decrypt tool accepts', async () => {
        const { data } = await call('detect', { text: 'WKH TXLFN EURZQ IRA MXPSV RYHU WKH ODCB GRJ DQG UXQV DZDB IURP WKH IDUPHU' })
        expect(data.predictions[0].cipher).toBe('caesar')
        expect(data.predictions[0].keyParams).toEqual({ shift: 3 })
        expect(data.predictions[0].decryption).toMatch(/THE QUICK BROWN FOX/i)
    })

    it('cracks Caesar, ranking the right shift first', async () => {
        const { data } = await call('crack', { method: 'caesar', text: 'WKH TXLFN EURZQ IRA MXPSV RYHU WKH ODCB GRJ' })
        expect(data.candidates[0].keyParams).toEqual({ shift: 3 })
    })

    it('cracks Vigenère', async () => {
        const { data } = await call('crack', { method: 'vigenere', text: encryptVigenere(LETTER, 'LEMON') })
        expect(data.key).toBe('LEMON')
    })

    it('cracks a keyword substitution to a keyword that decrypts it', async () => {
        const ciphertext = encryptSubstitution(LETTER, keywordAlphabet('SMUGGLER'))
        const { data } = await call('crack', { method: 'substitution', text: ciphertext })
        const decrypted = await call('decrypt', { cipher: 'keyword-substitution', text: ciphertext, ...data.keyParams })
        expect(decrypted.data.result.toUpperCase().replace(/[^A-Z]/g, '')).toBe(LETTERS_ONLY)
    })

    it('cracks Hill from a known word', async () => {
        const { data } = await call('crack', { method: 'hill-known-word', text: encryptHill(LETTER, 'DDCF'), knownWord: 'lanterns' })
        expect(data.candidates[0].keyParams).toEqual({ key: 'DDCF' })
    })

    it('asks for the known word when it is missing', async () => {
        const result = await call('crack', { method: 'hill-known-word', text: encryptHill(LETTER, 'DDCF') })
        expect(result.isError).toBe(true)
        expect(result.text).toMatch(/needs "knownWord"/)
    })

    it('validates arguments against the schema', async () => {
        const result = await client.callTool({ name: 'encrypt', arguments: { cipher: 'not-a-cipher', text: 'x' } }).catch(error => ({ isError: true, content: [{ type: 'text', text: String(error) }] }))
        expect(result.isError).toBe(true)
    })
})
