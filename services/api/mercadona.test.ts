import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { fetchMercadonaProduct, isFoodProduct, parseMercadonaProduct } from './mercadona'
import { groupAllergens, productMeta } from '@/features/mercadona-embeds/presentation'

const id = '83202.1'
const product = {
	id, display_name: 'Barra de pan', categories: [{ id: 5, categories: [{ id: 59 }] }],
	nutrition_information: { ingredients: 'Harina de <strong>trigo</strong>.', allergens: ' <strong>x99</strong>.' },
	price_instructions: { unit_price: '0.50', reference_price: '2.000', reference_format: 'kg' },
	photos: [{ perspective: 9, zoom: 'https://prod-mercadona.imgix.net/images/pan.jpeg' }],
}

describe('fichas de Mercadona', () => {

	it('preserva el ID con punto, la unidad de referencia y la foto de etiqueta', () => {
		expect(parseMercadonaProduct(product, id)).toMatchObject({
			id, price: 0.50, referencePrice: 2, referenceUnit: 'kg',
			ingredients: 'Harina de trigo.', allergens: null, photos: [{ label: true }],
		})
	})

	it('permite fichas sin precio ni etiqueta y omite fotos de otros orígenes', () => {
		expect(parseMercadonaProduct({ id, display_name: 'Pan', photos: [{ zoom: 'https://example.org/a.jpg' }] }, id))
			.toMatchObject({ price: null, referencePrice: null, photos: [], ingredients: null })
	})

	it('presenta los avisos explícitos conservando el texto original y la marca del título', () => {
		const ficha = parseMercadonaProduct({ ...product, display_name: 'Pan Hacendado', brand: 'Hacendado',
			packaging: 'Bolsa', nutrition_information: { ingredients: 'Harina de <strong>trigo</strong>.',
				allergens: 'Contiene trigo. Puede contener soja. Puede contener mostaza.' },
			details: { storage_instructions: 'Conservar en lugar seco.' } }, id)
		expect(productMeta(ficha)).toBe('Bolsa')
		expect(ficha.ingredients).toBe('Harina de trigo.')
		expect(ficha.allergens).toBe('Contiene trigo. Puede contener soja. Puede contener mostaza.')
		expect(ficha.labelDetails).toEqual([{ heading: 'Conservación', value: 'Conservar en lugar seco.' }])
		expect(groupAllergens(ficha.allergens!)).toEqual([
			{ heading: 'Contiene', names: ['trigo'], codes: [] },
			{ heading: 'Puede contener', names: ['soja', 'mostaza'], codes: [] },
		])
		const mixed = 'Puede contener soja y contiene trigo.'
		expect(groupAllergens(mixed)).toBeNull()
	})

	it('comparte peticiones simultáneas, guarda la ficha y vuelve a consultarla al caducar', async () => {
		const request = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json(product))
		try {
			const [first, second] = await Promise.all([fetchMercadonaProduct(id), fetchMercadonaProduct(id)])
			expect(first).toEqual(second)
			expect(request).toHaveBeenCalledTimes(1)
			expect(request).toHaveBeenCalledWith('https://tienda.mercadona.es/api/products/83202.1/', expect.objectContaining({ credentials: 'omit' }))
			expect(await fetchMercadonaProduct(id)).toEqual(first)
			expect(request).toHaveBeenCalledTimes(1)
			vi.useFakeTimers({ toFake: ['Date'] })
			vi.setSystemTime(Date.now() + 86400001)
			await fetchMercadonaProduct(id)
			expect(request).toHaveBeenCalledTimes(2)
		} finally { request.mockRestore() }
	})

	it('rechaza un ID que no corresponde al producto o que no sea un identificador', async () => {
		expect(() => parseMercadonaProduct(product, '3682')).toThrow()
		await expect(fetchMercadonaProduct('../categories')).rejects.toThrow()
	})
})

it('acepta alimentación infantil y bebidas, excluye velas, cosméticos, mascotas y categorías desconocidas', () => {
	const classified = (id: number, shelf: number) => isFoodProduct({ categories: [{ id, categories: [{ id: shelf }] }] })
	expect(classified(24, 216)).toBe(true)
	expect(classified(24, 218)).toBe(false)
	expect(classified(18, 123)).toBe(true)
	expect(classified(5, 71)).toBe(false)
	expect(classified(5, 68)).toBe(true)
	expect(classified(25, 100)).toBe(false)
	expect(classified(20, 100)).toBe(false)
	expect(classified(26, 100)).toBe(false)
	expect(isFoodProduct({})).toBe(false)
})

it('no descarga las fichas de productos excluidos del índice', async () => {
	const fetch = vi.spyOn(globalThis, 'fetch')
	try {
		expect(await fetchMercadonaProduct('11489')).toBeNull()
		expect(fetch).not.toHaveBeenCalled()
	} finally { fetch.mockRestore() }
})
