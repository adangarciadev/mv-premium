/**
 * Single-Page Thread Summarizer
 *
 * Summarizes the current page of a thread in one AI call.
 * Uses the same robustness patterns as the multi-page summarizer:
 * - Exponential-backoff retry on 429 / Rate Limit errors
 * - AI-powered JSON repair fallback on malformed responses
 * - Robust avatar hydration (exact-first, strict partial matching)
 */

import { THREAD_PAGE_INSTRUCTION } from './prompt-builder'
import { getAIService } from '@/services/ai/gemini-service'
import { logger } from '@/lib/logger'
import {
	extractAllPagePosts,
	getThreadTitle,
	getUniqueAuthors,
	formatPostsForPrompt,
	getCurrentPageNumber,
} from './extract-posts'
import {
	generateWithRetry,
	hydrateParticipantAvatars,
	parseJsonWithAIFallback,
	SUMMARY_JSON_STRUCTURE,
	isRateLimitError,
} from './summarizer-helpers'

// =============================================================================
// TYPES
// =============================================================================

export interface ThreadSummary {
	topic: string
	keyPoints: string[]
	participants: { name: string; contribution: string; avatarUrl?: string }[]
	status: string
	// Metadata
	title: string
	postsAnalyzed: number
	uniqueAuthors: number
	pageNumber: number
	generationMs?: number
	modelUsed?: string
	error?: string
}

type SummaryPayload = {
	topic: string
	keyPoints: string[]
	participants: { name: string; contribution: string }[]
	status: string
}

// =============================================================================
// MAIN FUNCTION
// =============================================================================

export async function summarizeCurrentThread(): Promise<ThreadSummary> {
	const title = getThreadTitle()
	const pageNumber = getCurrentPageNumber()
	const allPagePosts = extractAllPagePosts()

	if (allPagePosts.length === 0) {
		return createErrorSummary(title, pageNumber, 'No se detectaron posts en esta pagina.')
	}

	// Build avatar map from scraped posts
	const avatarMap = new Map<string, string>()
	allPagePosts.forEach(post => {
		if (post.avatarUrl && !avatarMap.has(post.author)) {
			avatarMap.set(post.author, post.avatarUrl)
		}
	})

	const uniqueAuthors = getUniqueAuthors(allPagePosts)
	const aiService = await getAIService()

	if (!aiService) {
		return createErrorSummary(
			title,
			pageNumber,
			'IA no configurada. Ve a Ajustes > Inteligencia Artificial.',
			allPagePosts.length,
			uniqueAuthors
		)
	}

	try {
		const formattedPosts = formatPostsForPrompt(allPagePosts)
		const pageInfo = pageNumber > 1 ? `(Pagina ${pageNumber} del hilo)` : '(Primera pagina del hilo)'

		const finalPrompt = `${THREAD_PAGE_INSTRUCTION}

---
TITULO DEL HILO: ${title} ${pageInfo}

POSTS DE ESTA PAGINA (${allPagePosts.length} posts):
${formattedPosts}`

		// Generate with retry on 429 errors
		const rawResponse = await generateWithRetry(aiService, finalPrompt)

		// Parse JSON with AI-powered repair fallback
		const parsedData = await parseJsonWithAIFallback<SummaryPayload>(
			rawResponse,
			aiService,
			'resumen de página',
			SUMMARY_JSON_STRUCTURE
		)

		// Hydrate participants with avatars (exact-first, then strict partial)
		const participantsWithAvatars = hydrateParticipantAvatars(parsedData.participants, avatarMap)

		return {
			...parsedData,
			participants: participantsWithAvatars,
			title,
			postsAnalyzed: allPagePosts.length,
			uniqueAuthors,
			pageNumber,
		}
	} catch (error) {
		logger.error('ThreadSummarizer error:', error)

		const errorMessage = error instanceof Error ? error.message : String(error)

		let userFriendlyError = 'Error al generar el resumen.'

		if (isRateLimitError(error)) {
			userFriendlyError =
				'Límite de velocidad excedido. Espera un momento e inténtalo de nuevo.'
		} else if (
			errorMessage.includes('400') ||
			errorMessage.includes('too large') ||
			errorMessage.includes('context length')
		) {
			userFriendlyError = 'Contenido demasiado largo para procesar.'
		} else if (errorMessage.includes('500') || errorMessage.includes('503')) {
			userFriendlyError = 'Error temporal del servidor. Inténtalo de nuevo.'
		}

		return createErrorSummary(title, pageNumber, userFriendlyError, allPagePosts.length, uniqueAuthors)
	}
}

// =============================================================================
// HELPERS
// =============================================================================

function createErrorSummary(title: string, pageNumber: number, error: string, posts = 0, authors = 0): ThreadSummary {
	return {
		topic: '',
		keyPoints: [],
		participants: [],
		status: '',
		title,
		postsAnalyzed: posts,
		uniqueAuthors: authors,
		pageNumber,
		error,
	}
}
