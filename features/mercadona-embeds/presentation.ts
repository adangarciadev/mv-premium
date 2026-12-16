import type { MercadonaProduct } from '@/services/api/mercadona'

const money = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
const unitMoney = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 })
const quantity = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 6 })

export function productMeta(product: MercadonaProduct) {
	const title = product.title.toLocaleLowerCase('es')
	const parts = [product.brand, product.packaging].filter((value): value is string =>
		Boolean(value && !title.includes(value.toLocaleLowerCase('es'))))
	const hasCount = product.unitCount != null && product.unitCount > 1 && product.unitName
	if (hasCount && /^pack[- ]?\d+$/i.test(product.packaging ?? '')) {
		const index = parts.indexOf(product.packaging!)
		if (index >= 0) parts.splice(index, 1)
	}
	if (hasCount) parts.push(`${product.unitCount} ${product.unitName}`)
	if (product.size && product.sizeUnit) {
		const grams = product.sizeUnit.toLowerCase() === 'kg' && product.size < 1
		parts.push(`${product.approximate ? '≈ ' : ''}${quantity.format(grams ? product.size * 1000 : product.size)} ${grams ? 'g' : product.sizeUnit}`)
	}
	return [...new Set(parts)].join(' · ')
}

export function productPrice(product: MercadonaProduct) {
	return product.price == null ? '' : (product.approximate ? '≈ ' : '') + money.format(product.price)
}

export function referencePrice(product: MercadonaProduct) {
	return product.referencePrice != null && product.referenceUnit ? `${unitMoney.format(product.referencePrice)}/${product.referenceUnit}` : ''
}

// Group only the two sentence forms used by Mercadona. Keep unfamiliar notices verbatim.
export function groupAllergens(text: string) {
	const groups = [
		{ heading: 'Contiene', names: [] as string[], codes: [] as string[] },
		{ heading: 'Puede contener', names: [] as string[], codes: [] as string[] },
	]
	for (const sentence of text.trim().replace(/\.$/, '').split(/\.\s+/)) {
		const group = groups.find(({ heading }) => sentence.startsWith(heading + ' '))
		if (!group) return null
		const value = sentence.slice(group.heading.length).trim()
		if (!value || /[.!?;:]|\b(?:contiene|puede contener)\b/i.test(value)) return null
		if (/^[a-z]{2}$/i.test(value)) group.codes.push(value)
		else group.names.push(value)
	}
	return groups
}

export function linkCaption(product: MercadonaProduct) {
	const meta = productMeta(product)
	return (meta ? `${product.title} (${meta})` : product.title).replace(/[\[\]]/g, '')
}

export function slugTitle(slug: string) {
	return slug.replace(/-/g, ' ').replace(/^./, char => char.toUpperCase())
}
