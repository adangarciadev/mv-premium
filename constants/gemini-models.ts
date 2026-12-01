export const GEMINI_MODEL_IDS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'] as const
export type GeminiModel = (typeof GEMINI_MODEL_IDS)[number]
export const DEFAULT_AI_MODEL = GEMINI_MODEL_IDS[0]

const labels: Record<GeminiModel, { label: string; description: string }> = {
	'gemini-3.5-flash-lite': { label: 'Gemini 3.5 Flash-Lite', description: 'Recomendado para resúmenes rápidos' },
	'gemini-4-hydrogen': { label: 'Gemini 4 Hydrogen', description: 'Alternativa para análisis detallados' },
}

export function getAvailableModels() {
	return GEMINI_MODEL_IDS.map(value => ({ value, ...labels[value] }))
}

export function resolveGeminiModel(value: unknown): GeminiModel {
	return GEMINI_MODEL_IDS.find(model => model === value) ?? DEFAULT_AI_MODEL
}

export function migrateLegacyGeminiModel(value: unknown): unknown {
	return value === 'gemini-3-flash-preview' || value === 'gemini-2.5-flash' || value === 'gemini-2.5-flash-lite'
		? DEFAULT_AI_MODEL
		: value
}
