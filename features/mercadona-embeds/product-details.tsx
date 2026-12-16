import { useId, useLayoutEffect, useRef, useState } from 'react'
import ChevronDown from 'lucide-react/dist/esm/icons/chevron-down'
import Info from 'lucide-react/dist/esm/icons/info'
import type { MercadonaProduct } from '@/services/api/mercadona'
import { groupAllergens } from './presentation'

function Allergens({ text }: { text: string | null }) {
	if (!text) return <p>Mercadona no ha facilitado información sobre alérgenos.</p>
	const groups = groupAllergens(text)
	if (!groups) return <p>{text}</p>
	const count = groups.reduce((sum, group) => sum + group.codes.length, 0)
	return (
		<>
			{groups.map(({ heading, names }) => names.length > 0 && (
				<p key={heading}><strong>{heading}</strong> {names.join(', ')}.</p>
			))}
			{count > 0 && <details className="md-codes">
				<summary><Info size={15} aria-hidden="true"/>
					{count} {count === 1 ? 'código sin descripción' : 'códigos sin descripción'}
					<ChevronDown size={15} aria-hidden="true"/>
				</summary>
				{groups.map(({ heading, codes }) => codes.length > 0 && (
					<p key={heading}><strong>{heading}</strong> {codes.join(', ')}.</p>
				))}
				<p>Mercadona no especifica qué significan estos códigos. Consulta la etiqueta del envase.</p>
			</details>}
		</>
	)
}

function Ingredients({ text }: { text: string | null }) {
	const id = useId()
	const section = useRef<HTMLDivElement>(null)
	const paragraph = useRef<HTMLParagraphElement>(null)
	const [expanded, setExpanded] = useState(false)
	const [clipped, setClipped] = useState(false)
	useLayoutEffect(() => {
		const el = paragraph.current
		if (!el) return
		if (expanded) {
			// Scroll only the details pane, never the surrounding thread.
			const block = section.current
			const pane = block?.parentElement
			if (block && pane) pane.scrollTop += block.getBoundingClientRect().top - pane.getBoundingClientRect().top
			return
		}
		const measure = () => setClipped(el.scrollHeight > el.clientHeight + 1)
		measure()
		const observer = new ResizeObserver(measure)
		observer.observe(el)
		return () => observer.disconnect()
	}, [expanded, text])

	return (
		<div className="md-ingredients" ref={section}>
			<div className="md-ingredients-heading">
				<h4>Ingredientes</h4>
				{clipped && <button type="button" aria-expanded={expanded} aria-controls={id}
					onClick={() => {
						const pane = section.current?.parentElement
						if (expanded && pane) pane.scrollTop = 0
						setExpanded(!expanded)
					}}>
					{expanded ? 'Leer menos' : 'Leer más'}<ChevronDown size={16} aria-hidden="true"/>
				</button>}
			</div>
			<p id={id} ref={paragraph} className={expanded ? undefined : 'md-clamped'}>
				{text || 'Mercadona no ha facilitado la lista de ingredientes.'}
			</p>
		</div>
	)
}

export function ProductDetails({ product, infoOnly = false }: { product: MercadonaProduct; infoOnly?: boolean }) {
	const extra = !!product.labelDetails?.length && (
		<dl className="md-details">
			{product.labelDetails.map(({ heading, value }) => (
				<div key={heading}><dt>{heading}</dt><dd>{value}</dd></div>
			))}
		</dl>
	)
	return (
		<div className="md-preview-body" role="group" tabIndex={0}
			aria-label={infoOnly ? 'Información del producto' : 'Alérgenos e ingredientes'}>
			{infoOnly ? extra : <>
				<h4>Alérgenos</h4>
				<Allergens text={product.allergens}/>
				<Ingredients text={product.ingredients}/>
				{extra && <details className="md-more">
					<summary>Más información del producto<ChevronDown size={16} aria-hidden="true"/></summary>
					{extra}
				</details>}
			</>}
		</div>
	)
}
