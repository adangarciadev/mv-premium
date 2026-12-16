import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Search from 'lucide-react/dist/esm/icons/search'
import X from 'lucide-react/dist/esm/icons/x'
import Basket from 'lucide-react/dist/esm/icons/shopping-basket'
import Check from 'lucide-react/dist/esm/icons/check'
import Plus from 'lucide-react/dist/esm/icons/plus'
import CornerDownLeft from 'lucide-react/dist/esm/icons/corner-down-left'
import Package from 'lucide-react/dist/esm/icons/package'
import { linkCaption, productMeta, productPrice, referencePrice, slugTitle } from './presentation'
import { sendMessage } from '@/lib/messaging'
import { ShadowWrapper } from '@/components/shadow-wrapper'
import { mountFeatureWithBoundary, unmountFeature } from '@/lib/content-modules/utils/react-helpers'
import type { CatalogItem } from '@/services/api/mercadona-catalog'
import type { MercadonaProduct } from '@/services/api/mercadona'
import { searchCatalog, withoutQuantity } from './catalog-search'
import { MercadonaModal } from './modal'
import { useProductDetails } from './use-product-details'
import { ProductPreview } from './product-preview'

const hostId = 'mvp-mercadona-search'

export function openMercadonaSearch(textarea: HTMLTextAreaElement, insertText: (text: string) => void) {
	if (!textarea.isConnected || document.getElementById(hostId)) return
	const host = document.createElement('div')
	host.id = hostId
	document.body.append(host)
	const start = textarea.selectionStart, end = textarea.selectionEnd
	const close = () => {
		if (!host.isConnected) return
		unmountFeature(hostId)
		host.remove()
		if (textarea.isConnected) {
			textarea.focus({ preventScroll: true })
			textarea.setSelectionRange(start, end)
		}
	}
	mountFeatureWithBoundary(hostId, host, <ShadowWrapper><ProductSearch onClose={close} onInsert={links => {
		close()
		if (!textarea.isConnected) return
		const before = textarea.value.slice(0, start).split('\n').pop()
		const after = textarea.value.slice(end).split('\n', 1)[0]
		const inline = before?.trim() || after.trim()
		insertText(links.join(inline ? ', ' : '\n'))
	}} /></ShadowWrapper>, 'Insertar enlace de Mercadona')
}

const rowHeight = 76
const windowSize = 12

function visibleRows(list: HTMLElement) {
	// Allow for fractional scroll positions at non-integer browser zoom.
	return {
		start: Math.ceil((list.scrollTop - 0.5) / rowHeight),
		end: Math.floor((list.scrollTop + list.clientHeight + 0.5) / rowHeight) - 1,
	}
}

function revealRow(el: HTMLElement, index: number) {
	if (index < 0 || !el.clientHeight) return
	const { start, end } = visibleRows(el)
	if (index < start) el.scrollTop = index * rowHeight
	else if (index > end) el.scrollTop = (index + 1) * rowHeight - el.clientHeight
}

function productLink([id, slug]: CatalogItem, product: MercadonaProduct | null) {
	const url = `https://tienda.mercadona.es/product/${id}/${slug}`
	return product ? `[url=${url}]${linkCaption(product)}[/url]` : `[url]${url}[/url]`
}

function ProductSearch({ onClose, onInsert }: { onClose: () => void; onInsert: (links: string[]) => void }) {
	const [items, setItems] = useState<CatalogItem[] | null>(null)
	const [query, setQuery] = useState('')
	const [basket, setBasket] = useState<CatalogItem[]>([])
	const [lastQuery, setLastQuery] = useState('')
	const reviewing = !query.trim() && basket.length > 0
	const [first, setFirst] = useState(0)
	const [active, setActive] = useState(0)
	const [error, setError] = useState(false)
	const [attempt, setAttempt] = useState(0)
	const input = useRef<HTMLInputElement>(null)
	const list = useRef<HTMLDivElement>(null)
	const results = useMemo(() => searchCatalog(items ?? [], query), [items, query])
	const matches = reviewing ? basket : results
	const entries = useMemo(() => matches.slice(first, first + windowSize), [matches, first])
	const exclude = useCallback((id: string) => {
		setItems(old => old?.filter(([key]) => key !== id) ?? null)
	}, [])
	const { products, unavailable, retryDetails } = useProductDetails(entries, basket, exclude)
	const suggestion = useMemo(() => {
		if (!items?.length || matches.length) return ''
		const simpler = withoutQuantity(query)
		return simpler && searchCatalog(items, simpler).length ? simpler : ''
	}, [items, matches, query])

	useEffect(() => {
		let live = true
		sendMessage('getMercadonaCatalog').then(
			data => { if (live) setItems(data) },
			() => { if (live) setError(true) },
		)
		return () => { live = false }
	}, [attempt])

	function syncViewport() {
		const el = list.current
		if (!el || !el.clientHeight) return
		const { start, end } = visibleRows(el)
		setFirst(Math.max(0, Math.floor(el.scrollTop / rowHeight) - 2))
		setActive(index => index >= start && index <= end ? index : -1)
	}

	useLayoutEffect(() => {
		const el = list.current!
		const observer = new ResizeObserver(() => revealRow(el, active))
		observer.observe(el)
		return () => observer.disconnect()
	}, [active])

	function search(value: string) {
		if (list.current) list.current.scrollTop = 0
		if (value.trim()) setLastQuery(value)
		setQuery(value)
		setFirst(0)
		setActive(0)
		input.current?.focus()
	}

	const selected = matches[active]
	const detail = selected && products[selected[0]]

	function toggleItem(item: CatalogItem) {
		const [id] = item
		const removing = basket.some(([key]) => key === id)
		if (removing) {
			setBasket(basket.filter(([key]) => key !== id))
			if (reviewing) {
				if (basket.length === 1) search(lastQuery)
				else setActive(Math.min(active, basket.length - 2))
			}
		} else {
			if (!products[id]) return
			setBasket([...basket, item])
		}
		input.current?.focus({ preventScroll: true })
		if (!removing) input.current?.select()
	}

	function confirmSelection(add = false) {
		if (!add && basket.length) {
			onInsert(basket.map(item => productLink(item, products[item[0]])))
			return
		}
		const el = list.current
		if (!el || !selected || detail === undefined) return
		// Wheel input can arrive before the list's scroll handler.
		const { start, end } = visibleRows(el)
		if (active < start || active > end) {
			setActive(-1)
			return
		}
		if (add) toggleItem(selected)
		else onInsert([productLink(selected, detail)])
	}

	function move(delta: number) {
		const el = list.current
		if (!el) return
		const { start, end } = visibleRows(el)
		const next = active < start || active > end ? (delta > 0 ? start : end) : active + delta
		selectRow(Math.max(0, Math.min(matches.length - 1, next)))
	}

	function selectRow(index: number) {
		const el = list.current
		if (!el) return
		input.current?.focus({ preventScroll: true })
		revealRow(el, index)
		setFirst(Math.max(0, Math.floor(el.scrollTop / rowHeight) - 2))
		setActive(index)
	}

	return (
		<MercadonaModal className="md-modal md-search" data-start={!query.trim() && !basket.length}
			aria-label="Insertar productos de Mercadona" onClose={event => {
			if (event.target === event.currentTarget) onClose()
		}}>
			<header className="md-head">
				<h2><Basket size={19}/>Insertar productos de Mercadona</h2>
				<button type="button" className="md-icon" aria-label="Cerrar" onClick={onClose}><X size={18}/></button>
			</header>
			<div className="md-search-field">
				<Search size={18}/>
				<input
					ref={input} data-initial-focus type="search" role="combobox"
					aria-label="Buscar productos" aria-autocomplete="list" aria-expanded={!!matches.length}
					aria-controls="md-products" aria-haspopup="grid" aria-describedby={matches.length ? 'md-search-help' : undefined}
					aria-activedescendant={selected ? `md-option-${selected[0]}` : undefined}
					placeholder={reviewing ? 'Buscar otro producto…' : 'Buscar alimentos y bebidas por nombre, marca o referencia…'} value={query}
					onChange={event => search(event.target.value)}
					onKeyDown={event => {
						if (event.nativeEvent.isComposing) return
						if (event.key === 'Escape') {
							event.preventDefault()
							onClose()
							return
						}
						if (event.key === 'Enter' && !event.repeat) {
							event.preventDefault()
							confirmSelection(event.shiftKey)
							return
						}
						if (!matches.length) return
						if (event.key === 'ArrowDown') move(1)
						else if (event.key === 'ArrowUp') move(-1)
						else return
						event.preventDefault()
					}}
				/>
				{matches.length > 0 && <span className="md-count" aria-live="polite">
					{reviewing ? 'Tu selección' : `${matches.length.toLocaleString('es-ES')} ${matches.length === 1 ? 'resultado' : 'resultados'}`}
				</span>}
			</div>
			<div className="md-picker" hidden={!matches.length}>
				<div className="md-results" id="md-products" ref={list} role="grid" aria-rowcount={matches.length}
					tabIndex={-1} aria-label="Productos" onScroll={syncViewport}>
					<div aria-hidden="true" style={{ height: first * rowHeight }}/>
					{entries.map((item, index) => {
						const [id, slug] = item
						const product = products[id]
						const pending = product === undefined
						const title = product?.title ?? slugTitle(slug)
						const current = first + index === active
						const added = basket.some(([key]) => key === id)
						const caption = product ? linkCaption(product) : title
						const action = added ? 'Quitar de la selección' : 'Añadir a la selección'
						return (
							<div key={id} role="row" aria-selected={current} aria-rowindex={first + index + 1}
								id={`md-option-${id}`} className="md-result" style={{ height: rowHeight }}
								onMouseDown={event => event.preventDefault()} onClick={() => selectRow(first + index)}>
								<span className="md-thumb" role="gridcell">{product?.thumbnail
									? <img alt="" src={product.thumbnail} referrerPolicy="no-referrer" loading="lazy"/>
									: <Package size={19}/>}</span>
								<span className="md-result-info" role="gridcell" title={caption}>
									<strong>{title}</strong>
									<small>{pending ? 'Cargando detalles…' : product ? productMeta(product) : 'Ficha no disponible'}</small>
								</span>
								<span className="md-prices" role="gridcell">{product && <><strong>{productPrice(product)}</strong><small>{referencePrice(product)}</small></>}</span>
								<span role="gridcell">
									<button type="button" className="md-add" disabled={!product} tabIndex={-1}
										aria-label={`${action} · ${caption}`} title={action} aria-pressed={added}
										onClick={event => {
											event.stopPropagation()
											selectRow(first + index)
											toggleItem(item)
										}}>
										{added ? <Check size={17}/> : <Plus size={17}/>}
									</button>
								</span>
							</div>
						)
					})}
					<div aria-hidden="true" style={{ height: Math.max(0, matches.length - first - entries.length) * rowHeight }}/>
				</div>
				<ProductPreview key={selected?.[0]} item={selected} product={detail} />
			</div>
			{unavailable.length > 0 && <div className="md-status" role="status">
				Faltan datos de algunos productos. <button type="button" onClick={() => {
					retryDetails()
					input.current?.focus()
				}}>Reintentar</button>
			</div>}
			{!matches.length && <div className="md-status" role="status">
				{error || items?.length === 0 ? <>
					{error ? 'No se pudo cargar el catálogo.' : 'El catálogo está vacío.'}
					<button type="button" onClick={() => {
						setItems(null)
						setError(false)
						setAttempt(attempt + 1)
						input.current?.focus()
					}}>Reintentar</button>
				</> : !items ? 'Cargando catálogo…' : !query.trim() ? 'Busca un producto o usa el botón + para seleccionar varios.' : <>
					No se han encontrado productos.
					{suggestion && <button type="button" onClick={() => search(suggestion)}>Buscar «{suggestion}» sin la cantidad</button>}
				</>}
			</div>}
			{(matches.length > 0 || basket.length > 0) && <footer className="md-search-footer">
				<div className="md-hints" id="md-search-help">
					{basket.length ? <button className="md-review" type="button" onClick={() => {
						search(reviewing ? lastQuery : '')
						input.current?.select()
					}}>
						<span className="md-picked" aria-hidden="true">
							{basket.slice(0, 3).map(([id]) => {
								const photo = products[id]?.thumbnail
								return photo && <img key={id} src={photo} alt="" referrerPolicy="no-referrer"/>
							})}
						</span>
						{reviewing ? 'Volver a resultados' : `Ver selección (${basket.length})`}
					</button> : <span><kbd>↑↓</kbd> Elegir producto</span>}
					<span><kbd>Mayús + Intro</kbd> {selected && basket.some(([id]) => id === selected[0]) ? 'Quitar' : 'Añadir'}</span>
				</div>
				<button type="button" className="md-insert" disabled={!basket.length && detail === undefined} onClick={() => confirmSelection()}>
					{basket.length ? `Insertar ${basket.length} ${basket.length === 1 ? 'enlace' : 'enlaces'}` :
						detail === null ? 'Insertar solo enlace' : 'Insertar enlace'}<CornerDownLeft size={16} aria-hidden="true"/>
				</button>
			</footer>}
		</MercadonaModal>
	)
}
