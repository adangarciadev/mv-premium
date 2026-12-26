/**
 * Runtime access to optional third-party services.
 *
 * Content scripts have no `permissions` API, so extension contexts mirror the granted services in
 * storage and content scripts read and watch that mirror. Requests from the forum go through a
 * small extension window (entrypoints/permissions), because browsers only accept
 * `permissions.request` from an extension page and inside a user gesture.
 */
import { storage } from '#imports'
import { browser } from 'wxt/browser'
import { STORAGE_KEYS } from '@/constants/storage-keys'
import { OPTIONAL_SERVICES, SERVICE_IDS, getServiceOrigins, type ServiceId } from '@/constants/optional-services'
import { logger } from '@/lib/logger'
import { sendMessage } from '@/lib/messaging'

const PROMPT_TIMEOUT_MS = 3 * 60 * 1000

const accessStorage = storage.defineItem<ServiceId[] | null>(`local:${STORAGE_KEYS.SERVICE_ACCESS}`, {
	defaultValue: null,
})
const dismissedStorage = storage.defineItem<ServiceId[]>(`local:${STORAGE_KEYS.SERVICE_ACCESS_DISMISSED}`, {
	defaultValue: [],
})
const declinedStorage = storage.defineItem<{
	service: ServiceId
	at: number
} | null>(`local:${STORAGE_KEYS.SERVICE_ACCESS_DECLINED}`, {
	defaultValue: null,
})
/** Services the user turned off after having allowed them, here or in the browser's settings. */
const withdrawnStorage = storage.defineItem<ServiceId[]>(`local:${STORAGE_KEYS.SERVICE_ACCESS_WITHDRAWN}`, {
	defaultValue: [],
})

// ---------------------------------------------------------------------------
// Extension contexts only (background, dashboard, permission window)
// ---------------------------------------------------------------------------

export function hasServiceAccess(service: ServiceId): Promise<boolean> {
	return browser.permissions.contains({ origins: getServiceOrigins(service) })
}

/** Refreshes the storage mirror from the browser's real permissions. */
export async function syncServiceAccess(): Promise<ServiceId[]> {
	const access = await Promise.all(SERVICE_IDS.map(hasServiceAccess))
	const granted = SERVICE_IDS.filter((_, index) => access[index])
	const previous = await accessStorage.getValue()
	const withdrawn = await withdrawnStorage.getValue()
	const nowWithdrawn = SERVICE_IDS.filter(
		service => !granted.includes(service) && (withdrawn.includes(service) || previous?.includes(service))
	)
	// Before the mirror, so that a simultaneous sync never misses the change.
	if (withdrawn.join() !== nowWithdrawn.join()) await withdrawnStorage.setValue(nowWithdrawn)
	if (!previous || previous.join() !== granted.join()) await accessStorage.setValue(granted)
	return granted
}

/** Withdraws only the origins owned by this service, so those it depends on keep working. */
export async function revokeServiceAccess(service: ServiceId): Promise<void> {
	await browser.permissions.remove({
		origins: [...OPTIONAL_SERVICES[service].origins],
	})
	await syncServiceAccess()
}

export function declineServiceAccess(service: ServiceId): Promise<void> {
	return declinedStorage.setValue({ service, at: Date.now() })
}

// ---------------------------------------------------------------------------
// Any context
// ---------------------------------------------------------------------------

export async function getGrantedServices(): Promise<ServiceId[]> {
	// Empty only until the background's first run after installing or updating.
	return (await accessStorage.getValue()) ?? (await sendMessage('syncServiceAccess'))
}

export function watchGrantedServices(callback: (granted: ServiceId[]) => void): () => void {
	return accessStorage.watch(value => {
		if (value) callback(value)
	})
}

export const getDismissedServices = () => dismissedStorage.getValue()

export function watchDismissedServices(callback: (dismissed: ServiceId[]) => void): () => void {
	return dismissedStorage.watch(value => callback(value ?? []))
}

/** Stops offering a service inside threads. It stays available in the dashboard. */
export async function dismissService(service: ServiceId): Promise<void> {
	const dismissed = await dismissedStorage.getValue()
	if (!dismissed.includes(service)) await dismissedStorage.setValue([...dismissed, service])
}

const pendingPrompts = new Map<ServiceId, Promise<boolean>>()

function promptForService(service: ServiceId, direct = true): Promise<boolean> {
	return new Promise(resolve => {
		const openedAt = Date.now()
		const finish = (granted: boolean) => {
			clearTimeout(timer)
			unwatchAccess()
			unwatchDeclined()
			resolve(granted)
		}
		const unwatchAccess = watchGrantedServices(granted => {
			if (granted.includes(service)) finish(true)
		})
		const unwatchDeclined = declinedStorage.watch(value => {
			if (value?.service === service && value.at >= openedAt) finish(false)
		})
		const timer = setTimeout(() => finish(false), PROMPT_TIMEOUT_MS)

		sendMessage('openServicePermission', { service, direct }).catch(error => {
			logger.warn('Could not open the permission window', error)
			finish(false)
		})
	})
}

/**
 * Resolves to true once the service is usable, asking the user first when it is not.
 * Withdrawn services always get our window, because Chromium gives back a permission it already
 * granted once without asking the user.
 */
export async function ensureServiceAccess(service: ServiceId): Promise<boolean> {
	try {
		if ((await getGrantedServices()).includes(service)) return true
	} catch (error) {
		logger.warn('Could not read service access', error)
		return false
	}

	const pending = pendingPrompts.get(service)
	if (pending) return pending

	const prompt = withdrawnStorage
		.getValue()
		.then(withdrawn => promptForService(service, !withdrawn.includes(service)))
		.finally(() => pendingPrompts.delete(service))
	pendingPrompts.set(service, prompt)
	return prompt
}

/**
 * Call it directly from a click handler, before any `await`: extension pages show the browser
 * dialog right away and browsers discard the user gesture after asynchronous work.
 */
export function requestServiceAccess(service: ServiceId): Promise<boolean> {
	if (!browser.permissions?.request) return promptForService(service)

	return browser.permissions.request({ origins: getServiceOrigins(service) }).then(async granted => {
		await syncServiceAccess()
		return granted
	})
}
