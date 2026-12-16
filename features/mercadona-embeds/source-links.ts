export const productLinks = 'a[href^="https://tienda.mercadona.es/product/"]'
export const cardMarker = 'data-mvp-mercadona-card'

const hiddenMarker = 'data-mvp-mercadona-hidden'

// The forum can restore serialized HTML without the React roots that hid these sources.
export function restoreSources(body: Element) {
	for (const node of body.querySelectorAll<HTMLElement>('[' + hiddenMarker + ']')) {
		node.hidden = false
		node.removeAttribute(hiddenMarker)
	}
}

type Direction = 'previousSibling' | 'nextSibling'

function adjacent(node: Node, direction: Direction) {
	let next = node[direction]
	while (next && ((next instanceof Element && next.hasAttribute(cardMarker)) || next.nodeType === Node.COMMENT_NODE || (next.nodeType === Node.TEXT_NODE && !next.textContent?.trim()))) {
		next = next[direction]
	}
	return next
}

function boundary(node: Node | null) {
	return !node || (node instanceof Element && node.matches('br,p,div,ul,ol,blockquote,[' + cardMarker + ']'))
}

// A line in the forum preview can be a bare anchor between two BRs.
export function productLine(node: HTMLAnchorElement) {
	return node.matches(productLinks)
		&& boundary(adjacent(node, 'previousSibling')) && boundary(adjacent(node, 'nextSibling'))
}

export function adjacentProduct(link: HTMLAnchorElement, direction: Direction) {
	const separator = adjacent(link, direction)
	if (!(separator instanceof HTMLBRElement)) return
	const next = adjacent(separator, direction)
	return next instanceof HTMLAnchorElement && productLine(next) ? next : undefined
}

function normalize(text: string) {
	return text.replace(/\s+/g, ' ').trim()
}

export function hideDuplicateLink(link: HTMLAnchorElement, captions: string[]) {
	const parent = link.parentElement
	if (!parent?.matches('p, div, article, li, blockquote, .post-contents, .post-body, .cuerpo') || link.hidden) return
	const caption = normalize(link.textContent ?? '')
	if (!caption || !captions.some(value => normalize(value) === caption) || link.querySelector('img,video,svg')) return
	if (!productLine(link)) return

	const next = adjacent(link, 'nextSibling')
	const hidden: HTMLElement[] = [link]
	if (next instanceof HTMLBRElement && !next.hidden) hidden.push(next)
	if (parent.matches('p') && !parent.hidden && parent.children.length === 1) hidden.push(parent)
	for (const element of hidden) {
		element.setAttribute(hiddenMarker, '')
		element.hidden = true
	}
	return () => {
		for (const element of hidden) {
			element.hidden = false
			element.removeAttribute(hiddenMarker)
		}
	}
}
