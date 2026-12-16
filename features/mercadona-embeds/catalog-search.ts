import type { CatalogItem } from '@/services/api/mercadona-catalog'

// Keep the original query intact until the user explicitly accepts the suggestion.
export function withoutQuantity(query: string) {
	const simple = query.replace(/\b\d+(?:[.,]\d+)?\s*(?:kg|g|gr|ml|cl|l|litros?|gramos?|kilos?|uds?|unidad(?:es)?)\b\.?/gi, '')
	return simple === query ? '' : simple.trim().replace(/\s+/g, ' ')
}

export function searchCatalog(items: CatalogItem[], query: string) {
	const wordsInQuery = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]+/g) ?? []
	const terms = wordsInQuery.filter(word => !['de', 'del', 'la', 'el', 'en', 'y', 'con'].includes(word))
	if (!terms.length) return []
	const phrase = terms.join('-')
	const reference = query.trim()
	const matches: { item: CatalogItem; rank: number }[] = []
	for (const item of items) {
		const [id, slug] = item
		const words = slug.split('-')
		if (!terms.every(term => words.some(word => word.startsWith(term))) && id !== reference) continue
		const exact = terms.filter(term => words.includes(term)).length
		const rank = (id === reference ? 100 : 0) + (slug.startsWith(phrase) ? 10 : 0) + exact
		matches.push({ item, rank })
	}
	return matches.sort((a, b) => b.rank - a.rank || a.item[1].length - b.item[1].length).map(match => match.item)
}
