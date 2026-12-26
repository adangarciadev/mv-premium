/**
 * Storage key prefixes used throughout the extension
 * All keys should start with 'mvp-' (Mediavida Premium) to avoid conflicts
 *
 * IMPORTANT: When adding new storage keys, add them here and use the constant
 */
export const STORAGE_KEYS = {
	// Core Settings
	SETTINGS: 'mvp-settings',
	SYNC_SETTINGS: 'mvp-sync-settings',
	PROFILE: 'mvp-profile',
	CURRENT_USER: 'mvp-current-user',

	// Theme
	THEME: 'mvp-ui-theme',
	THEME_RAW: 'mvp-ui-theme-raw',
	THEME_CUSTOM: 'mvp-theme-custom',
	THEME_SAVED_PRESETS: 'mvp-theme-saved-presets',
	CUSTOM_FONT: 'mvp-custom-font',
	APPLY_FONT_GLOBALLY: 'mvp-apply-font-globally',

	// API Keys
	IMGBB_KEY: 'mvp-imgbb-key',
	IGDB_ACCESS_TOKEN: 'mvp-igdb-access-token',
	IGDB_TOKEN_EXPIRY: 'mvp-igdb-token-expiry',
	BOLD_COLOR: 'mvp-bold-color',
	BOLD_COLOR_ENABLED: 'mvp-bold-color-enabled',
	POST_FONT_SIZE: 'mvp-post-font-size',

	// Optional host permissions (state of this browser, never exported)
	SERVICE_ACCESS: 'mvp-service-access',
	SERVICE_ACCESS_DISMISSED: 'mvp-service-access-dismissed',
	SERVICE_ACCESS_DECLINED: 'mvp-service-access-declined',
	SERVICE_ACCESS_WITHDRAWN: 'mvp-service-access-withdrawn',

	// Features
	MUTED_WORDS: 'mvp-muted-words',
	HIDDEN_THREADS: 'mvp-hidden-threads',
	HIDDEN_SUBFORUMS: 'mvp-hidden-subforums',
	CONTENT_RULES: 'mvp-content-rules',
	SAVED_THREADS: 'mvp-saved-threads',
	MOVIE_REVIEWS: 'mvp-movie-reviews',
	MOVIE_REVIEWS_VIEW: 'mvp-movie-reviews-view',
	MOVIE_RUNTIMES: 'mvp-movie-runtimes',
	USER_CUSTOMIZATIONS: 'mvp-user-customizations',
	FAVORITE_SUBFORUMS: 'mvp-favorite-subforums',
	LIVE_THREADS: 'mvp-live-threads',
	LIVE_MANUAL_EXIT_THREAD_ID: 'mvp-live-manual-exit-thread-id',
	ACTIVITY: 'mvp-activity',
	TIME_STATS: 'mvp-time-stats',
	RHYTHM_STATS: 'mvp-rhythm-stats',
	ACTIVITY_VIEW_MODE: 'mvp-activity-view-mode',
	PENDING_THREAD_CREATION: 'mvp-pending-thread-creation',
	PENDING_RELEASE_THREAD_PREFILL: 'mvp-pending-release-thread-prefill',
	PENDING_CLIPPED_THREAD_PREFILL: 'mvp-pending-clipped-thread-prefill',
	PENDING_DASHBOARD_THREAD_PUBLISH: 'mvp-pending-dashboard-thread-publish',
	THREAD_CLIPPER_BASKET: 'mvp-thread-clipper-basket',
	THREAD_CLIPPER_HISTORY: 'mvp-thread-clipper-history',
	PENDING_POST_EDIT: 'mvp-pending-post-edit',
	PENDING_REPLY: 'mvp-pending-reply',
	LAST_SEEN_VERSION: 'mvp-last-seen-version',
	MOBILE_LITE_LAST_SEEN_VERSION: 'mvp-mobile-lite-last-seen-version',
	STORAGE_VERSION: 'mvp-storage-version',
	DRAFTS: 'mvp-drafts',
	BACKUP_RECOVERY: 'mvp-backup-recovery',
	EDITOR_PRESERVE: 'mvp-editor-preserve',
	BOOKMARKS_VIEW_MODE: 'mvp-bookmarks-view-mode',
	FID_ICONS_CACHE: 'mvp-fid-icons-cache',
	NATIVE_LIVE_DELAY: 'mvp-native-live-delay',
	LIVE_THREAD_DELAY: 'mvp-live-thread-delay',
	HOMEPAGE_RECENT_FORUMS: 'mvp-homepage-recent-forums',
	FRAGRANTICA_CACHE: 'mvp-fragrantica-cache',
	MERCADONA_CACHE: 'mvp-mercadona-cache-v1', // Legacy cache, removed on first access

	// MV Site Theme
	MV_THEME: 'mvp-mv-theme',
	MV_THEME_CSS: 'mvp-mv-theme-css',
	MV_THEME_SAVED_PRESETS: 'mvp-mv-theme-presets',

	// UI State
	LIVE_PREVIEW_ENABLED: 'mvp-live-preview-enabled',
	LIVE_PREVIEW_POSITION: 'mvp-live-preview-position',

	// Prefixes (used for dynamic keys)
	PINNED_PREFIX: 'mvp-pinned-',
	DRAFT_PREFIX: 'mvp-draft-',
	AUTOSAVE_PREFIX: 'mvp-autosave-',
} as const

export type StorageKey = typeof STORAGE_KEYS[keyof typeof STORAGE_KEYS]
