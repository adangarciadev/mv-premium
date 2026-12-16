/**
 * Settings Types - Pure TypeScript types for extension settings
 *
 * This module contains ONLY types (no runtime code).
 * It's used by the content script to avoid importing Zod.
 *
 * IMPORTANT: Keep in sync with settings-schema.ts
 */

import type { UserTemplates } from '@/types/templates'

// =============================================================================
// TYPE DEFINITIONS
// =============================================================================

/** Theme options */
export type ThemeMode = 'light' | 'dark' | 'system'

/** AI Model options - Gemini */
import type { GeminiModel } from '@/constants/gemini-models'
export type { GeminiModel } from '@/constants/gemini-models'

/** Combined AI model type */
export type AIModel = GeminiModel

/** Ultrawide mode levels */
export type UltrawideMode = 'off' | 'wide' | 'extra-wide' | 'full'

/** Dashboard icon options */
export type DashboardIcon = 'logo' | 'user-shield' | 'dashboard' | 'rocket' | 'gears'

/** Centered posts control bar position */
export type CenteredControlsPosition = 'top' | 'side'

/** Game release calendar display mode */
export type GameReleaseCalendarLayout = 'showcase' | 'minimal' | 'bottom'

/** Country used by IsThereAnyDeal to localize shops and currency */
export type ItadCountry = 'ES' | 'GB' | 'US'

/** Presentation mode for Mediavida's related-thread block */
export type RelatedThreadsDisplay = 'hidden' | 'collapsible' | 'original'

/** Work mode sub-options */
export interface WorkModeOptions {
	hideAvatars: boolean
	hideUsername: boolean
	hideImages: boolean
	hideVideos: boolean
	hideSocialEmbeds: boolean
	hideSteamCards: boolean
	hideForumIcons: boolean
	disguiseTab: boolean
}

/** Full settings object type */
export interface Settings {
	// Theme & Appearance
	theme: ThemeMode
	boldColor: string
	boldColorEnabled: boolean
	codeTheme: string
	dashboardIcon: DashboardIcon

	// API Keys
	imgbbApiKey: string
	tmdbApiKey: string
	giphyApiKey: string

	// AI Settings
	geminiApiKey: string
	aiModel: GeminiModel

	// Football Calendar
	footballDataApiKey: string
	footballCalendarEnabled: boolean
	footballFavoriteTeamIds: number[]

	// Sync
	syncEnabled: boolean

	// Feature Toggles - Navigation
	mobileLiteEnabled: boolean
	mobileLitePostGesturesEnabled: boolean
	infiniteScrollEnabled: boolean
	autoInfiniteScrollEnabled: boolean
	liveThreadEnabled: boolean
	autoLiveThreadEnabled: boolean
	newHomepageEnabled: boolean
	galleryButtonEnabled: boolean
	quoteSelectionEnabled: boolean
	nativeLiveDelayEnabled: boolean
	liveThreadDelayEnabled: boolean
	navbarSearchEnabled: boolean

	// Feature Toggles - Editor
	cinemaButtonEnabled: boolean
	gameButtonEnabled: boolean
	gifPickerEnabled: boolean
	draftsButtonEnabled: boolean
	templateButtonEnabled: boolean
	autoTagsEnabled: boolean

	// Feature Toggles - Content
	mediaHoverCardsEnabled: boolean
	steamBundleInlineCardsEnabled: boolean
	fragranticaEmbedsEnabled: boolean
	mercadonaEmbedsEnabled: boolean
	itadSubforumSearchEnabled: boolean
	itadSubforumSearchJuegosEnabled: boolean
	itadSubforumSearchHuchaEnabled: boolean
	itadCountry: ItadCountry
	gameReleaseCalendarEnabled: boolean
	gameReleaseCalendarJuegosEnabled: boolean
	gameReleaseCalendarJuegosMovilEnabled: boolean
	gameReleaseCalendarLayout: GameReleaseCalendarLayout
	movieReleaseCalendarCineEnabled: boolean
	movieReleaseCalendarLayout: GameReleaseCalendarLayout
	threadClipperSubforums: string[]
	twitterLiteEmbedsEnabled: boolean
	pinnedPostsEnabled: boolean
	threadPreviewEnabled: boolean
	tavernEnabled: boolean
	tavernLivePanelEnabled: boolean
	contentRulesEnabled: boolean
	classicThreadActionsEnabled: boolean
	threadSummarizerEnabled: boolean
	postSummaryEnabled: boolean
	saveThreadEnabled: boolean
	hideThreadEnabled: boolean
	hideIgnoredUserThreadsEnabled: boolean
	relatedThreadsDisplay: RelatedThreadsDisplay
	/** 0 = no limit. Measured from the thread's LAST message, not from when it was created. */
	relatedThreadsMaxAgeMonths: number

	// Feature Toggles - Users
	mutedWordsEnabled: boolean
	mutedWords: string[]

	// Privacy & Storage
	enableActivityTracking: boolean
	enableRhythmTracking: boolean

	// UI State
	settingsActiveTab: string
	variablesSidebarExpandedGroups: string[]

	// Work Mode
	workModeEnabled: boolean
	workModeOptions: WorkModeOptions
	workModeTabTitle: string

	// Layout
	hideHeaderEnabled: boolean
	ultrawideMode: UltrawideMode
	centeredPostsEnabled: boolean
	centeredControlsSticky: boolean
	centeredControlsPosition: CenteredControlsPosition

	// Keyboard Shortcuts
	shortcuts: Record<string, string | null>

	// Media Templates (null = use default)
	mediaTemplates: UserTemplates
}

/** Partial settings for updates */
export type SettingsUpdate = Partial<Settings>

/** Keys of settings (for selectors) */
export type SettingsKey = keyof Settings
