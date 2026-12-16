import { storage } from '@wxt-dev/storage'
import { STORAGE_KEYS } from '@/constants'
import { logger } from '@/lib/logger'
import type { MercadonaProduct } from './mercadona'
import type { CatalogItem } from './mercadona-catalog'

export const DAY = 24 * 60 * 60 * 1000
const maxProducts = 100
const maxProductBytes = 12 * 1024
const maxCatalogBytes = 512 * 1024
export type Snapshot = { updatedAt: number; items: CatalogItem[]; excluded: Record<string, number> }
type Entry = { fetchedAt: number; product: MercadonaProduct }
let legacyCleared = false

// Keep rebuildable data out of storage.local. No open connections or catalog
// references are needed between requests, including on persistent Firefox pages.
function openCache(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open('mvp-mercadona', 3)
		request.onupgradeneeded = () => {
			const db = request.result
			// v1 stored the unfiltered catalog, which must never be shown in the food picker.
			if (db.objectStoreNames.contains('catalog')) db.deleteObjectStore('catalog')
			db.createObjectStore('catalog')
			if (db.objectStoreNames.contains('products')) db.deleteObjectStore('products')
			db.createObjectStore('products').createIndex('byDate', 'fetchedAt')
		}
		request.onblocked = () => {
			request.onsuccess = () => request.result.close()
			reject(new Error('Actualización de la caché bloqueada'))
		}
		request.onsuccess = () => {
			request.result.onversionchange = () => request.result.close()
			resolve(request.result)
		}
		request.onerror = () => reject(request.error)
	})
}

async function access<T>(
	name: 'catalog' | 'products',
	mode: IDBTransactionMode,
	run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T | undefined> {
	let db: IDBDatabase | undefined
	try {
		if (!legacyCleared) {
			legacyCleared = true
			void storage.removeItem(`local:${STORAGE_KEYS.MERCADONA_CACHE}`).catch(() => { legacyCleared = false })
		}
		db = await openCache()
		const tx = db.transaction(name, mode)
		return await new Promise<T>((resolve, reject) => {
			const request = run(tx.objectStore(name))
			tx.oncomplete = () => resolve(request.result)
			tx.onabort = () => reject(tx.error)
		})
	} catch (error) {
		logger.warn('Caché de Mercadona no disponible', error)
		return undefined
	} finally {
		db?.close()
	}
}

function fits(value: Snapshot | Entry, limit: number) {
	return new TextEncoder().encode(JSON.stringify(value)).byteLength <= limit
}

export function readCatalog() {
	return access<Snapshot>('catalog', 'readonly', store => store.get('current'))
}

export async function saveCatalog(data: Snapshot) {
	if (fits(data, maxCatalogBytes)) await access('catalog', 'readwrite', store => store.put(data, 'current'))
}

export async function readProduct(id: string) {
	const entry = await access<Entry>('products', 'readonly', store => store.get(id))
	if (entry?.product.id === id && Date.now() - entry.fetchedAt < DAY) return entry.product
}

export async function saveProduct(product: MercadonaProduct) {
	const entry = { product, fetchedAt: Date.now() }
	if (!fits(entry, maxProductBytes)) return
	await access('products', 'readwrite', store => {
		const write = store.put(entry, product.id)
		// Prune by timestamp in the same transaction. Read keys only, never the other labels.
		const byDate = store.index('byDate')
		const expired = byDate.getAllKeys(IDBKeyRange.upperBound(entry.fetchedAt - DAY))
		const fresh = byDate.getAllKeys(IDBKeyRange.lowerBound(entry.fetchedAt - DAY, true))
		expired.onsuccess = () => expired.result.forEach(key => store.delete(key))
		fresh.onsuccess = () => {
			const excess = fresh.result.length - maxProducts
			for (let i = 0; i < excess; i++) store.delete(fresh.result[i])
		}
		return write
	})
}
