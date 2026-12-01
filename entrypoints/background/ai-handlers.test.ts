import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockOnMessage = vi.hoisted(() => vi.fn())
const mockSettingsGetValue = vi.hoisted(() => vi.fn())

vi.mock('@/lib/messaging', () => ({
	onMessage: mockOnMessage,
}))

vi.mock('#imports', () => ({
	storage: {
		defineItem: vi.fn(() => ({
			getValue: mockSettingsGetValue,
		})),
	},
}))

import { setupGeminiHandler } from './ai-handlers'

type GenerateGeminiHandler = (message: {
	data: {
		model: string
		history?: { role: 'user' | 'model'; parts: { text: string }[] }[]
		prompt?: string
	}
}) => Promise<unknown>
type TestGeminiConnectionHandler = () => Promise<unknown>

describe('setupGeminiHandler', () => {
	const handlers = new Map<string, unknown>()

	beforeEach(() => {
		handlers.clear()
		mockOnMessage.mockReset()
		mockOnMessage.mockImplementation((name: string, handler: unknown) => {
			handlers.set(name, handler)
		})
		mockSettingsGetValue.mockReset()
		vi.restoreAllMocks()
	})

	it('reads the stored key and calls Gemini with the key from the background context', async () => {
		mockSettingsGetValue.mockResolvedValue(JSON.stringify({ state: { geminiApiKey: 'test-gemini-key' } }))
		const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
			Response.json({
				candidates: [
					{
						content: {
							parts: [{ text: 'Respuesta generada' }],
						},
					},
				],
			})
		)

		setupGeminiHandler()
		const handler = handlers.get('generateGemini') as GenerateGeminiHandler | undefined

		const result = await handler?.({
			data: {
				model: 'gemini-3.5-flash-lite',
				history: [{ role: 'user', parts: [{ text: 'Resume esto' }] }],
			},
		})

		expect(result).toEqual({
			success: true,
			text: 'Respuesta generada',
			modelUsed: 'gemini-3.5-flash-lite',
		})
		expect(fetchMock).toHaveBeenCalledWith(
			'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=test-gemini-key',
			expect.objectContaining({
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
			})
		)
	})

	it('falls back from an unavailable Hydrogen and returns only the visible Flash-Lite output', async () => {
		mockSettingsGetValue.mockResolvedValue(JSON.stringify({ state: { geminiApiKey: 'test-key' } }))
		const fetchMock = vi.spyOn(globalThis, 'fetch')
			.mockResolvedValueOnce(Response.json({ error: {} }, { status: 503 }))
			.mockResolvedValueOnce(Response.json({
				candidates: [{ content: { parts: [{ thought: true, text: 'thinking' }, { text: 'uno' }, { text: ' dos' }] } }],
			}))
		setupGeminiHandler()
		const handler = handlers.get('generateGemini') as GenerateGeminiHandler
		expect(await handler({ data: { model: 'gemini-4-hydrogen', prompt: 'Resumen' } })).toEqual({
			success: true, text: 'uno dos', modelUsed: 'gemini-3.5-flash-lite',
		})
		expect(fetchMock).toHaveBeenCalledTimes(2)
	})

	it('returns a safe error when no Gemini key is configured', async () => {
		mockSettingsGetValue.mockResolvedValue(JSON.stringify({ state: { geminiApiKey: '' } }))
		const fetchMock = vi.spyOn(globalThis, 'fetch')

		setupGeminiHandler()
		const handler = handlers.get('generateGemini') as GenerateGeminiHandler | undefined

		const result = await handler?.({
			data: {
				model: 'gemini-3.5-flash-lite',
				prompt: 'Resume esto',
			},
		})

		expect(result).toEqual({
			success: false,
			error: 'Configura una API key de Gemini antes de usar IA.',
		})
		expect(fetchMock).not.toHaveBeenCalled()
	})

	it('returns available Gemini model IDs from a mocked models response', async () => {
		mockSettingsGetValue.mockResolvedValue(JSON.stringify({ state: { geminiApiKey: 'test-gemini-key' } }))
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(
			Response.json({
				models: [
					{ name: 'models/gemini-3.5-flash-lite' },
					{ name: 'models/gemini-4-hydrogen' },
					{ name: 'models/embedding-001' },
				],
			})
		)

		setupGeminiHandler()
		const handler = handlers.get('testGeminiConnection') as TestGeminiConnectionHandler | undefined

		const result = await handler?.()

		expect(result).toEqual({
			success: true,
			message: 'Conexion correcta. 3 modelos disponibles (2 Gemini).',
			availableModelIds: ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'],
		})
	})
})
