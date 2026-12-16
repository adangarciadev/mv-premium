import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { IDBFactory } from 'fake-indexeddb'
import { getMercadonaCatalog, readSitemap } from './mercadona-catalog'
import { searchCatalog } from '@/features/mercadona-embeds/catalog-search'

vi.mock('./mercadona-index.json', () => ({ default: { food: ['3682', '83202.1'], other: ['11489'] } }))

const xml = `<?xml version="1.0"?><urlset>
	<url><loc>https://tienda.mercadona.es/product/3682/pechugas-enteras-pollo-bandeja</loc></url>
	<url><loc>https://tienda.mercadona.es/product/83202.1/barra-pan</loc></url>
	<url><loc>https://tienda.mercadona.es/product/11489/ambientador-electrico</loc></url>
	<url><loc>https://tienda.mercadona.es/product/83202.1/barra-pan</loc></url>
	<url><loc>https://tienda.mercadona.es/product//</loc></url>
	<url><loc>https://example.com/product/1/otro</loc></url>
</urlset>`

describe('índice local de Mercadona', () => {
	it('deduplica por ID, conserva las variantes y solo acepta enlaces de productos de la tienda', () => {
		expect(readSitemap(xml)).toEqual([
			['3682', 'pechugas-enteras-pollo-bandeja'], ['83202.1', 'barra-pan'], ['11489', 'ambientador-electrico'],
		])
	})
	it('descarta las respuestas incompletas y vacías antes de reemplazar el índice', () => {
		expect(() => readSitemap(xml.replace('</urlset>', ''))).toThrow()
		expect(() => readSitemap('<urlset></urlset>')).toThrow()
	})
	it('encuentra productos por prefijo en cualquier orden, tildes o ID con punto', () => {
		const items = readSitemap(xml)
		expect(searchCatalog(items, 'Pollo PECHUGA')[0][0]).toBe('3682')
		expect(searchCatalog(items, 'eléctrico amb')[0][0]).toBe('11489')
		expect(searchCatalog(items, '83202.1')[0][0]).toBe('83202.1')
		expect(searchCatalog(items, 'champú')).toEqual([])
	})
})

it('comparte descargas, actualiza al usarlo tras 24 h y conserva el último catálogo válido sin red', async () => {
	vi.useFakeTimers({ toFake: ['Date'] })
	const request = vi.spyOn(globalThis, 'fetch')
		.mockResolvedValueOnce(new Response(xml))
		.mockResolvedValueOnce(new Response(xml.replace(/barra-pan/g, 'barra-nueva')))
		.mockRejectedValueOnce(new Error('Sin conexión'))
	try {
		const [first, second] = await Promise.all([getMercadonaCatalog(), getMercadonaCatalog()])
		expect(first).toEqual(second)
		expect(first.map(([id]) => id)).toEqual(['3682', '83202.1'])
		vi.setSystemTime(Date.now() + 86399999)
		expect(await getMercadonaCatalog()).toEqual(first)
		expect(request).toHaveBeenCalledTimes(1)
		vi.setSystemTime(Date.now() + 1)
		const next = await getMercadonaCatalog()
		expect(next[1][1]).toBe('barra-nueva')
		expect(request).toHaveBeenCalledTimes(2)
		vi.setSystemTime(Date.now() + 86400000)
		expect(await getMercadonaCatalog()).toEqual(next)
		expect(await getMercadonaCatalog()).toEqual(next)
		expect(request).toHaveBeenCalledTimes(3)
	} finally { request.mockRestore() }
})

it('incorpora alimentos nuevos y no repite comprobaciones de artículos descartados en la siguiente actualización', async () => {
	vi.stubGlobal('indexedDB', new IDBFactory())
	vi.useFakeTimers({ toFake: ['Date'] })
	const updated = xml.replace('</urlset>', `
		<url><loc>https://tienda.mercadona.es/product/999990/nuevo-queso</loc></url>
		<url><loc>https://tienda.mercadona.es/product/999991/pienso-perro</loc></url>
		<url><loc>https://tienda.mercadona.es/product/999992/retirado</loc></url>
	</urlset>`)
	const request = vi.spyOn(globalThis, 'fetch').mockImplementation(async url => {
		if (String(url).endsWith('sitemap.xml')) return new Response(updated)
		const id = String(url).split('/').slice(-2)[0]
		if (id === '999992') return new Response('', { status: 404 })
		return Response.json({ id, categories: [{ id: id === '999990' ? 4 : 25, categories: [{ id: 56 }] }] })
	})
	try {
		const first = await getMercadonaCatalog()
		expect(first.map(([id]) => id)).toEqual(['3682', '83202.1', '999990'])
		expect(request).toHaveBeenCalledTimes(4)
		vi.setSystemTime(Date.now() + 86400000)
		expect(await getMercadonaCatalog()).toEqual(first)
		expect(request).toHaveBeenCalledTimes(5)
	} finally {
		vi.unstubAllGlobals()
		request.mockRestore()
	}
})
