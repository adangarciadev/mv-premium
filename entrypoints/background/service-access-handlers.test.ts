import { beforeEach, describe, expect, it, vi } from 'vitest'
import { browser } from 'wxt/browser'
import { storage } from '#imports'
import { setupServiceAccessHandlers } from './service-access-handlers'

type Handler = (message: { data: unknown }) => unknown
const handlers = vi.hoisted(() => new Map<string, Handler>())
vi.mock('@/lib/messaging', () => ({
	onMessage: (name: string, handler: Handler) => handlers.set(name, handler),
	sendMessage: vi.fn(),
}))

const request = vi.fn()
const createWindow = vi.fn()
const createTab = vi.fn()
const open = (direct: boolean, service = 'mercadona') =>
	handlers.get('openServicePermission')!({ data: { service, direct } })

beforeEach(() => {
	request.mockReset()
	createWindow.mockReset().mockResolvedValue({})
	createTab.mockReset().mockResolvedValue({})
	Object.assign(browser, {
		permissions: {
			request,
			contains: vi.fn(async () => false),
			onAdded: { addListener: vi.fn() },
			onRemoved: { addListener: vi.fn() },
		},
		windows: {
			create: createWindow,
			getLastFocused: vi.fn(async () => ({ left: 100, top: 50, width: 1480, height: 1060 })),
		},
	})
	browser.runtime.getURL = ((path: string) => `ext:/${path}`) as typeof browser.runtime.getURL
	browser.tabs.create = createTab
	setupServiceAccessHandlers()
})

describe('openServicePermission', () => {
	it('asks the browser synchronously when direct, with no window of ours', async () => {
		request.mockResolvedValue(true)
		const done = open(true)
		expect(request).toHaveBeenCalledWith({ origins: ['https://tienda.mercadona.es/*'] })
		await done
		expect(createWindow).not.toHaveBeenCalled()
	})

	it('tells the waiting page when the user denies the browser dialog', async () => {
		request.mockResolvedValue(false)
		await open(true)
		expect(await storage.getItem('local:mvp-service-access-declined')).toMatchObject({ service: 'mercadona' })
	})

	it('explains it in a centered window when the browser refuses the direct request', async () => {
		request.mockRejectedValue(new Error('user gesture'))
		await open(true)
		expect(createWindow).toHaveBeenCalledWith(expect.objectContaining({ type: 'popup', left: 600, top: 350 }))
	})

	it('confirms in our window first when asked to', async () => {
		await open(false, 'images')
		expect(request).not.toHaveBeenCalled()
		expect(createWindow).toHaveBeenCalledOnce()
	})

	it('uses a tab where windows are not available', async () => {
		Object.assign(browser, { windows: undefined })
		await open(false, 'images')
		expect(createTab).toHaveBeenCalledOnce()
	})

	it('rejects unknown services', () => {
		expect(() => open(true, 'otro')).toThrow()
	})
})
