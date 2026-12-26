import { beforeEach, describe, expect, it, vi } from 'vitest'
import config from '../../wxt.config'

const mockOnMessage = vi.hoisted(() => vi.fn())

// Load the manifest factory without starting WXT's Node-only build tooling in jsdom.
vi.mock('wxt', () => ({ defineConfig: (config: unknown) => config }))

vi.mock('@/lib/messaging', () => ({
	onMessage: mockOnMessage,
}))

import { setupMvUserAvatarHandler, setupTwitterLiteHandler } from './api-handlers'

type MessageHandler = (message: { data: { tweetUrl: string } }) => Promise<unknown>
type MvUserAvatarHandler = (message: { data: { username: string } }) => Promise<unknown>
type MvUserSearchHandler = (message: { data: { query: string } }) => Promise<unknown>

describe('setupTwitterLiteHandler', () => {
	const handlers = new Map<string, MessageHandler>()

	beforeEach(() => {
		handlers.clear()
		mockOnMessage.mockReset()
		mockOnMessage.mockImplementation((name: string, handler: MessageHandler) => {
			handlers.set(name, handler)
		})
		vi.restoreAllMocks()
	})

	it('loads the tweet from X directly when syndication returns 403', async () => {
		const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async url => {
			const endpoint = new URL(String(url))
			if (endpoint.origin === 'https://publish.x.com' && endpoint.pathname === '/oembed') {
				return Response.json({
					author_name: 'Usuario Real',
					author_url: 'https://x.com/usuario',
					html: '<blockquote class="twitter-tweet"><p>Texto del tweet <a href="https://t.co/abc123">pic.x.com/abc123</a></p>&mdash; Usuario Real (@usuario)</blockquote>',
				})
			}
			return new Response(null, { status: 403 })
		})

		setupTwitterLiteHandler()
		const tweetUrl = 'https://twitter.com/x/status/1234567890123456789'
		const result = await handlers.get('fetchTweetLiteData')?.({ data: { tweetUrl } })

		expect(result).toMatchObject({
			success: true,
			data: { username: 'usuario', displayName: 'Usuario Real', text: 'Texto del tweet pic.x.com/abc123', hasMedia: true },
		})
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('https://publish.x.com/oembed?url=' + encodeURIComponent(tweetUrl)),
			expect.anything()
		)
	})

	it('restores avatars, photos and counts for a public oEmbed tweet when syndication is forbidden', async () => {
		const id = '2134452253725692401'
		const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async url => {
			switch (new URL(String(url)).hostname) {
				case 'publish.x.com':
					return Response.json({
						author_name: 'Legion Hoops',
						author_url: 'https://x.com/LegionHoops',
						html: '<blockquote><p>Texto desde X pic.twitter.com/abc123</p></blockquote>',
					})
				case 'api.fxtwitter.com':
					return Response.json({
						code: 200,
						status: {
							type: 'status', id, text: 'Different text',
							author: {
								screen_name: 'LegionHoops', avatar_url: 'https://pbs.twimg.com/profile_images/123/avatar.jpg',
								verification: { verified: true, type: 'individual' },
							},
							media: { photos: [
								{ url: 'https://pbs.twimg.com/media/photo1.jpg?name=orig' },
								{ url: 'https://pbs.twimg.com/media/photo2.jpg?name=orig' },
							] },
							replies: 227, reposts: 443, quotes: 192, likes: 12108,
							created_at: 'Sun Dec 20 00:54:08 +0000 2026',
							replying_to: null,
						},
					})
				default:
					return new Response(null, { status: 403 })
			}
		})

		setupTwitterLiteHandler()
		const tweetUrl = `https://twitter.com/x/status/${id}?ref=forum`
		const result = await handlers.get('fetchTweetLiteData')?.({ data: { tweetUrl } })

		expect(result).toMatchObject({
			success: true,
			data: {
				username: 'LegionHoops', displayName: 'Legion Hoops', text: 'Texto desde X pic.twitter.com/abc123',
				authorAvatarUrl: 'https://pbs.twimg.com/profile_images/123/avatar.jpg',
				isVerified: true, createdAt: expect.stringContaining('2026'),
				replyCount: 227, retweetCount: 443, quoteCount: 192, likeCount: 12108,
				hasMedia: true,
				mediaUrls: ['https://pbs.twimg.com/media/photo1.jpg?name=medium', 'https://pbs.twimg.com/media/photo2.jpg?name=medium'],
			},
		})
		expect(fetchMock).toHaveBeenCalledWith(`https://api.fxtwitter.com/2/status/${id}`, expect.objectContaining({
			credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error',
		}))
		expect(fetchMock).toHaveBeenCalledTimes(3)
	})

	it('does not send an unavailable tweet to the metadata provider', async () => {
		const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(null, { status: 404 }))
		setupTwitterLiteHandler()
		const result = await handlers.get('fetchTweetLiteData')?.({ data: { tweetUrl: 'https://x.com/i/status/123' } })
		expect(result).toMatchObject({ success: false })
		expect(fetchMock.mock.calls.some(([url]) => String(url).includes('api.fxtwitter.com'))).toBe(false)
	})

	it.each(['chrome', 'firefox'])('allows tweet providers in the %s manifest and connection policy', async browser => {
		const options = {
			browser,
			mode: 'production',
			command: 'build',
			manifestVersion: browser === 'firefox' ? 2 : 3,
		} as const
		const manifest = await (typeof config.manifest === 'function' ? config.manifest(options) : config.manifest)
		const policy = manifest?.content_security_policy
		const csp = typeof policy === 'string' ? policy : policy?.extension_pages

		const optional = manifest?.optional_host_permissions ?? manifest?.optional_permissions
		expect(optional).toContain('https://publish.x.com/*')
		expect(optional).toContain('https://cdn.syndication.twimg.com/*')
		// FxTwitter allows any origin, so it needs no permission.
		for (const origin of ['https://publish.x.com', 'https://cdn.syndication.twimg.com', 'https://api.fxtwitter.com']) {
			expect(csp?.match(/connect-src\s+([^;]+)/)?.[1].split(/\s+/)).toContain(origin)
		}
	})

	it('returns tweet data from syndication when oEmbed is unavailable', async () => {
		const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async url => {
			const requestUrl = String(url)
			if (requestUrl.startsWith('https://publish.x.com/oembed')) {
				return new Response(null, { status: 404 })
			}

			if (requestUrl.startsWith('https://cdn.syndication.twimg.com/tweet-result')) {
				return Response.json({
					id_str: '1234567890123456789',
					text: 'Texto cargado desde syndication',
					created_at: '2026-05-29T10:15:00.000Z',
					favorite_count: 12,
					user: {
						name: 'Usuario Real',
						screen_name: 'usuario',
						verified: true,
						profile_image_url_https: 'https://pbs.twimg.com/profile_images/1/avatar_normal.jpg',
					},
				})
			}

			return new Response(null, { status: 500 })
		})

		setupTwitterLiteHandler()
		const handler = handlers.get('fetchTweetLiteData')
		expect(handler).toBeTruthy()

		const result = await handler?.({ data: { tweetUrl: 'https://x.com/usuario/status/1234567890123456789' } })

		expect(result).toEqual({
			success: true,
			data: expect.objectContaining({
				username: 'usuario',
				displayName: 'Usuario Real',
				text: 'Texto cargado desde syndication',
				url: 'https://twitter.com/usuario/status/1234567890123456789',
				isVerified: true,
				likeCount: 12,
				authorAvatarUrl: 'https://pbs.twimg.com/profile_images/1/avatar_normal.jpg',
			}),
		})
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining('https://cdn.syndication.twimg.com/tweet-result'),
			expect.objectContaining({
				headers: { Accept: 'application/json' },
			})
		)
		expect(fetchMock.mock.calls.some(([url]) => String(url).includes('api.fxtwitter.com'))).toBe(false)
	})
})

describe('setupMvUserAvatarHandler', () => {
	const handlers = new Map<string, MessageHandler>()

	beforeEach(() => {
		handlers.clear()
		mockOnMessage.mockReset()
		mockOnMessage.mockImplementation((name: string, handler: MessageHandler) => {
			handlers.set(name, handler)
		})
		vi.restoreAllMocks()
	})

	it('resolves avatars from a Mediavida JSON payload served as text', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(
			new Response(
				JSON.stringify({
					suggestions: [
						{
							value: 'ImportedUser',
							data: {
								nombre: 'ImportedUser',
								avatar: 'imported-user.png',
							},
						},
					],
				}),
				{ status: 200, headers: { 'content-type': 'text/plain' } }
			)
		)

		setupMvUserAvatarHandler()
		const handler = handlers.get('resolveMvUserAvatar') as unknown as MvUserAvatarHandler | undefined

		const result = await handler?.({ data: { username: 'ImportedUser' } })

		expect(result).toEqual({
			success: true,
			username: 'ImportedUser',
			avatarUrl: 'https://www.mediavida.com/img/users/avatar/imported-user.png',
			error: undefined,
		})
	})

	it('resolves avatars from a Mediavida HTML fallback payload', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(
			new Response(
				`
					<li>
						<img src="/img/users/avatar/html-user.png" alt="HtmlUser">
						<a href="/id/HtmlUser">HtmlUser</a>
					</li>
				`,
				{ status: 200, headers: { 'content-type': 'text/html' } }
			)
		)

		setupMvUserAvatarHandler()
		const handler = handlers.get('resolveMvUserAvatar') as unknown as MvUserAvatarHandler | undefined

		const result = await handler?.({ data: { username: 'HtmlUser' } })

		expect(result).toEqual({
			success: true,
			username: 'HtmlUser',
			avatarUrl: 'https://www.mediavida.com/img/users/avatar/html-user.png',
			error: undefined,
		})
	})

	it('returns deduplicated user suggestions for autocomplete searches', async () => {
		vi.spyOn(globalThis, 'fetch').mockResolvedValue(
			new Response(
				JSON.stringify({
					suggestions: [
						{ value: 'RemoteUser', data: { nombre: 'RemoteUser', avatar: 'remote-user.png' } },
						{ value: 'RemoteUser2', data: { nombre: 'RemoteUser2', avatar: '' } },
						{ value: 'remoteuser', data: { nombre: 'remoteuser', avatar: 'dupe.png' } },
					],
				}),
				{ status: 200, headers: { 'content-type': 'text/plain' } }
			)
		)

		setupMvUserAvatarHandler()
		const handler = handlers.get('searchMvUsers') as unknown as MvUserSearchHandler | undefined

		const result = await handler?.({ data: { query: 'Remote' } })

		expect(result).toEqual({
			success: true,
			users: [
				{ username: 'RemoteUser', avatarUrl: 'https://www.mediavida.com/img/users/avatar/remote-user.png' },
				{ username: 'RemoteUser2', avatarUrl: undefined },
			],
		})
	})

	it('rejects invalid autocomplete queries without fetching', async () => {
		const fetchMock = vi.spyOn(globalThis, 'fetch')

		setupMvUserAvatarHandler()
		const handler = handlers.get('searchMvUsers') as unknown as MvUserSearchHandler | undefined

		const result = await handler?.({ data: { query: 'ab' } })

		expect(result).toEqual({ success: false, error: 'Consulta no valida' })
		expect(fetchMock).not.toHaveBeenCalled()
	})
})
