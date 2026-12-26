/**
 * Keeps the service access mirror up to date and opens the permission window for content scripts.
 */
import { browser } from 'wxt/browser'
import { getServiceOrigins, isServiceId, type ServiceId } from '@/constants/optional-services'
import { logger } from '@/lib/logger'
import { onMessage } from '@/lib/messaging'
import { declineServiceAccess, syncServiceAccess } from '@/lib/service-access'

const WINDOW_SIZE = { width: 480, height: 460 }

function refresh(): void {
	syncServiceAccess().catch(error => logger.warn('Could not sync service access', error))
}

/** Centers the window over the browser window the user is looking at. */
async function getCenteredPosition(): Promise<{ left?: number; top?: number }> {
	const { left, top, width, height } = await browser.windows.getLastFocused()
	if (left === undefined || top === undefined || !width || !height) return {}
	return {
		left: Math.round(left + Math.max(0, width - WINDOW_SIZE.width) / 2),
		top: Math.round(top + Math.max(0, height - WINDOW_SIZE.height) / 2),
	}
}

async function openPermissionWindow(service: ServiceId): Promise<void> {
	const url = browser.runtime.getURL(`/permissions.html?service=${service}`)
	try {
		const position = await getCenteredPosition()
		await browser.windows.create({
			url,
			type: 'popup',
			...WINDOW_SIZE,
			...position,
		})
	} catch {
		// Firefox for Android has no windows API.
		await browser.tabs.create({ url })
	}
}

/**
 * Chromium carries the forum click over to the background, but only until the first `await`.
 * Firefox always refuses, so it gets our window.
 */
function requestDirectly(service: ServiceId): Promise<void> {
	return browser.permissions.request({ origins: getServiceOrigins(service) }).then(
		async granted => {
			await syncServiceAccess()
			if (!granted) await declineServiceAccess(service)
		},
		() => openPermissionWindow(service)
	)
}

export function setupServiceAccessHandlers(): void {
	onMessage('syncServiceAccess', () => syncServiceAccess())
	onMessage('openServicePermission', ({ data: { service, direct } }) => {
		if (!isServiceId(service)) throw new Error('Unknown service')
		return direct ? requestDirectly(service) : openPermissionWindow(service)
	})

	browser.permissions.onAdded.addListener(refresh)
	browser.permissions.onRemoved.addListener(refresh)
	refresh()
}
