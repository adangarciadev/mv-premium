import { useEffect, useRef, useState } from 'react'
import { sendMessage } from '@/lib/messaging'
import type { CatalogItem } from '@/services/api/mercadona-catalog'
import type { MercadonaProduct } from '@/services/api/mercadona'

export function useProductDetails(entries: CatalogItem[], basket: CatalogItem[], exclude: (id: string) => void) {
	const [products, setProducts] = useState<Record<string, MercadonaProduct | null>>({})
	const [retry, setRetry] = useState(0)
	const loaded = useRef(new Map<string, MercadonaProduct | null>())

	useEffect(() => {
		let live = true
		const keep = new Set([...entries, ...basket].map(([id]) => id))
		const queue = entries.filter(([id]) => !loaded.current.has(id))
		async function load() {
			while (live && queue.length) {
				const [id] = queue.shift()!
				const product = await sendMessage('fetchMercadonaProduct', { id }).catch(() => undefined)
				if (!live) break
				if (product === null) {
					exclude(id)
					continue
				}
				loaded.current.set(id, product ?? null)
				// Keep the selection and a small scroll buffer, not every product seen.
				for (const key of loaded.current.keys()) {
					if (loaded.current.size <= keep.size + 24) break
					if (!keep.has(key)) loaded.current.delete(key)
				}
				setProducts(Object.fromEntries(loaded.current))
			}
		}
		const timer = window.setTimeout(() => { void Promise.all(Array.from({ length: 3 }, load)) }, 160)
		return () => { live = false; clearTimeout(timer) }
	}, [entries, basket, retry, exclude])

	const unavailable = entries.filter(([id]) => products[id] === null)
	function retryDetails() {
		for (const [id] of unavailable) loaded.current.delete(id)
		setProducts(Object.fromEntries(loaded.current))
		setRetry(value => value + 1)
	}

	return { products, unavailable, retryDetails }
}
