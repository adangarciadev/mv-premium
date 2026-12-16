import index from './mercadona-index.json'
import { isFoodProduct } from './mercadona'
import { DAY, readCatalog, saveCatalog, type Snapshot } from './mercadona-cache'

export type CatalogItem = [id: string, slug: string]

let loading: Promise<CatalogItem[]> | undefined
let retryAfter = 0

export function readSitemap(xml: string): CatalogItem[] {
	const items = new Map<string, string>()
	if (!/<urlset\b/.test(xml) || !/<\/urlset>\s*$/.test(xml)) throw new Error('Catálogo incompleto.')
	for (const match of xml.matchAll(/<loc>\s*https:\/\/tienda\.mercadona\.es\/product\/(\d+(?:\.\d+)?)\/([a-z0-9-]+)\/?\s*<\/loc>/gi)) {
		items.set(match[1], match[2])
	}
	if (!items.size) throw new Error('Catálogo vacío.')
	return [...items]
}

// The sitemap contains no categories. Ship only the classification IDs so users
// need one sitemap instead of visiting all 152 shelves. Check new IDs in small
// batches, never exposing unverified rows or storing their full product details.
async function foodSnapshot(rows: CatalogItem[], previous?: Snapshot): Promise<Snapshot> {
	const food = new Set(index.food)
	const other = new Set(index.other)
	const excluded: Record<string, number> = {}
	const current = new Set(rows.map(([id]) => id))
	for (const [id] of previous?.items ?? []) if (!other.has(id)) food.add(id)
	for (const [id, until] of Object.entries(previous?.excluded ?? {})) {
		if (current.has(id) && !food.has(id) && until > Date.now()) excluded[id] = until
	}
	const queue = rows.filter(([id]) => !food.has(id) && !other.has(id) && !excluded[id]).slice(0, 12)
	const signal = AbortSignal.timeout(2500)
	async function classify() {
		while (queue.length && !signal.aborted) {
			const [id] = queue.shift()!
			try {
				const response = await fetch(`https://tienda.mercadona.es/api/products/${id}/`, {
					credentials: 'omit', redirect: 'error', signal,
				})
				if (response.status === 404) excluded[id] = Date.now() + 7 * DAY
				if (!response.ok) continue
				const raw = await response.json()
				if (raw.id !== id) continue
				if (isFoodProduct(raw)) food.add(id)
				else excluded[id] = Date.now() + 30 * DAY
			} catch {
				// Retry unverified products on a future refresh.
				return
			}
		}
	}
	await Promise.all([classify(), classify(), classify()])
	const items = rows.filter(([id]) => food.has(id))
	if (!items.length) throw new Error('Catálogo de alimentación vacío.')
	return { updatedAt: Date.now(), items, excluded }
}

async function loadCatalog(): Promise<CatalogItem[]> {
	const stored = await readCatalog()
	if (stored?.items.length && (Date.now() - stored.updatedAt < DAY || Date.now() < retryAfter)) return stored.items
	try {
		const response = await fetch('https://tienda.mercadona.es/sitemap.xml', {
			credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(15000),
		})
		if (!response.ok) throw new Error('No se pudo descargar el catálogo.')
		const next = await foodSnapshot(readSitemap(await response.text()), stored)
		await saveCatalog(next)
		retryAfter = 0
		return next.items
	} catch (error) {
		if (!stored?.items.length) throw error
		retryAfter = Date.now() + 5 * 60 * 1000
		return stored.items
	}
}

export function getMercadonaCatalog(): Promise<CatalogItem[]> {
	loading ??= loadCatalog().finally(() => { loading = undefined })
	return loading
}
