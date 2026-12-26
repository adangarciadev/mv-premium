import { MV_SELECTORS } from '@/constants'
import { ShadowWrapper } from '@/components/shadow-wrapper'
import { mountFeatureWithBoundary, unmountFeature } from '@/lib/content-modules/utils/react-helpers'
import { ServiceAccessGate } from '@/components/service-access'
import { MercadonaCard } from './mercadona-card'
import { adjacentProduct, cardMarker as marker, productLine, productLinks as links, restoreSources } from './source-links'

const postBody = [MV_SELECTORS.THREAD.POST_CONTENTS, MV_SELECTORS.THREAD.POST_BODY_ALT, MV_SELECTORS.THREAD.POST_BODY_LEGACY].join(',')
let stopDocument: (() => void) | undefined
let counter = 0

function productId(link: HTMLAnchorElement) {
	if (!link.matches(links) || link.closest('[contenteditable], pre, code, [' + marker + ']')) return
	return /^\/product\/(\d+(?:\.\d+)?)(?:\/[^/]*)?\/?$/.exec(link.pathname)?.[1]
}

function standalone(node: Element | null): node is HTMLParagraphElement {
	return !!node?.matches('p') && node.children.length === 1 && !!node.firstElementChild?.matches(links)
		&& node.textContent?.trim() === node.firstElementChild.textContent?.trim()
}

// Group consecutive product lines without moving a preview across intervening prose.
function groupFor(link: HTMLAnchorElement, body: Element) {
	const paragraph = link.closest('p')
	if (paragraph && body.contains(paragraph) && !paragraph.querySelector('br')) {
		let first = paragraph
		let last = paragraph
		if (standalone(paragraph)) {
			while (standalone(first.previousElementSibling)) first = first.previousElementSibling
			while (standalone(last.nextElementSibling)) last = last.nextElementSibling
		}
		const sources = [...paragraph.querySelectorAll<HTMLAnchorElement>(links)]
		if (first !== last) {
			sources.length = 0
			for (let p: Element | null = first; p; p = p.nextElementSibling) {
				sources.push(p.firstElementChild as HTMLAnchorElement)
				if (p === last) break
			}
		}
		return { end: last, sources }
	}

	if (productLine(link)) {
		const sources = [link]
		for (let prev = adjacentProduct(link, 'previousSibling'); prev; prev = adjacentProduct(prev, 'previousSibling')) {
			sources.unshift(prev)
		}
		for (let next = adjacentProduct(link, 'nextSibling'); next; next = adjacentProduct(next, 'nextSibling')) {
			sources.push(next)
		}
		return { end: sources[sources.length - 1], sources }
	}

	const parent = link.closest('p, li, blockquote, div')
	const block = parent && body.contains(parent) ? parent : body
	const boundary = (node: Node) => node instanceof Element && node.matches('br,p,div,ul,ol,blockquote,[' + marker + ']')
	let start: Node = link
	while (start.parentNode && start.parentNode !== block) start = start.parentNode
	while (start.previousSibling && !boundary(start.previousSibling)) start = start.previousSibling
	let end = start
	const sources: HTMLAnchorElement[] = []
	while (true) {
		if (end instanceof HTMLAnchorElement && end.matches(links)) sources.push(end)
		else if (end instanceof Element) sources.push(...end.querySelectorAll<HTMLAnchorElement>(links))
		if (!end.nextSibling || boundary(end.nextSibling)) break
		end = end.nextSibling
	}
	return { end, sources }
}

// The forum and each live preview have separate DOM trees and lifetimes.
export function watchMercadonaEmbeds(scope: HTMLElement) {
	const mounted = new WeakMap<HTMLAnchorElement, HTMLElement>()
	const hosts = new Map<HTMLElement, string>()
	const ownChanges = new WeakSet<Node>()
	let active = true

	function mount(link: HTMLAnchorElement) {
		const body = link.closest(postBody)
		if (!active || !body || !scope.contains(link) || mounted.get(link)?.isConnected || !productId(link)) return
		const { end, sources } = groupFor(link, body)
		const products = sources.flatMap(source => {
			const id = productId(source)
			return id ? [{ id, url: source.href, source }] : []
		})
		if (!products.length || !end.parentNode) return
		const host = document.createElement('span')
		const key = `mvp-mercadona-${++counter}`
		host.setAttribute(marker, key)
		host.className = 'mvp'
		host.style.display = 'block'
		hosts.set(host, key)
		ownChanges.add(host)
		end.parentNode.insertBefore(host, end.nextSibling)
		for (const { source } of products) {
			visibility?.unobserve(source)
			mounted.set(source, host)
		}
		mountFeatureWithBoundary(key, host, (
			<ShadowWrapper>
				<ServiceAccessGate service="mercadona"><MercadonaCard products={products} /></ServiceAccessGate>
			</ShadowWrapper>
		), 'Ficha de Mercadona')
	}

	const visibility = typeof IntersectionObserver === 'undefined' ? undefined : new IntersectionObserver(entries => {
		for (const entry of entries) {
			if (!entry.isIntersecting) continue
			visibility?.unobserve(entry.target)
			mount(entry.target as HTMLAnchorElement)
		}
	}, { rootMargin: '250px' })

	function removeHost(host: HTMLElement) {
		// A restored copy can have the same attribute as another, still live, card.
		const key = hosts.get(host)
		if (key) unmountFeature(key)
		hosts.delete(host)
		ownChanges.add(host)
		host.remove()
	}

	function refresh(body: Element) {
		if (!scope.contains(body)) return
		for (const host of body.querySelectorAll<HTMLElement>(`[${marker}]`)) removeHost(host)
		restoreSources(body)
		for (const link of body.querySelectorAll<HTMLAnchorElement>(links)) {
			if (!productId(link)) continue
			if (visibility) visibility.observe(link)
			else mount(link)
		}
	}

	function collect(node: Element, dirty: Set<Element>) {
		for (const link of node.querySelectorAll(links)) {
			const body = link.closest(postBody)
			if (body) dirty.add(body)
		}
	}

	const changes = new MutationObserver(records => {
		const dirty = new Set<Element>()
		for (const record of records) {
			const target = record.target instanceof Element ? record.target : record.target.parentElement
			if (!target || target.closest(`[${marker}]`)) continue
			const body = target.closest(postBody)
			if (record.type === 'attributes' && target instanceof HTMLAnchorElement && !target.matches(links)) {
				visibility?.unobserve(target)
				if (body && mounted.has(target)) dirty.add(body)
				continue
			}
			if (record.type === 'childList') {
				const ownInsert = [...record.addedNodes].every(node => ownChanges.has(node))
				const ownRemoval = [...record.removedNodes].every(node =>
					node instanceof HTMLElement && ownChanges.has(node) && !hosts.has(node))
				if (ownInsert && ownRemoval) continue
				for (const node of record.removedNodes) {
					if (!(node instanceof Element)) continue
					if (body && (node.matches(links) || node.querySelector(links))) dirty.add(body)
					if (node.matches(links)) visibility?.unobserve(node)
					node.querySelectorAll(links).forEach(link => visibility?.unobserve(link))
					if (node instanceof HTMLElement && hosts.has(node)) removeHost(node)
					node.querySelectorAll<HTMLElement>(`[${marker}]`).forEach(removeHost)
				}
				if (!body) {
					for (const node of record.addedNodes) if (node instanceof Element) collect(node, dirty)
				}
			}
			if (!body || dirty.has(body)) continue
			// Ignore unrelated widgets updating inside the same post.
			if (target.closest(links) || target.querySelector(`${links}, [${marker}]`)) dirty.add(body)
		}
		dirty.forEach(refresh)
	})

	const initial = new Set<Element>()
	collect(scope, initial)
	initial.forEach(refresh)
	changes.observe(scope, { childList: true, subtree: true, characterData: true, attributeFilter: ['href'] })
	return () => {
		active = false
		changes.disconnect()
		visibility?.disconnect()
		hosts.forEach((_, host) => removeHost(host))
	}
}

export function initMercadonaEmbeds() {
	stopDocument ??= watchMercadonaEmbeds(document.body)
}

export function teardownMercadonaEmbeds() {
	stopDocument?.()
	stopDocument = undefined
}
