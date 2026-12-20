import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import headerControls from '@/entrypoints/header-controls-early.content'
import { cleanupNewThreadButton, injectNewThreadButton } from '@/features/new-thread/logic/new-thread-inject'
import { sendMessage } from '@/lib/messaging'
import { injectDashboardButton } from './dashboard-button'
import { hasUnseenChanges } from './lib/whats-new-storage'

vi.mock('@/lib/messaging', () => ({ sendMessage: vi.fn() }))
vi.mock('@/store/settings-store', () => ({ getSettings: async () => ({ dashboardIcon: 'logo' }) }))
vi.mock('@/features/favorite-subforums/logic/storage', () => ({ getFavoriteSubforums: async () => [] }))
vi.mock('./lib/whats-new-storage', () => ({
	hasUnseenChanges: vi.fn(async () => true),
	watchVersionChanges: vi.fn(),
}))

function installHeaderPlaceholders() {
	const early = headerControls as { main(): void }
	early.main()
}

describe('MV Premium header buttons', () => {
	beforeEach(() => {
		document.body.innerHTML = `
			<div id="buscar"></div>
			<ul id="usermenu">
				<li class="avw"><a href="/id/user">User</a></li>
				<li class="f2"><a class="flink" href="/foro/favoritos" title="Favoritos">Favoritos</a></li>
			</ul>
		`
	})

	afterEach(cleanupNewThreadButton)

	it('keeps the dashboard click out of native flyouts registered during page load', async () => {
		installHeaderPlaceholders()

		// The site can bind its flyout triggers before the regular content script runs.
		const openFlyout = vi.fn((event: Event) => event.preventDefault())
		const triggers = document.querySelectorAll<HTMLAnchorElement>('#usermenu a.flink')
		triggers.forEach(link => link.addEventListener('click', openFlyout, true))

		await injectDashboardButton()
		const logo = document.querySelector<HTMLElement>('#usermenu .mv-dashboard-logo')!
		expect(logo).toBeInTheDocument()
		logo.click()
		expect(sendMessage).toHaveBeenCalledWith('openOptionsPage', 'whats-new')
		expect(sendMessage).toHaveBeenCalledTimes(1)
		expect(openFlyout).not.toHaveBeenCalled()

		document.querySelector<HTMLAnchorElement>('.f2 a')!.click()
		expect(openFlyout).toHaveBeenCalledTimes(1)
		expect(triggers).toHaveLength(1)
	})

	it('keeps both extension controls separate from native triggers without placeholders', async () => {
		vi.mocked(hasUnseenChanges).mockResolvedValueOnce(false)
		await injectNewThreadButton()
		await injectDashboardButton()

		const menu = document.getElementById('usermenu')!
		const logo = menu.querySelector<HTMLElement>('.mv-dashboard-logo')!
		expect(logo).toBeInTheDocument()
		logo.click()
		expect(sendMessage).toHaveBeenCalledWith('openOptionsPage', undefined)

		const plus = menu.querySelector<HTMLAnchorElement>('[aria-label="Crear nuevo hilo"]')!
		expect(plus.closest('li')?.nextElementSibling).toBe(logo.closest('li'))
		plus.click()
		expect(plus).toHaveAttribute('aria-expanded', 'true')
		expect(menu.querySelectorAll('a.flink')).toHaveLength(1)
	})
})
