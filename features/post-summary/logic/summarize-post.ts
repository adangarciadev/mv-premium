/**
 * Post Summarization Logic
 *
 * Uses Gemini to summarize individual post content.
 */

import { buildPostPrompt } from '@/features/thread-summarizer/logic/prompt-builder'
import { getAIService } from '@/services/ai/gemini-service'
import { parseAIJsonResponse } from '@/services/ai/shared'
import { logger } from '@/lib/logger'
import { cleanPostContent } from '@/features/thread-summarizer/logic/clean-post-content'

// Minimum characters for a post to be "long enough" to summarize
const MIN_POST_LENGTH = 150

// Funny messages for short posts (Spanish)
const SHORT_POST_MESSAGES = [
	'¿Resumir esto? Hasta mi loro lo lee en 2 segundos 🦜',
	'Esto es más corto que la paciencia de un mod 😅',
	'Post más escueto que las instrucciones de IKEA',
	'Ni ChatGPT puede resumir menos esto',
	'TL;DR: Ya era TL;DR de por sí',
	'¿Resumen? Bro, son 3 palabras',
	'Esto ya es un haiku, imposible acortar más',
	'Mi abuela resume más largo los buenos días',
	'¿Resumir? Literalmente puedes leerlo en lo que pestañeas 👀',
	'Error 404: Contenido suficiente no encontrado',
]

/**
 * Validates if a post contains enough text content to generate a meaningful summary.
 * @param text - The raw text content of the post
 */
export function isPostLongEnough(text: string): boolean {
	const cleanText = text.trim().replace(/\s+/g, ' ')
	return cleanText.length >= MIN_POST_LENGTH
}

/**
 * Selects a random witty message to display when a post is too short to summarize.
 */
export function getShortPostMessage(): string {
	const randomIndex = Math.floor(Math.random() * SHORT_POST_MESSAGES.length)
	return SHORT_POST_MESSAGES[randomIndex]
}

/**
 * Extracts and cleans text from a post element, removing quotes, spoilers, and code blocks.
 * Keeps spoiler content visible (removes only trigger links).
 * @param postBody - The post body DOM element
 */
export function extractPostText(postBody: Element): string {
	return cleanPostContent(postBody, { keepSpoilers: true, removeCodeBlocks: true })
}

interface PostSummaryResult {
	summary: string
	tone: string
}

/**
 * Requests an AI-generated summary of the provided text.
 * @param text - The cleaned post content
 * @returns A structured summary object
 */
export async function summarizePost(text: string): Promise<PostSummaryResult> {
	const aiService = await getAIService()

	if (!aiService) {
		throw new Error('IA no configurada. Ve a Ajustes > Inteligencia Artificial.')
	}

	const prompt = buildPostPrompt(text)

	try {
		const rawResponse = await aiService.generate(prompt)
		const result = parseAIJsonResponse<{ summary?: string; tone?: string }>(rawResponse)

		return {
			summary: result.summary || 'No se pudo generar el resumen.',
			tone: result.tone || 'Neutro',
		}
	} catch (e) {
		logger.error('Error parsing summary JSON:', e)
		return {
			summary: 'Error al procesar la respuesta de la IA.',
			tone: 'Error',
		}
	}
}
