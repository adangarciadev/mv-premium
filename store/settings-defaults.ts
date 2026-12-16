import { DEFAULT_AI_MODEL } from '@/constants/gemini-models'
/**
 * Settings Defaults - Default values for all settings
 *
 * This module contains ONLY default values (no Zod).
 * Used by settings-store.ts for initialization.
 *
 * IMPORTANT: Keep in sync with settings-schema.ts
 */
import type { Settings } from './settings-types'
import { DEFAULT_USER_TEMPLATES } from '@/types/templates'

/** Default settings values */
export const DEFAULT_SETTINGS: Settings = {
	// Theme & Appearance
	theme: 'dark',
	boldColor: '',
	boldColorEnabled: false,
	codeTheme: 'github-dark',
	dashboardIcon: 'logo',

	// API Keys
	imgbbApiKey: '',
	tmdbApiKey: '',
	giphyApiKey: '',

	// AI Settings
	geminiApiKey: '',
	aiModel: DEFAULT_AI_MODEL,

	// Football Calendar
	footballDataApiKey: '',
	footballCalendarEnabled: false,
	footballFavoriteTeamIds: [],

	// Sync
	syncEnabled: false,

	// Feature Toggles - Navigation
	mobileLiteEnabled: true,
	mobileLitePostGesturesEnabled: true,
	infiniteScrollEnabled: false,
	autoInfiniteScrollEnabled: false,
	liveThreadEnabled: false,
	autoLiveThreadEnabled: false,
	newHomepageEnabled: false,
	nativeLiveDelayEnabled: true,
	liveThreadDelayEnabled: true,
	galleryButtonEnabled: true,
	quoteSelectionEnabled: true,
	navbarSearchEnabled: true,

	// Feature Toggles - Editor
	cinemaButtonEnabled: true,
	gameButtonEnabled: true,
	gifPickerEnabled: true,
	draftsButtonEnabled: true,
	templateButtonEnabled: true,
	autoTagsEnabled: true,

	// Feature Toggles - Content
	mediaHoverCardsEnabled: true,
	steamBundleInlineCardsEnabled: true,
	fragranticaEmbedsEnabled: true,
	mercadonaEmbedsEnabled: true,
	itadSubforumSearchEnabled: true,
	itadSubforumSearchJuegosEnabled: true,
	itadSubforumSearchHuchaEnabled: true,
	itadCountry: 'ES',
	gameReleaseCalendarEnabled: true,
	gameReleaseCalendarJuegosEnabled: true,
	gameReleaseCalendarJuegosMovilEnabled: true,
	gameReleaseCalendarLayout: 'minimal',
	movieReleaseCalendarCineEnabled: true,
	movieReleaseCalendarLayout: 'minimal',
	threadClipperSubforums: ['juegos'],
	twitterLiteEmbedsEnabled: false,
	pinnedPostsEnabled: true,
	threadPreviewEnabled: true,
	tavernEnabled: true,
	tavernLivePanelEnabled: true,
	contentRulesEnabled: true,
	classicThreadActionsEnabled: false,
	threadSummarizerEnabled: true,
	postSummaryEnabled: true,
	saveThreadEnabled: true,
	hideThreadEnabled: true,
	hideIgnoredUserThreadsEnabled: true,
	relatedThreadsDisplay: 'hidden',
	relatedThreadsMaxAgeMonths: 0,
	// Feature Toggles - Users
	mutedWordsEnabled: false,
	mutedWords: [],

	// Privacy & Storage
	enableActivityTracking: false,
	enableRhythmTracking: true,

	// UI State
	settingsActiveTab: 'integrations',
	variablesSidebarExpandedGroups: [],

	// Work Mode
	workModeEnabled: false,
	workModeOptions: {
		hideAvatars: true,
		hideUsername: true,
		hideImages: true,
		hideVideos: true,
		hideSocialEmbeds: true,
		hideSteamCards: true,
		hideForumIcons: true,
		disguiseTab: true,
	},
	workModeTabTitle: 'Documentación',

	// Layout
	hideHeaderEnabled: false,
	ultrawideMode: 'off',
	centeredPostsEnabled: false,
	centeredControlsSticky: false,
	centeredControlsPosition: 'top',

	// Keyboard Shortcuts
	shortcuts: {},

	// Media Templates (null = use default)
	mediaTemplates: DEFAULT_USER_TEMPLATES,
}

/**
 * Get default value for a specific setting
 */
export function getDefaultValue<K extends keyof Settings>(key: K): Settings[K] {
	return DEFAULT_SETTINGS[key]
}
