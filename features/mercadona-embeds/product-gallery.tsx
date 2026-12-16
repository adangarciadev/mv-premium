import { useLayoutEffect, useRef, useState } from 'react'
import ChevronLeft from 'lucide-react/dist/esm/icons/chevron-left'
import ChevronRight from 'lucide-react/dist/esm/icons/chevron-right'
import Minus from 'lucide-react/dist/esm/icons/minus'
import Plus from 'lucide-react/dist/esm/icons/plus'
import X from 'lucide-react/dist/esm/icons/x'
import type { MercadonaProduct } from '@/services/api/mercadona'
import { MercadonaModal } from './modal'

const scales = [1, 1.5, 2, 3, 4]

export function ProductGallery({ product, initial, onClose }: { product: MercadonaProduct; initial: number; onClose: () => void }) {
	const [index, setIndex] = useState(initial)
	const photo = product.photos[index]
	const view = useRef<HTMLDivElement>(null)
	const image = useRef<HTMLImageElement>(null)
	const [size, setSize] = useState({ width: 0, height: 0 })
	const [natural, setNatural] = useState({ width: 0, height: 0 })
	const [step, setStep] = useState(0)
	const [failed, setFailed] = useState(false)
	const anchor = useRef({ x: 0.5, y: 0.5, positionX: 0.5, positionY: 0.5 })
	const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null)

	function move(offset: number) {
		if (product.photos.length < 2) return
		setIndex(current => (current + offset + product.photos.length) % product.photos.length)
		setNatural({ width: 0, height: 0 })
		setStep(0)
		setFailed(false)
		drag.current = null
	}

	useLayoutEffect(() => {
		const element = view.current!
		const resize = () => setSize({ width: element.clientWidth, height: element.clientHeight })
		const observer = new ResizeObserver(resize)
		observer.observe(element)
		resize()
		return () => observer.disconnect()
	}, [])
	const fit = natural.width && Math.min(size.width / natural.width, size.height / natural.height)
	const width = Math.round(natural.width * fit * scales[step])
	const height = Math.round(natural.height * fit * scales[step])
	useLayoutEffect(() => {
		const element = view.current!
		const a = anchor.current
		element.scrollLeft = a.x * width - a.positionX * element.clientWidth
		element.scrollTop = a.y * height - a.positionY * element.clientHeight
	}, [width, height])
	function zoom(next: number, x?: number, y?: number) {
		const element = view.current
		const rect = image.current?.getBoundingClientRect()
		if (!element || !rect?.width || !rect.height || !width || failed) return
		const frame = element.getBoundingClientRect()
		const px = x ?? frame.left + element.clientWidth / 2
		const py = y ?? frame.top + element.clientHeight / 2
		anchor.current = {
			x: (px - rect.left) / rect.width, y: (py - rect.top) / rect.height,
			positionX: (px - frame.left) / element.clientWidth, positionY: (py - frame.top) / element.clientHeight,
		}
		setStep(Math.min(scales.length - 1, Math.max(0, next)))
	}

	return (
		<MercadonaModal className="md-modal md-gallery" aria-label={`Fotos de ${product.title}`} onClose={onClose}
			onKeyDown={event => {
				if (event.ctrlKey || event.metaKey || event.altKey) return
				if (event.key === '+' || event.key === '=') zoom(step + 1)
				else if (event.key === '-') zoom(step - 1)
				else if (!step && ['ArrowLeft', 'ArrowRight'].includes(event.key)) move(event.key === 'ArrowLeft' ? -1 : 1)
				else return
				event.preventDefault()
			}}>
			<header className="md-head">
				<h2>{photo.label ? 'Etiqueta' : 'Foto del producto'}</h2>
				<span className="md-count" aria-live="polite">{index + 1} de {product.photos.length}</span>
				<button type="button" className="md-icon" aria-label="Cerrar" title="Cerrar" onClick={event => event.currentTarget.closest('dialog')?.close()}>
					<X size={20}/>
				</button>
			</header>
			<div className="md-stage" data-initial-focus ref={view} tabIndex={0} role="region" aria-label="Imagen ampliable" aria-busy={!failed && !width}
				data-zoomed={step > 0}
				onPointerDown={event => {
					if (event.pointerType !== 'mouse' || event.button !== 0 || event.target !== image.current) return
					const el = event.currentTarget
					drag.current = { x: event.clientX, y: event.clientY, left: el.scrollLeft, top: el.scrollTop, moved: false }
					el.setPointerCapture(event.pointerId)
				}} onPointerMove={event => {
					const start = drag.current
					if (!start) return
					const dx = event.clientX - start.x, dy = event.clientY - start.y
					if (Math.abs(dx) + Math.abs(dy) > 4) start.moved = true
					if (!start.moved) return
					event.currentTarget.scrollTo(start.left - dx, start.top - dy)
				}} onPointerUp={event => {
					if (drag.current && !drag.current.moved) zoom(step === scales.length - 1 ? 0 : step + 1, event.clientX, event.clientY)
					drag.current = null
				}} onLostPointerCapture={() => { drag.current = null }}>
				{!failed && !width && <p role="status" className="md-status">Cargando imagen…</p>}
				{failed ? <p className="md-status">Imagen no disponible.</p> :
					<div className="md-image-mat" style={{ width: Math.max(size.width, width), height: Math.max(size.height, height) }}>
						<img key={index} ref={image} alt={photo.label ? `Etiqueta de ${product.title}` : product.title} src={photo.full} draggable={false} referrerPolicy="no-referrer"
							style={{ width: width || undefined, height: height || undefined, visibility: width ? 'visible' : 'hidden' }}
							onLoad={event => setNatural({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })}
							onError={() => setFailed(true)} />
					</div>}
			</div>
			<footer className="md-reader-tools">
				<div className="md-zoom">
					<button type="button" className="md-icon" title="Reducir" aria-label="Reducir" disabled={!step || !width || failed} onClick={() => zoom(step - 1)}><Minus size={17}/></button>
					<output aria-live="polite">{scales[step] * 100}%</output>
					<button type="button" className="md-icon" title="Ampliar" aria-label="Ampliar" disabled={step === scales.length - 1 || !width || failed} onClick={() => zoom(step + 1)}><Plus size={17}/></button>
					<button type="button" className="md-fit" disabled={!step || failed || !width} onClick={() => zoom(0)}>Ajustar</button>
				</div>
				{product.photos.length > 1 && <div className="md-gallery-nav">
					<button type="button" className="md-icon" aria-label="Anterior" title="Foto anterior" onClick={() => move(-1)}><ChevronLeft size={18}/></button>
					<button type="button" className="md-icon" aria-label="Siguiente" title="Foto siguiente" onClick={() => move(1)}><ChevronRight size={18}/></button>
				</div>}
			</footer>
		</MercadonaModal>
	)
}
