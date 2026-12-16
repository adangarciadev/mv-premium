import { parse } from 'node-html-parser'
import { z } from 'zod'
import index from './mercadona-index.json'
import { isFoodCategory } from './mercadona-food'
import { readProduct, saveProduct } from './mercadona-cache'

const text = z.string().nullish()
const amount = z.union([z.number(), z.string().regex(/^\d+(?:\.\d+)?$/)]).nullish()
const photo = z.object({ zoom: text, regular: text, thumbnail: text, perspective: z.number().nullish() })
const productSchema = z.object({
	id: z.string(),
	display_name: z.string().trim().min(1),
	brand: text,
	details: z.object({
		brand: text, counter_info: text, mandatory_mentions: text, usage_instructions: text,
		storage_instructions: text, danger_mentions: text,
	}).nullish(),
	packaging: text,
	thumbnail: text,
	photos: z.array(photo).nullish(),
	price_instructions: z.object({
		unit_price: amount, reference_price: amount, reference_format: text,
		unit_size: amount, size_format: text, approx_size: z.boolean().nullish(), total_units: amount, unit_name: text,
	}).nullish(),
	nutrition_information: z.object({ ingredients: text, allergens: text }).nullish(),
})

function photoUrl(value?: string | null) {
	if (!value) return null
	try {
		const url = new URL(value)
		return url.origin === 'https://prod-mercadona.imgix.net' && !url.username && !url.password ? url.href : null
	} catch { return null }
}

function labelText(html?: string | null) {
	if (!html) return null
	const value = parse(html.replace(/<\/(?:p|li)>|<br\s*\/?>/gi, ' ')).text.replace(/\s+/g, ' ').trim()
	return value && !/^x99\.?$/i.test(value) ? value : null
}

export function parseMercadonaProduct(raw: unknown, id: string) {
	const product = productSchema.parse(raw)
	if (product.id !== id) throw new Error('El producto recibido no coincide con el enlace.')
	const prices = product.price_instructions
	const photos = (product.photos ?? []).flatMap(photo => {
		const full = photoUrl(photo.zoom) ?? photoUrl(photo.regular) ?? photoUrl(photo.thumbnail)
		return full ? [{ full, preview: photoUrl(photo.thumbnail) ?? photoUrl(photo.regular) ?? full, label: photo.perspective === 9 }] : []
	})
	return {
		id, title: product.display_name, packaging: product.packaging, photos,
		brand: product.brand?.trim() || product.details?.brand?.trim() || null,
		unitCount: Number(prices?.total_units) || null, unitName: prices?.unit_name,
		labelDetails: [
			['Conservación', product.details?.storage_instructions],
			['Modo de empleo', product.details?.usage_instructions],
			['Menciones obligatorias', product.details?.mandatory_mentions],
			['Advertencias', product.details?.danger_mentions],
			['Información adicional', product.details?.counter_info],
		].flatMap(([heading, rawText]) => {
			const value = labelText(rawText)
			return value && heading ? [{ heading, value }] : []
		}),
		thumbnail: photoUrl(product.thumbnail) ?? photos[0]?.preview,
		price: prices?.unit_price == null ? null : Number(prices.unit_price),
		referencePrice: prices?.reference_price == null ? null : Number(prices.reference_price),
		referenceUnit: prices?.reference_format,
		size: prices?.unit_size == null ? null : Number(prices.unit_size),
		sizeUnit: prices?.size_format, approximate: prices?.approx_size === true,
		ingredients: labelText(product.nutrition_information?.ingredients),
		allergens: labelText(product.nutrition_information?.allergens),
	}
}

export type MercadonaProduct = ReturnType<typeof parseMercadonaProduct>
const pending = new Map<string, Promise<MercadonaProduct | null>>()

const classification = z.object({
	categories: z.array(z.object({
		id: z.number(),
		categories: z.array(z.object({ id: z.number() })),
	})),
})

export function isFoodProduct(raw: unknown) {
	const result = classification.safeParse(raw)
	return result.success && result.data.categories.some(department =>
		department.categories.some(shelf => isFoodCategory(department.id, shelf.id))
	)
}

async function loadProduct(id: string) {
	const cached = await readProduct(id)
	if (cached) return cached

	const response = await fetch(`https://tienda.mercadona.es/api/products/${id}/`, {
		credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(12000),
	})
	if (!response.ok) throw new Error('Ficha de Mercadona no disponible.')
	const raw = await response.json()
	if (!isFoodProduct(raw)) return null
	const product = parseMercadonaProduct(raw, id)
	await saveProduct(product)
	return product
}

export async function fetchMercadonaProduct(id: string) {
	if (typeof id !== 'string' || !/^\d+(?:\.\d+)?$/.test(id)) throw new Error('Identificador de producto no válido.')
	if (index.other.includes(id)) return null
	const existing = pending.get(id)
	if (existing) return existing
	const request = loadProduct(id).finally(() => pending.delete(id))
	pending.set(id, request)
	return request
}
