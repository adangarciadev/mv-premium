import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react'
import { storage } from '#imports'
import { MVPreview } from '@/components/preview-system/mv-preview'
import { useTextInsertion } from '@/features/editor/hooks/use-text-insertion'
import { openMercadonaSearch } from './product-search'
import { initMercadonaEmbeds, teardownMercadonaEmbeds } from './index'
import { withoutQuantity } from './catalog-search'
import { groupAllergens } from './presentation'

const { message, roots } = vi.hoisted(() => ({ message: vi.fn(), roots: new Map() }))
vi.mock('@/constants/mv-emojis', () => ({ loadEmojis: async () => [] }))
vi.mock('@/lib/feature-flags', () => ({ FeatureFlag: { MercadonaEmbeds: 'mercadona' }, useFeatureFlag: () => true }))
vi.mock('@/lib/messaging', () => ({ sendMessage: message }))
vi.mock('@/components/shadow-wrapper', () => ({ ShadowWrapper: ({ children }: React.PropsWithChildren) => children }))
vi.mock('@/lib/content-modules/utils/react-helpers', async () => {
	const { createRoot } = await import('react-dom/client')
	return {
		mountFeatureWithBoundary(id: string, host: HTMLElement, element: React.ReactNode) {
			if (!roots.has(id)) roots.set(id, createRoot(host))
			roots.get(id).render(element)
		},
		unmountFeature(id: string) {
			roots.get(id)?.unmount()
			roots.delete(id)
		},
	}
})

const items = Array.from({ length: 18 }, (_, i) => [String(i + 10), 'yogur-' + (i + 10)])
const product = {
	title: 'Yogur natural', packaging: 'Pack-6', unitCount: 6, unitName: 'ud.', size: 0.75, sizeUnit: 'kg',
	price: 1.45, referencePrice: 1.93, referenceUnit: 'kg', thumbnail: 'foto.jpg',
	photos: [{ full: 'foto.jpg', label: false }, { full: 'etiqueta.jpg', label: true }],
	ingredients: 'Leche. Puede contener frutos de cáscara.', allergens: 'Contiene leche. Puede contener leche.',
	labelDetails: [{ heading: 'Conservación', value: 'En frío' }],
}

beforeEach(() => {
	void storage.setItem('local:mvp-service-access', ['mercadona'])
	vi.stubGlobal('IntersectionObserver', undefined)
	HTMLDialogElement.prototype.showModal = function () { this.open = true }
	HTMLDialogElement.prototype.close = function () {
		if (!this.open) return
		this.open = false
		this.dispatchEvent(new Event('close'))
	}
	message.mockImplementation(async (name, data) => name === 'getMercadonaCatalog' ? items : { ...product, id: data.id })
})

afterEach(() => {
	act(() => {
		teardownMercadonaEmbeds()
		for (const root of roots.values()) root.unmount()
		roots.clear()
	})
})

async function search(query = 'yogur') {
	const textarea = document.createElement('textarea')
	document.body.append(textarea)
	textarea.value = 'Antes  después'
	textarea.setSelectionRange(6, 6)
	const { result } = renderHook(() => useTextInsertion(textarea))
	await act(async () => openMercadonaSearch(textarea, result.current.insertText))
	const input = screen.getByRole('combobox')
	const list = screen.getByRole('grid', { hidden: true })
	Object.defineProperty(list, 'clientHeight', { value: 456 })
	fireEvent.change(input, { target: { value: query } })
	return { textarea, input, list }
}

describe('buscador de Mercadona', () => {
	it('conserva la selección entre búsquedas y confirma solo los enlaces marcados, en orden', async () => {
		const { input, textarea, list } = await search('yogur 11')
		const changes = vi.fn()
		textarea.addEventListener('input', changes)
		await screen.findByText('Ingredientes')
		fireEvent.click(within(list).getByRole('button', { name: /Añadir a la selección/ }))
		expect(document.activeElement).toBe(input)
		expect((input as HTMLInputElement).selectionEnd).toBe('yogur 11'.length)
		fireEvent.change(input, { target: { value: 'yogur 10' } })
		await screen.findByText('Ingredientes')
		fireEvent.keyDown(input, { key: 'Enter', shiftKey: true })
		fireEvent.change(input, { target: { value: 'sin resultados' } })
		expect(screen.getByText('No se han encontrado productos.')).toBeTruthy()
		expect(changes).not.toHaveBeenCalled()
		fireEvent.click(screen.getByRole('button', { name: 'Ver selección (2)' }))
		expect(within(list).getAllByRole('row').map(row => row.id)).toEqual(['md-option-11', 'md-option-10'])
		fireEvent.change(input, { target: { value: 'yogur 12' } })
		await screen.findByText('Ingredientes')
		fireEvent.click(screen.getByRole('button', { name: 'Insertar 2 enlaces' }))
		expect(changes).toHaveBeenCalledTimes(1)
		expect(textarea.value).toMatch(/^Antes .*product\/11\/yogur-11.*\[\/url\], \[url=.*product\/10\/yogur-10.* después$/)
		expect(textarea.value).not.toContain('yogur-12')
		expect(document.activeElement).toBe(textarea)
	})

	it('permite quitar y volver a marcar productos sin duplicarlos y cancelar sin editar el texto', async () => {
		const { input, textarea, list } = await search('yogur 10')
		await screen.findByText('Ingredientes')
		fireEvent.keyDown(input, { key: 'Enter', shiftKey: true })
		fireEvent.click(screen.getByText('Ver selección (1)'))
		fireEvent.click(within(list).getByRole('button', { name: /Quitar de la selección/ }))
		expect((input as HTMLInputElement).value).toBe('yogur 10')
		expect(screen.queryByText('Insertar 1 enlace')).toBeNull()
		fireEvent.keyDown(input, { key: 'Enter', shiftKey: true })
		expect(screen.getByText('Insertar 1 enlace')).toBeTruthy()
		fireEvent.keyDown(input, { key: 'Escape' })
		expect(textarea.value).toBe('Antes  después')
		expect(textarea.selectionStart).toBe(6)
	})

	it('centra el inicio y separa los productos por líneas al insertarlos en un borrador vacío', async () => {
		const { input, textarea } = await search('')
		expect(screen.getByRole('dialog').dataset.start).toBe('true')
		textarea.value = ''
		fireEvent.change(input, { target: { value: 'yogur' } })
		await screen.findByText('Ingredientes')
		expect(screen.getByRole('dialog').dataset.start).toBe('false')
		fireEvent.keyDown(input, { key: 'Enter', shiftKey: true })
		fireEvent.keyDown(input, { key: 'ArrowDown' })
		fireEvent.keyDown(input, { key: 'Enter', shiftKey: true })
		fireEvent.keyDown(input, { key: 'Enter' })
		expect(textarea.value.split('\n')).toHaveLength(2)
		expect(textarea.value).toContain('[/url]\n[url=')
	})

	it('permite consultar dos fichas, ampliar la etiqueta e insertar solo la opción elegida', async () => {
		message.mockImplementation(async (name, data) => name === 'getMercadonaCatalog' ? items : {
			...product, id: data.id, ingredients: 'Ingredientes del producto ' + data.id,
		})
		const { input, textarea, list } = await search()
		await screen.findByText('Ingredientes del producto 10')
		fireEvent.click(within(list).getAllByRole('row')[1])
		await screen.findByText('Ingredientes del producto 11')
		expect(screen.queryByText('Ingredientes del producto 10')).toBeNull()
		expect(screen.getByText('Contiene').parentElement?.textContent).toBe('Contiene leche.')
		expect(screen.getByText('Puede contener').parentElement?.textContent).toBe('Puede contener leche.')
		expect(screen.queryByText('Leer más')).toBeNull()
		expect(textarea.value).toBe('Antes  después')
		const trigger = screen.getByRole('button', { name: 'Ver etiqueta' })
		fireEvent.click(trigger)
		const gallery = screen.getByRole('dialog', { name: /Fotos de/ })
		expect(within(gallery).getByAltText('Etiqueta de Yogur natural')).toBeTruthy()
		fireEvent.click(within(gallery).getByRole('button', { name: 'Cerrar' }))
		expect(document.activeElement).toBe(trigger)
		expect(input.getAttribute('aria-activedescendant')).toBe('md-option-11')
		expect(textarea.value).toBe('Antes  después')
		fireEvent.click(screen.getByRole('button', { name: 'Insertar enlace' }))
		expect(textarea.value).toBe('Antes [url=https://tienda.mercadona.es/product/11/yogur-11]Yogur natural (6 ud. · 750 g)[/url] después')
		expect(document.activeElement).toBe(textarea)
	})

	it('separa los avisos y conserva cada código en su grupo sin interpretarlo', async () => {
		message.mockResolvedValueOnce(items).mockResolvedValueOnce({
			...product, allergens: 'Contiene leche. Puede contener st. Contiene sh. Contiene gb. Puede contener soja. Contiene trigo.',
		})
		const { textarea } = await search('yogur 10')
		const summary = await screen.findByText('3 códigos sin descripción')
		expect(screen.getByText('leche, trigo.', { exact: false })).toBeTruthy()
		expect(screen.getByText('soja.', { exact: false })).toBeTruthy()
		fireEvent.click(summary)
		const codes = summary.closest('details')!
		expect(codes.open).toBe(true)
		expect(codes.textContent).toContain('Contiene sh, gb.')
		expect(codes.textContent).toContain('Puede contener st.')
		expect(textarea.value).toBe('Antes  después')
	})

	it('conserva literalmente los formatos de alérgenos desconocidos', () => {
		expect(groupAllergens('Contiene leche. Elaborado en una fábrica que usa soja.')).toBeNull()
		expect(groupAllergens('Contiene leche; puede contener soja.')).toBeNull()
	})

	it('despliega los ingredientes largos sin perder la etiqueta y vuelve a plegarlos al cambiar de producto', async () => {
		const height = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(function (this: HTMLElement) {
			return this.classList.contains('md-clamped') ? 300 : 0
		})
		try {
			const { input, textarea } = await search()
			const toggle = await screen.findByRole('button', { name: 'Leer más' })
			const body = document.getElementById(toggle.getAttribute('aria-controls')!)!
			expect(body.classList.contains('md-clamped')).toBe(true)
			fireEvent.click(toggle)
			expect(body.classList.contains('md-clamped')).toBe(false)
			expect(toggle.getAttribute('aria-expanded')).toBe('true')
			fireEvent.click(screen.getByRole('button', { name: 'Ver etiqueta' }))
			fireEvent.click(within(screen.getByRole('dialog', { name: /Fotos de/ })).getByRole('button', { name: 'Cerrar' }))
			expect(screen.getByRole('button', { name: 'Leer menos' })).toBe(toggle)
			fireEvent.keyDown(input, { key: 'ArrowDown' })
			expect((await screen.findByRole('button', { name: 'Leer más' })).getAttribute('aria-expanded')).toBe('false')
			expect(textarea.value).toBe('Antes  después')
		} finally {
			height.mockRestore()
		}
	})

	it('distingue la ausencia de información de los avisos del proveedor', async () => {
		message.mockResolvedValueOnce(items).mockResolvedValueOnce({
			...product, ingredients: null, allergens: null, photos: [{ full: 'foto.jpg', label: false }],
		})
		const { textarea } = await search('yogur 10')
		await screen.findByText(/no ha facilitado la lista de ingredientes/)
		expect(screen.getByText(/no ha facilitado información sobre alérgenos/)).toBeTruthy()
		expect(screen.queryByText('Ver etiqueta')).toBeNull()
		expect(screen.getByRole('button', { name: 'Ver fotos' })).toBeTruthy()
		fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
		expect(textarea.value).toBe('Antes  después')
	})

	it('protege Intro antes y después del evento scroll y permite volver a elegir con flechas', async () => {
		const { input, list, textarea } = await search()
		await screen.findAllByText('6 ud. · 750 g')
		list.scrollTop = 456
		fireEvent.keyDown(input, { key: 'Enter' })
		expect(textarea.value).toBe('Antes  después')
		fireEvent.scroll(list)
		expect(input.getAttribute('aria-activedescendant')).toBeNull()
		fireEvent.keyDown(input, { key: 'Enter' })
		expect(screen.queryByRole('row', { selected: true })).toBeNull()
		fireEvent.keyDown(input, { key: 'ArrowDown' })
		expect(input.getAttribute('aria-activedescendant')).toBe('md-option-16')
		const options = screen.getAllByRole('row')
		fireEvent.pointerMove(options[options.length - 1], { pointerType: 'mouse' })
		fireEvent.keyDown(input, { key: 'Enter' })
		expect(textarea.value).toBe('Antes [url=https://tienda.mercadona.es/product/16/yogur-16]Yogur natural (6 ud. · 750 g)[/url] después')
		expect(document.activeElement).toBe(textarea)
	})

	it('descarta la selección al salir de vista y no inserta durante la carga', async () => {
		const { input, list, textarea } = await search()
		fireEvent.keyDown(input, { key: 'Enter' })
		expect(textarea.value).toBe('Antes  después')
		list.scrollTop = 152
		fireEvent.scroll(list)
		expect(input.hasAttribute('aria-activedescendant')).toBe(false)
		fireEvent.keyDown(input, { key: 'ArrowUp' })
		expect(input.getAttribute('aria-activedescendant')).toBe('md-option-17')
		fireEvent.keyDown(input, { key: 'Escape' })
		expect(textarea.selectionStart).toBe(6)
		expect(document.activeElement).toBe(textarea)
	})

	it('ofrece quitar la cantidad sin modificar la consulta por su cuenta', async () => {
		expect(withoutQuantity('yogur 0,75 kg')).toBe('yogur')
		expect(withoutQuantity('83202.1')).toBe('')
		const { input } = await search('yogur 750g')
		expect((input as HTMLInputElement).value).toBe('yogur 750g')
		fireEvent.click(screen.getByText('Buscar «yogur» sin la cantidad'))
		expect((input as HTMLInputElement).value).toBe('yogur')
		expect(document.activeElement).toBe(input)
	})

	it('permite reintentar una ficha fallida sin perder lo escrito', async () => {
		message.mockResolvedValueOnce(items).mockRejectedValueOnce(new Error('Sin ficha'))
		const { input } = await search('yogur 10')
		await screen.findByText(/Ficha no disponible/)
		fireEvent.click(screen.getByText('Reintentar'))
		await screen.findAllByText('6 ud. · 750 g')
		expect((input as HTMLInputElement).value).toBe('yogur 10')
	})
})

const link = (id: number) => `<a href="https://tienda.mercadona.es/product/${id}/yogur">Yogur natural</a>`
async function thread(html: string) {
	document.body.innerHTML = `<article class="post-contents">${html}</article>`
	await act(async () => initMercadonaEmbeds())
}

describe('fichas de Mercadona en el hilo', () => {
	it('agrupa productos sin cortar la frase, respeta otras secciones e ignora código', async () => {
		await thread(`<p>Entre ${link(10)} y ${link(11)}, el segundo.</p><p>Otro mensaje.</p><p>${link(12)}</p><p>${link(13)}</p><pre>${link(14)}</pre>`)
		expect(screen.getAllByRole('complementary')).toHaveLength(2)
		expect(screen.getAllByRole('button', { name: 'Etiqueta' })).toHaveLength(4)
		expect(document.querySelector('p')?.textContent).toBe('Entre Yogur natural y Yogur natural, el segundo.')
		expect(document.querySelectorAll('a[hidden]')).toHaveLength(2)
		act(() => teardownMercadonaEmbeds())
		expect(document.querySelectorAll('a[hidden]')).toHaveLength(0)
	})

	it('separa los avisos antes de los ingredientes y restaura el foco de la galería', async () => {
		await thread(`<p>${link(10)}</p>`)
		fireEvent.click(screen.getByText('Ingredientes y alérgenos'))
		expect(screen.getByText('Contiene').parentElement?.textContent).toBe('Contiene leche.')
		expect(screen.getByText('Puede contener').parentElement?.textContent).toBe('Puede contener leche.')
		expect(screen.getAllByRole('heading').map(el => el.textContent)).toEqual(['Alérgenos', 'Ingredientes'])
		expect(screen.getByText(product.ingredients)).toBeTruthy()
		const trigger = screen.getByRole('button', { name: 'Ver etiqueta' })
		fireEvent.click(trigger)
		expect(screen.getByAltText('Etiqueta de Yogur natural')).toBeTruthy()
		const next = screen.getByRole('button', { name: 'Siguiente' })
		next.focus()
		fireEvent.click(next)
		expect(screen.getByText('1 de 2')).toBeTruthy()
		expect(document.activeElement).toBe(next)
		fireEvent.click(next)
		expect(document.activeElement).toBe(next)
		fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
		await waitFor(() => expect(document.activeElement).toBe(trigger))
	})

	it('permite leer los códigos e ingredientes largos sin mover el hilo ni desplegar otra ficha', async () => {
		message.mockResolvedValueOnce({ ...product, allergens: 'Contiene leche. Contiene sh. Puede contener st.', ingredients: 'Cacao, '.repeat(100) + 'azúcar.' })
		const height = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(function (this: HTMLElement) {
			return this.classList.contains('md-clamped') ? 300 : 0
		})
		try {
			await thread(`<p>Entre ${link(10)} y ${link(11)}, el primero.</p>`)
			const [first, second] = screen.getAllByRole('button', { name: 'Detalles' })
			expect(screen.queryByText('Alérgenos')).toBeNull()
			fireEvent.click(first)
			const details = screen.getByRole('group', { name: 'Alérgenos e ingredientes' })
			expect(document.getElementById(first.getAttribute('aria-controls')!)?.contains(details)).toBe(true)
			fireEvent.click(screen.getByText('2 códigos sin descripción'))
			expect(details.textContent).toContain('Contiene sh.')
			expect(details.textContent).toContain('Puede contener st.')
			fireEvent.click(screen.getByText('Leer más'))
			expect(screen.getByText('Leer menos').getAttribute('aria-expanded')).toBe('true')
			expect(second.getAttribute('aria-expanded')).toBe('false')
			details.scrollTop = 320
			fireEvent.click(screen.getByText('Leer menos'))
			expect(details.scrollTop).toBe(0)
			fireEvent.click(first)
			expect(screen.queryByText('Leer más')).toBeNull()
			expect(document.querySelector('p')?.textContent).toBe('Entre Yogur natural y Yogur natural, el primero.')
		} finally {
			height.mockRestore()
		}
	})

	it('muestra la información adicional directamente si solo hay datos de conservación', async () => {
		message.mockResolvedValueOnce({ ...product, ingredients: null, allergens: null })
		await thread(`<p>${link(10)}</p>`)
		fireEvent.click(screen.getByRole('button', { name: 'Información del producto' }))
		expect(screen.getByText('En frío')).toBeTruthy()
		expect(screen.queryByText('Más información del producto')).toBeNull()
		expect(screen.queryByText('Alérgenos')).toBeNull()
	})

	it('detecta enlaces añadidos al hilo y separa líneas antiguas', async () => {
		await thread('<p>Primero.</p>')
		await act(async () => document.querySelector('article')!.insertAdjacentHTML('beforeend', `${link(10)} o ${link(11)}.<br>${link(12)}`))
		expect(screen.getAllByRole('complementary')).toHaveLength(2)
		expect(screen.getAllByRole('button', { name: 'Etiqueta' })).toHaveLength(2)
		expect(screen.getByRole('button', { name: 'Ver etiqueta' })).toBeTruthy()
	})

	it.each(['p', 'div'])('sustituye los cinco enlaces y saltos de la vista previa en %s y los restaura al desmontar', async tag => {
		const lines = [10, 11, 12, 13, 14].map(id => link(id).replace('Yogur natural', 'Yogur natural (6 ud. · 750&nbsp;g)')).join('<br>\n')
		await thread(`<${tag}>${lines}</${tag}>`)
		const group = screen.getByRole('complementary', { name: 'Productos de Mercadona' })
		expect(within(group).getAllByRole('link')).toHaveLength(5)
		expect(screen.getAllByRole('link')).toHaveLength(5)
		expect(document.querySelectorAll('br:not([hidden])')).toHaveLength(0)
		expect(document.querySelectorAll('a[hidden]')).toHaveLength(5)
		act(() => teardownMercadonaEmbeds())
		expect(document.querySelectorAll('[hidden]')).toHaveLength(0)
		expect(document.querySelectorAll('br')).toHaveLength(4)
	})

	it('respeta frases, enlaces personalizados y productos sin ficha entre líneas de productos', async () => {
		message.mockImplementation(async (_name, { id }) => {
			if (id === '12') throw Error('Sin ficha')
			return { ...product, id }
		})
		await thread(`<p>Prueba ${link(10)}.<br>${link(11)}<br>${link(12)}<br>${link(13).replace('Yogur natural', 'Mi favorito')}</p>`)
		const sources = [...document.querySelectorAll<HTMLAnchorElement>('article > p > a')]
		expect(sources.map(a => a.hidden)).toEqual([false, true, false, false])
		expect(screen.getByRole('link', { name: 'Mi favorito' })).toBeTruthy()
		expect(screen.getByRole('link', { name: 'Abrir en Mercadona' })).toBeTruthy()
	})
})

describe('ciclo de vida de las fichas', () => {
	it('recupera las fuentes serializadas antes de esperar a que entren en pantalla', async () => {
		const observed = new Set<Element>()
		let intersect: (target: Element) => void
		vi.stubGlobal('IntersectionObserver', class {
			constructor(callback: IntersectionObserverCallback) {
				intersect = target => callback([{ target, isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver)
			}
			observe(target: Element) { observed.add(target) }
			unobserve(target: Element) { observed.delete(target) }
			disconnect() { observed.clear() }
		})
		await thread(`<p>${link(10)}</p><p>${link(11)}</p><p hidden>Oculto por el foro</p>`)
		await act(async () => intersect([...observed][0]))
		const saved = document.body.innerHTML
		expect(document.querySelectorAll('p[hidden]')).toHaveLength(3)
		await act(async () => { document.body.innerHTML = '' })
		expect(roots.size).toBe(0)
		await act(async () => { document.body.innerHTML = saved })
		expect(observed.size).toBe(2)
		expect(document.querySelectorAll('p[hidden]')).toHaveLength(1)
		expect(document.querySelector('a[hidden]')).toBeNull()
		expect(document.querySelector('[data-mvp-mercadona-card]')).toBeNull()
		await act(async () => intersect([...observed][0]))
		expect(screen.getAllByRole('complementary')).toHaveLength(1)
		expect(screen.getAllByRole('link')).toHaveLength(2)
	})

	it('muestra el texto nuevo si se reutiliza el párrafo y se elimina el enlace', async () => {
		await thread(`<p>${link(10)}</p>`)
		const paragraph = document.querySelector('p')!
		expect(paragraph.hidden).toBe(true)
		await act(async () => { paragraph.textContent = 'He retirado el producto.' })
		expect(paragraph.hidden).toBe(false)
		expect(screen.queryByRole('complementary')).toBeNull()
		expect(roots.size).toBe(0)
	})

	it('reacciona a cambios de texto y destino aunque se reutilice el enlace', async () => {
		await thread(`<p>${link(10)}</p>`)
		const source = document.querySelector('a')!
		await act(async () => { source.firstChild!.nodeValue = 'Mi favorito' })
		expect(source.hidden).toBe(false)
		await act(async () => { source.href = 'https://tienda.mercadona.es/product/11/otro' })
		expect(within(screen.getByRole('complementary')).getByRole('link').getAttribute('href')).toBe(source.href)
		await act(async () => { source.href = 'https://example.com' })
		expect(screen.queryByRole('complementary')).toBeNull()
		expect(source.hidden).toBe(false)
	})

	it('mantiene cada grupo junto a su comentario entre saltos de línea', async () => {
		await thread(`<p>${link(10)}<br>Sobre el primero.<br>${link(11)}<br>${link(12)}</p>`)
		const [single, group] = screen.getAllByRole('complementary')
		const prose = [...document.querySelector('p')!.childNodes].find(n => n.textContent === 'Sobre el primero.')!
		expect(single.compareDocumentPosition(prose) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
		expect(group.compareDocumentPosition(prose) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy()
		expect(within(group).getAllByRole('link')).toHaveLength(2)
	})

	it('actualiza el BBCode en el Shadow DOM de la vista previa sin tocar el hilo', async () => {
		await thread(`<p>${link(10)}</p>`)
		const bbcode = (id: number) => `[url=https://tienda.mercadona.es/product/${id}/yogur]Yogur natural[/url]`
		const preview = render(<MVPreview content={bbcode(11)}/>)
		const shadow = preview.container.firstElementChild!.shadowRoot!
		await waitFor(() => expect(shadow.querySelector('.md-single a')?.getAttribute('href')).toContain('/11/'))
		preview.rerender(<MVPreview content={bbcode(12) + '\n' + bbcode(13)}/>)
		await waitFor(() => expect(shadow.querySelectorAll('.md-group a')).toHaveLength(2))
		expect(shadow.querySelector('.md-single')).toBeNull()
		preview.rerender(<MVPreview content="Mensaje corregido"/>)
		await waitFor(() => expect(shadow.querySelector('aside')).toBeNull())
		expect(shadow.querySelector('p')?.textContent).toBe('Mensaje corregido')
		expect(roots.size).toBe(1)
		expect(screen.getByRole('complementary')).toBeTruthy()
	})
})

it('conserva los enlaces no alimentarios sin añadir fichas vacías ni alterar el formato individual', async () => {
	message.mockImplementation(async (_name, { id }) => id === '10' ? null : { ...product, id })
	await thread(`<p>${link(10)}</p><p>${link(11)}</p>`)
	expect(document.querySelector('p')!.hidden).toBe(false)
	expect(screen.getByRole('complementary', { name: 'Ficha de Mercadona' })).toBeTruthy()
	await act(async () => { document.querySelector('article')!.innerHTML = link(10) })
	expect(screen.queryByRole('complementary')).toBeNull()
	expect(screen.getByRole('link')).toBeTruthy()
})

it('retira del selector una referencia que ha cambiado a una categoría no alimentaria', async () => {
	message.mockResolvedValueOnce(items).mockResolvedValueOnce(null)
	const { textarea } = await search('yogur 10')
	await screen.findByText('No se han encontrado productos.')
	expect(screen.queryByRole('button', { name: 'Insertar solo enlace' })).toBeNull()
	expect(textarea.value).toBe('Antes  después')
})
