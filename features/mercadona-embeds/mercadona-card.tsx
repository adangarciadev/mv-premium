import { useCallback, useEffect, useId, useRef, useState } from 'react'
import Basket from 'lucide-react/dist/esm/icons/shopping-basket'
import ExternalLink from 'lucide-react/dist/esm/icons/external-link'
import ChevronDown from 'lucide-react/dist/esm/icons/chevron-down'
import ScanLine from 'lucide-react/dist/esm/icons/scan-line'
import ZoomIn from 'lucide-react/dist/esm/icons/zoom-in'
import { sendMessage } from '@/lib/messaging'
import type { MercadonaProduct } from '@/services/api/mercadona'
import { linkCaption, productMeta, productPrice, referencePrice } from './presentation'
import { ProductDetails } from './product-details'
import { ProductGallery } from './product-gallery'
import { hideDuplicateLink } from './source-links'
import styles from './mercadona.css?inline'

interface ProductLink {
	id: string
	url: string
	source: HTMLAnchorElement
}

export function MercadonaCard({ products }: { products: ProductLink[] }) {
	const [excluded, setExcluded] = useState<Set<string>>(() => new Set())
	const exclude = useCallback((id: string) => setExcluded(old => new Set(old).add(id)), [])
	const visible = products.filter(item => !excluded.has(item.id))
	if (!visible.length) return null
	const multiple = visible.length > 1
	return (
		<aside aria-label={multiple ? 'Productos de Mercadona' : 'Ficha de Mercadona'}
			className={multiple ? 'md-card md-group' : 'md-card md-single'}>
			<style>{styles}</style>
			<header className="md-card-header">
				<span><Basket size={15}/>Mercadona</span>
				<small>{multiple ? 'Precios orientativos' : 'Precio orientativo'}</small>
			</header>
			{products.map((item, index) => !excluded.has(item.id) && <ProductRow key={item.id + ':' + index} exclude={exclude} multiple={multiple} {...item} />)}
		</aside>
	)
}

function ProductRow({ id, url, source, multiple, exclude }: ProductLink & { multiple: boolean; exclude: (id: string) => void }) {
	const detailsId = useId()
	const [product, setProduct] = useState<MercadonaProduct>()
	const [expanded, setExpanded] = useState(false)
	const [failed, setFailed] = useState(false)
	const [attempt, setAttempt] = useState(0)
	const [initialPhoto, setInitialPhoto] = useState<number | null>(null)
	const opener = useRef<HTMLButtonElement | null>(null)

	useEffect(() => {
		if (product) return hideDuplicateLink(source, [product.title, linkCaption(product), url])
	}, [product, source, url])

	useEffect(() => {
		let active = true
		sendMessage('fetchMercadonaProduct', { id }).then(
			result => {
				if (!active) return
				if (result) setProduct(result)
				else exclude(id)
			},
			() => { if (active) setFailed(true) },
		)
		return () => { active = false }
	}, [id, attempt, exclude])

	if (!product) return (
		<div className="md-status" role="status">
			{failed ? <>
				Ficha no disponible. <a href={url} target="_blank" rel="noopener noreferrer">Abrir en Mercadona</a>
				<button type="button" onClick={() => { setFailed(false); setAttempt(attempt + 1) }}>Reintentar</button>
			</> : 'Cargando producto…'}
		</div>
	)

	function openPhoto(button: HTMLButtonElement, index: number) {
		opener.current = button
		setInitialPhoto(index)
	}

	const labelIndex = product.photos.findIndex(photo => photo.label)
	const price = productPrice(product)
	const reference = referencePrice(product)
	const nutrition = !!(product.ingredients || product.allergens)
	const hasDetails = nutrition || !!product.labelDetails?.length
	const thumbnail = product.thumbnail && <img className="md-cover" src={product.thumbnail} alt="" referrerPolicy="no-referrer"/>
	const hasGallery = product.photos.length > 0
	const photoLabel = labelIndex >= 0 ? 'Ver etiqueta' : 'Ver fotos'
	const detailsLabel = nutrition ? 'Ingredientes y alérgenos' : 'Información del producto'
	return (
		<div className="md-row">
			<div className="md-card-main">
				{thumbnail && hasGallery ? (
					<button type="button" className="md-photo" aria-haspopup="dialog" aria-label={`Ampliar foto de ${linkCaption(product)}`}
						onClick={event => openPhoto(event.currentTarget, 0)}>
						{thumbnail}<ZoomIn size={18}/>
					</button>
				) : thumbnail}
				<div className="md-description">
					<a className="md-title" href={url} target="_blank" rel="noopener noreferrer" aria-label={linkCaption(product)}>
						{product.title} <ExternalLink size={12}/>
					</a>
					<p className="md-meta">{productMeta(product)}</p>
				</div>
				{(price || reference) && <div className="md-prices">
					{price && <strong>{price}</strong>}
					{reference && <small>{reference}</small>}
				</div>}
				{(hasDetails || hasGallery) && <div className="md-links">
					{hasGallery && <button type="button" aria-haspopup="dialog" className="md-label" title={photoLabel}
						onClick={event => openPhoto(event.currentTarget, Math.max(0, labelIndex))}>
						<ScanLine size={15}/>{multiple ? (labelIndex >= 0 ? 'Etiqueta' : 'Fotos') : photoLabel}
					</button>}
					{hasDetails && <button type="button" aria-expanded={expanded} aria-controls={detailsId}
						title={expanded ? 'Cerrar detalles' : detailsLabel} onClick={() => setExpanded(!expanded)}>
						{multiple ? 'Detalles' : detailsLabel}<ChevronDown size={multiple ? 17 : 14}/>
					</button>}
				</div>}
			</div>
			{hasDetails && <div id={detailsId} hidden={!expanded}>
				{expanded && <ProductDetails product={product} infoOnly={!nutrition}/>}
			</div>}
			{initialPhoto !== null && <ProductGallery product={product} initial={initialPhoto} onClose={() => {
				setInitialPhoto(null)
				opener.current?.focus({ preventScroll: true })
			}}/>}
		</div>
	)
}
