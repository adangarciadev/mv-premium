import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { IDBFactory } from 'fake-indexeddb'
import { fetchMercadonaProduct, parseMercadonaProduct } from './mercadona'
import { DAY, readProduct, saveProduct } from './mercadona-cache'

describe('caché local de Mercadona', () => {
	beforeEach(() => {
		vi.stubGlobal('indexedDB', new IDBFactory())
		vi.useFakeTimers({ toFake: ['Date'] })
	})
	afterEach(() => {
		vi.restoreAllMocks()
		vi.unstubAllGlobals()
	})

	it('conserva las cien fichas más recientes y descarta las que exceden el límite', async () => {
		for (let n = 0; n <= 100; n++) {
			const id = String(n)
			await saveProduct(parseMercadonaProduct({ id, display_name: 'Pan' }, id))
			vi.setSystemTime(Date.now() + 1)
		}
		expect(await readProduct('0')).toBeUndefined()
		expect((await readProduct('1'))?.title).toBe('Pan')
		expect((await readProduct('100'))?.title).toBe('Pan')
		await saveProduct(parseMercadonaProduct({ id: '101', display_name: 'Ñ'.repeat(7000) }, '101'))
		expect(await readProduct('101')).toBeUndefined()
		vi.setSystemTime(Date.now() + DAY)
		expect(await readProduct('100')).toBeUndefined()
	})

	it('mantiene la consulta en línea si el navegador no permite persistir datos', async () => {
		vi.stubGlobal('indexedDB', undefined)
		vi.spyOn(console, 'warn').mockImplementation(() => {})
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ id: '1', display_name: 'Pan', categories: [{ id: 5, categories: [{ id: 59 }] }] }))
		expect((await fetchMercadonaProduct('1'))?.title).toBe('Pan')
	})
})
