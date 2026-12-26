import { act, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { storage } from '#imports'
import { ServiceAccessGate } from './service-access-gate'

const sendMessage = vi.hoisted(() => vi.fn(() => Promise.resolve()))
vi.mock('@/lib/messaging', () => ({ sendMessage }))

const card = <p>Ficha</p>

describe('ServiceAccessGate', () => {
	beforeEach(() => storage.setItem('local:mvp-service-access', []))

	it('shows the content once the service is allowed, without reloading', async () => {
		render(
			<ServiceAccessGate service="mercadona" fallback={<a href="/x">Enlace</a>}>
				{card}
			</ServiceAccessGate>
		)
		expect(await screen.findByText('Activar Mercadona')).toBeInTheDocument()
		expect(screen.getByText('Enlace')).toBeInTheDocument()
		expect(screen.queryByText('Ficha')).toBeNull()

		await act(() => storage.setItem('local:mvp-service-access', ['mercadona']))
		expect(screen.getByText('Ficha')).toBeInTheDocument()
		expect(screen.queryByText('Enlace')).toBeNull()
	})

	it('opens the permission window from the forum', async () => {
		render(<ServiceAccessGate service="mercadona">{card}</ServiceAccessGate>)
		const button = await screen.findByRole('button', { name: 'Activar' })
		await act(async () => button.click())
		expect(sendMessage).toHaveBeenCalledWith('openServicePermission', {
			service: 'mercadona',
			direct: true,
		})
	})

	it('offers each service once per page and stops when hidden', async () => {
		render(
			<>
				<ServiceAccessGate service="gog" fallback="uno">
					{card}
				</ServiceAccessGate>
				<ServiceAccessGate service="gog" fallback="dos">
					{card}
				</ServiceAccessGate>
			</>
		)
		expect(await screen.findAllByText('Activar GOG')).toHaveLength(1)
		await act(async () => screen.getByRole('button', { name: 'No mostrar' }).click())
		expect(screen.queryByText('Activar GOG')).toBeNull()
		expect(document.body).toHaveTextContent('unodos')
	})

	it('cannot be hidden where the user opened the feature on purpose', async () => {
		await storage.setItem('local:mvp-service-access-dismissed', ['games'])
		render(
			<ServiceAccessGate service="games" persistent>
				{card}
			</ServiceAccessGate>
		)
		expect(await screen.findByText('Activar Videojuegos (IGDB)')).toBeInTheDocument()
		expect(screen.queryByRole('button', { name: 'No mostrar' })).toBeNull()
	})
})
