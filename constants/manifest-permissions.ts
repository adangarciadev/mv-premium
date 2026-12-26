/**
 * Permissions every user accepts at install time.
 *
 * Anything added here is a new warning for ALL existing users. Hosts used by a single feature
 * belong in optional-services.ts; hosts that answer with permissive CORS need no permission.
 */
export const REQUIRED_PERMISSIONS = [
	'storage',
	'activeTab',
	'contextMenus',
	'scripting',
	// Unlike `declarativeNetRequest`, it carries no "block content on any page" warning.
	'declarativeNetRequestWithHostAccess',
]

export const REQUIRED_HOSTS = ['*://*.mediavida.com/*']
