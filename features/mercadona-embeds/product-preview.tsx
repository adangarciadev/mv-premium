import { useRef, useState } from 'react'
import ScanLine from 'lucide-react/dist/esm/icons/scan-line'
import type { MercadonaProduct } from '@/services/api/mercadona'
import type { CatalogItem } from '@/services/api/mercadona-catalog'
import { productMeta, slugTitle } from './presentation'
import { ProductDetails } from './product-details'
import { ProductGallery } from './product-gallery'

interface PreviewProps {
	item?: CatalogItem
	product?: MercadonaProduct | null
}

export function ProductPreview({ item, product }: PreviewProps) {
	const [showPhotos, setShowPhotos] = useState(false)
	const trigger = useRef<HTMLButtonElement>(null)

	if (!item) return <p className="md-preview-state" role="status">Elige un producto para consultar su ficha.</p>
	if (!product) return (
		<div className="md-preview-state" role="status">
			<strong>{slugTitle(item[1])}</strong>
			{product === null ? 'No se pudo cargar la ficha. Puedes reintentarlo o insertar solo el enlace.' : 'Cargando ficha…'}
		</div>
	)

	const labelIndex = product.photos.findIndex(photo => photo.label)
	const hasPhotos = product.photos.length > 0
	return (
		<section className="md-preview" aria-label="Ficha del producto">
			<div className="md-preview-head">
				{product.thumbnail && <img src={product.thumbnail} alt="" referrerPolicy="no-referrer"/>}
				<div>
					<h3>{product.title}</h3>
					<div className="md-preview-tools">
						<p className="md-meta">{productMeta(product)}</p>
						{hasPhotos && <button type="button" className="md-view-label" ref={trigger}
							aria-haspopup="dialog" onClick={() => setShowPhotos(true)}>
							<ScanLine size={16}/>{labelIndex >= 0 ? 'Ver etiqueta' : 'Ver fotos'}
						</button>}
					</div>
				</div>
			</div>
			<ProductDetails product={product}/>
			{showPhotos && <ProductGallery product={product} initial={Math.max(0, labelIndex)} onClose={() => {
				setShowPhotos(false)
				trigger.current?.focus({ preventScroll: true })
			}}/>}
		</section>
	)
}
