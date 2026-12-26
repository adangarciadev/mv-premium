import { beforeEach, describe, expect, it, vi } from 'vitest'
import { browser } from 'wxt/browser'
import { storage } from '#imports'
import {
	declineServiceAccess,
	ensureServiceAccess,
	getGrantedServices,
	requestServiceAccess,
	revokeServiceAccess,
	syncServiceAccess,
} from './service-access'

const sendMessage = vi.hoisted(() => vi.fn())
vi.mock('@/lib/messaging', () => ({ sendMessage }))

const ACCESS_KEY = 'local:mvp-service-access'
let origins: Set<string>

const permissions = {
	contains: vi.fn(async (query: { origins: string[] }) => query.origins.every(origin => origins.has(origin))),
	request: vi.fn(async (query: { origins: string[] }) => {
		query.origins.forEach(origin => origins.add(origin))
		return true
	}),
	remove: vi.fn(async (query: { origins: string[] }) => {
		query.origins.forEach(origin => origins.delete(origin))
		return true
	}),
}

function setPermissionsApi(api: typeof permissions | undefined) {
	;(browser as unknown as { permissions?: typeof permissions }).permissions = api
}

beforeEach(() => {
	origins = new Set()
	setPermissionsApi(permissions)
	sendMessage.mockReset().mockResolvedValue(undefined)
})

describe('in extension pages', () => {
	it('mirrors only the services whose every origin is allowed', async () => {
		origins.add('https://s4.anilist.co/*').add('https://tienda.mercadona.es/*')
		expect(await syncServiceAccess()).toEqual(['mercadona'])
		expect(await storage.getItem(ACCESS_KEY)).toEqual(['mercadona'])
	})

	it('asks the browser synchronously, while the click still counts', () => {
		void requestServiceAccess('mercadona')
		expect(permissions.request).toHaveBeenCalledWith({
			origins: ['https://tienda.mercadona.es/*'],
		})
	})

	it('keeps shared services when one that needs them is withdrawn', async () => {
		await requestServiceAccess('anime')
		await revokeServiceAccess('anime')
		expect(await getGrantedServices()).toEqual(['images'])
	})
})

describe('in content scripts', () => {
	beforeEach(() => setPermissionsApi(undefined))

	it('continues without asking when the service is already allowed', async () => {
		await storage.setItem(ACCESS_KEY, ['images'])
		expect(await ensureServiceAccess('images')).toBe(true)
		expect(sendMessage).not.toHaveBeenCalled()
	})

	it('asks the background when the mirror does not exist yet', async () => {
		sendMessage.mockResolvedValue(['images'])
		expect(await ensureServiceAccess('images')).toBe(true)
		expect(sendMessage).toHaveBeenCalledExactlyOnceWith('syncServiceAccess')
	})

	it('opens one window for simultaneous requests and resumes when allowed', async () => {
		await storage.setItem(ACCESS_KEY, [])
		const requests = [ensureServiceAccess('images'), ensureServiceAccess('images')]
		await vi.waitFor(() =>
			expect(sendMessage).toHaveBeenCalledWith('openServicePermission', {
				service: 'images',
				direct: true,
			})
		)
		await storage.setItem(ACCESS_KEY, ['images'])
		expect(await Promise.all(requests)).toEqual([true, true])
		expect(sendMessage).toHaveBeenCalledOnce()
	})

	it('confirms before restoring a withdrawn service, which Chromium would do silently', async () => {
		await storage.setItem(ACCESS_KEY, ['images', 'mercadona'])
		setPermissionsApi(permissions)
		origins.add('https://tienda.mercadona.es/*')
		await syncServiceAccess()
		await revokeServiceAccess('mercadona')
		setPermissionsApi(undefined)

		const request = ensureServiceAccess('mercadona')
		await vi.waitFor(() =>
			expect(sendMessage).toHaveBeenCalledWith('openServicePermission', {
				service: 'mercadona',
				direct: false,
			})
		)
		await declineServiceAccess('mercadona')
		expect(await request).toBe(false)

		setPermissionsApi(permissions)
		await requestServiceAccess('mercadona')
		expect(await storage.getItem('local:mvp-service-access-withdrawn')).not.toContain('mercadona')
	})

	it('stops waiting when the user declines that service, not another', async () => {
		await storage.setItem(ACCESS_KEY, [])
		const settled = vi.fn()
		const request = ensureServiceAccess('images').then(settled)
		await vi.waitFor(() => expect(sendMessage).toHaveBeenCalled())
		await declineServiceAccess('steam')
		expect(settled).not.toHaveBeenCalled()
		await declineServiceAccess('images')
		await request
		expect(settled).toHaveBeenCalledWith(false)
	})

	it('gives up when the window cannot be opened', async () => {
		await storage.setItem(ACCESS_KEY, [])
		sendMessage.mockRejectedValue(new Error('no background'))
		expect(await ensureServiceAccess('images')).toBe(false)
	})
})
