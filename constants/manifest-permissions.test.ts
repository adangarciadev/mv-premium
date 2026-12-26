import { describe, expect, it, vi } from 'vitest'
import type { ConfigEnv, UserManifest } from 'wxt'
import config from '../wxt.config'
import { OPTIONAL_ORIGINS, OPTIONAL_SERVICES, SERVICE_IDS, getServiceOrigins } from './optional-services'

// The real module loads esbuild, which cannot run under jsdom.
vi.mock('wxt', () => ({ defineConfig: (value: unknown) => value }))

async function getManifest(browser: string, manifestVersion: 2 | 3): Promise<UserManifest> {
	const env: ConfigEnv = { browser, manifestVersion, mode: 'production', command: 'build' }
	return typeof config.manifest === 'function' ? await config.manifest(env) : await config.manifest!
}

describe.each([
	['chrome', 3],
	['firefox', 2],
] as const)('%s manifest', (browser, version) => {
	/**
	 * STOP before updating these lists: every user has to accept a new required permission, and
	 * the extension stays disabled or outdated until they do. See ADR-016 for the alternatives.
	 */
	it('requires only the agreed permissions', async () => {
		const manifest = await getManifest(browser, version)
		expect(manifest.permissions).toEqual([
			'storage',
			'activeTab',
			'contextMenus',
			'scripting',
			'declarativeNetRequestWithHostAccess',
		])
		expect(manifest.host_permissions).toEqual(['*://*.mediavida.com/*'])
	})

	it('declares optional hosts where the browser looks for them', async () => {
		const manifest = await getManifest(browser, version)
		const [used, unused] =
			version === 2
				? [manifest.optional_permissions, manifest.optional_host_permissions]
				: [manifest.optional_host_permissions, manifest.optional_permissions]
		expect(used).toEqual(OPTIONAL_ORIGINS)
		expect(unused).toBeUndefined()
	})

	it('lets extension pages connect to every optional host', async () => {
		const manifest = await getManifest(browser, version)
		const policy = (manifest.content_security_policy as { extension_pages: string }).extension_pages
		// Only blocked by a network rule, never fetched; image hosts use `img-src https:` as well.
		const neverFetched = ['platform.twitter.com']
		for (const origin of OPTIONAL_ORIGINS) {
			const host = origin.replace(/^.*:\/\//, '').replace('/*', '')
			if (!neverFetched.includes(host)) expect(policy).toContain(`https://${host}`)
		}
	})
})

describe('optional services', () => {
	it('never repeats an origin, so revoking one service cannot break another', () => {
		expect(new Set(OPTIONAL_ORIGINS).size).toBe(OPTIONAL_ORIGINS.length)
	})

	it('resolves the origins of required services', () => {
		expect(getServiceOrigins('anime')).toEqual(['https://s4.anilist.co/*', 'https://freeimage.host/*'])
		for (const id of SERVICE_IDS) expect(getServiceOrigins(id)).toEqual(expect.arrayContaining([...OPTIONAL_SERVICES[id].origins]))
	})
})
