/**
 * Feature Injections Module
 * Runs all content script feature injections based on current page context
 *
 * OPTIMIZATION: Heavy features use dynamic imports to reduce initial bundle size.
 * Features are loaded on-demand based on page context and user interactions.
 */

/**
 * Pre-calculated page context to avoid repeated regex checks on URL
 * This is calculated ONCE at script load in content.tsx
 */
export interface PageContext {
	isThread: boolean
	isCine: boolean
	isDeportes: boolean
	isFavorites: boolean
	isForumGlobalView: boolean
	isBookmarks: boolean
	isForumList: boolean
	isSubforum: boolean
	isProfileSubpage: boolean
	/** Homepage (/) */
	isHomepage: boolean
	/** Any forum-related page (/foro/*, /, subforums) */
	isForumRelated: boolean
	/** Media forums: /foro/cine/* or /foro/tv/* */
	isMediaForum: boolean
}

// Only import truly lightweight utilities statically
// Heavy features are loaded dynamically below
import { CLIPPER_EDITOR_HASH } from '@/features/thread-clipper/logic/types'
import { VALID_SUBFORUM_SLUGS } from '@/lib/subforums'
import { MV_SELECTORS } from '@/constants'
import { logger } from '@/lib/logger'
import { isFeatureEnabled, FeatureFlag } from '@/lib/feature-flags'
import { getPlatformKind } from '@/lib/platform'
import { useSettingsStore } from '@/store/settings-store'

// Track initialization state
let globalFeaturesInitialized = false

type PinnedPostsModule = typeof import('@/features/pinned-posts/logic/pin-posts')
type InfiniteScrollModule = typeof import('@/features/infinite-scroll')
type LiveThreadModule = typeof import('@/features/live-thread')
type GalleryModule = typeof import('@/features/gallery')
type SavedThreadsModule = typeof import('@/features/saved-threads')
type ThreadSummarizerModule = typeof import('@/features/thread-summarizer')
type PostSummaryModule = typeof import('@/features/post-summary')
type MutedWordsModule = typeof import('@/features/muted-words/logic/muted-words')

interface ThreadFeatureModules {
	pinnedPosts?: PinnedPostsModule
	infiniteScroll?: InfiniteScrollModule
	liveThread?: LiveThreadModule
	gallery?: GalleryModule
	savedThreads?: SavedThreadsModule
	threadSummarizer?: ThreadSummarizerModule
	postSummary?: PostSummaryModule
	mutedWords?: MutedWordsModule
}

const THREAD_FEATURE_NAMES = [
	'pinned-posts',
	'infinite-scroll',
	'live-thread',
	'gallery',
	'saved-threads',
	'thread-summarizer',
	'post-summary',
	'muted-words',
] as const

let threadFeatureModulesCache: ThreadFeatureModules | null = null
let threadFeatureModulesPromise: Promise<ThreadFeatureModules> | null = null

async function loadThreadFeatureModules(): Promise<ThreadFeatureModules> {
	if (threadFeatureModulesCache) {
		return threadFeatureModulesCache
	}

	if (threadFeatureModulesPromise) {
		return threadFeatureModulesPromise
	}

	threadFeatureModulesPromise = (async () => {
		// Parallel load thread features using allSettled so single failures don't break others.
		const results = await Promise.allSettled([
			import('@/features/pinned-posts/logic/pin-posts'),
			import('@/features/infinite-scroll'),
			import('@/features/live-thread'),
			import('@/features/gallery'),
			import('@/features/saved-threads'),
			import('@/features/thread-summarizer'),
			import('@/features/post-summary'),
			import('@/features/muted-words/logic/muted-words'),
		])

		const [pinnedPosts, infiniteScroll, liveThread, gallery, savedThreads, threadSummarizer, postSummary, mutedWords] = results

		const modules: ThreadFeatureModules = {
			pinnedPosts: pinnedPosts.status === 'fulfilled' ? pinnedPosts.value : undefined,
			infiniteScroll: infiniteScroll.status === 'fulfilled' ? infiniteScroll.value : undefined,
			liveThread: liveThread.status === 'fulfilled' ? liveThread.value : undefined,
			gallery: gallery.status === 'fulfilled' ? gallery.value : undefined,
			savedThreads: savedThreads.status === 'fulfilled' ? savedThreads.value : undefined,
			threadSummarizer: threadSummarizer.status === 'fulfilled' ? threadSummarizer.value : undefined,
			postSummary: postSummary.status === 'fulfilled' ? postSummary.value : undefined,
			mutedWords: mutedWords.status === 'fulfilled' ? mutedWords.value : undefined,
		}

		logger.debug('Thread feature modules loaded', {
			failed: results.filter(r => r.status === 'rejected').length,
		})

		results.forEach((result, index) => {
			if (result.status === 'rejected') {
				logger.error(`Failed to load thread feature: ${THREAD_FEATURE_NAMES[index]}`, result.reason)
			}
		})

		threadFeatureModulesCache = modules
		return modules
	})()

	try {
		return await threadFeatureModulesPromise
	} finally {
		threadFeatureModulesPromise = null
	}
}

/**
 * Run all content injections based on current page
 * @param ctx - Optional content script context for features that need it
 * @param pageContext - Pre-calculated page context to avoid repeated regex checks
 */
export async function runInjections(ctx?: unknown, pageContext?: PageContext): Promise<void> {
	if (getPlatformKind() === 'firefox-android') {
		if (!isFeatureEnabled(FeatureFlag.MobileLite)) {
			logger.debug('Skipping content injections on Firefox Android because mobile lite is disabled')
			return
		}

		const { injectMobileLite } = await import('@/features/mobile-lite')
		injectMobileLite()
		return
	}

	// =========================================================================
	// TRULY GLOBAL INJECTIONS - Run on all pages where extension loads
	// =========================================================================

	// Initialize global features only once (not on mutation re-runs)
	if (!globalFeaturesInitialized) {
		globalFeaturesInitialized = true

		// Native favorites star menu, including unread threads on later flyout pages.
		import('@/features/favorites/logic/unread-favorites-menu').then(({ injectUnreadFavoritesMenu }) => {
			const cleanup = injectUnreadFavoritesMenu()
			const context = ctx as { onInvalidated?: (callback: () => void) => void } | undefined
			if (cleanup) context?.onInvalidated?.(cleanup)
		}).catch(error => logger.error('Failed to initialize unread favorites menu', error))

		// Command Menu - TRULY global (Ctrl+K works everywhere)
		import('@/features/command-menu/logic/inject-command-menu').then(({ injectCommandMenu }) => {
			injectCommandMenu()
		})

		// User Customizations - TRULY global (CSS applies everywhere)
		import('@/features/user-customizations').then(({ initUserCustomizations }) => {
			initUserCustomizations()
		})

		// Dashboard Button - TRULY global (available everywhere)
		import('@/features/dashboard').then(({ injectDashboardButton }) => {
			injectDashboardButton()
		})

		// New Thread Button - TRULY global (available everywhere)
		import('@/features/new-thread/logic/new-thread-inject').then(({ injectNewThreadButton }) => {
			injectNewThreadButton()
		})

		// Global Shortcuts
		import('@/features/shortcuts').then(({ initGlobalShortcuts }) => {
			initGlobalShortcuts()
		})

		// User Menu Navigation Injection
		import('@/features/nav-menu/logic/inject-user-menu').then(({ injectUserNavigation }) => {
			injectUserNavigation()
		})

		// Media Hover Cards - Only on cine/tv forums AND if enabled
		if (pageContext?.isMediaForum && isFeatureEnabled(FeatureFlag.MediaHoverCards)) {
			import('@/features/media-hover-cards').then(({ initMediaHoverCards }) => {
				initMediaHoverCards()
			})
		}
	}

	const isAnyUserProfilePage = /^\/id\/[^/]+(?:\/.*)?$/.test(window.location.pathname)
	const shouldInitHiddenSubforums =
		pageContext?.isForumRelated || pageContext?.isProfileSubpage || pageContext?.isBookmarks || isAnyUserProfilePage
	if (shouldInitHiddenSubforums) {
		const { initHiddenSubforums } = await import('@/features/hidden-subforums')
		const { isPageBlocked } = await initHiddenSubforums()

		if (isPageBlocked) {
			return
		}
	}

	// =========================================================================
	// HOMEPAGE
	// =========================================================================
	if (pageContext?.isHomepage && isFeatureEnabled(FeatureFlag.NewHomepage)) {
		import('@/features/new-homepage').then(({ injectHomepage }) => {
			injectHomepage()
		})
	}

	// =========================================================================
	// EDITOR FEATURES - Only when editor exists on page
	// These need to run on mutations too (for dynamically loaded editors)
	// =========================================================================
	const hasEditor = document.querySelector(
		[
			MV_SELECTORS.EDITOR.TEXTAREA,
			MV_SELECTORS.EDITOR.TEXTAREA_NAME,
			MV_SELECTORS.MESSAGES.TEXTAREA,
			MV_SELECTORS.EDITOR.INLINE_EDIT,
			MV_SELECTORS.PROFILE.SETTINGS_INFO_TEXTAREA,
		].join(', ')
	)
	if (hasEditor) {
		import('@/features/editor/logic/editor-toolbar').then(
			({ injectEditorToolbar, injectDraftAutosave, injectCharacterCounter, injectPasteHandler }) => {
				injectEditorToolbar()
				injectDraftAutosave()
				injectCharacterCounter()
				injectPasteHandler()
			}
		)

		import('@/features/editor/logic/editor-content-preserve').then(({ injectEditorContentPreservation }) => {
			injectEditorContentPreservation()
		})

		if (window.location.pathname.includes('/nuevo-hilo')) {
			if (!location.hash.startsWith(CLIPPER_EDITOR_HASH)) {
				import('@/features/drafts/logic/thread-publish').then(({ applyDashboardThreadPublish }) => {
					void applyDashboardThreadPublish()
				})
				import('@/features/release-calendar').then(({ applyReleaseThreadPrefill }) => {
					applyReleaseThreadPrefill()
				})
			}
			import('@/features/thread-clipper').then(({ applyClippedThreadPrefill }) => {
				void applyClippedThreadPrefill()
			})
		}

		// Draft save button - Only where editor exists
		import('@/features/drafts').then(({ injectSaveDraftButton }) => {
			injectSaveDraftButton()
		})

		if (isFeatureEnabled(FeatureFlag.SteamBundleInlineCards)) {
			import('@/features/media-hover-cards').then(({ initSteamBundleInlineCards }) => {
				initSteamBundleInlineCards()
			})
		}

		if (isFeatureEnabled(FeatureFlag.FragranticaEmbeds)) {
			import('@/features/fragrantica-embeds').then(({ initFragranticaEmbeds }) => {
				initFragranticaEmbeds()
			})
		}
	}

	// =========================================================================
	// CODE HIGHLIGHTING - Only when code blocks exist
	// =========================================================================
	// Note: Mediavida uses pre.code (with or without inner <code>)
	const hasCodeBlocks = document.querySelector('pre code, pre.code, .code-block, [class*="language-"]')
	if (hasCodeBlocks) {
		import('@/features/editor/logic/code-highlighter').then(({ highlightCodeBlocks }) => {
			highlightCodeBlocks()
		})
	}

	// =========================================================================
	// FORUM LIST / SUBFORUM PAGES
	// =========================================================================
	// Hidden threads first to minimize visible time before canonical filter is applied.
	// Includes profile pages where "Últimos posts" or similar thread lists may appear.
	const subforumSlug = window.location.pathname.split('/')[2]
	const isPaginatedSubforum = /^\/foro\/[^/]+\/p\d+\/?$/.test(window.location.pathname)
	if (
		(pageContext?.isThread || pageContext?.isSubforum || isPaginatedSubforum) &&
		useSettingsStore.getState().tavernEnabled &&
		VALID_SUBFORUM_SLUGS.has(subforumSlug)
	) {
		const { injectTavernLinks } = await import('@/features/tavern/links')
		if (useSettingsStore.getState().tavernEnabled) injectTavernLinks(Boolean(pageContext?.isThread), subforumSlug)
		if (pageContext?.isThread && useSettingsStore.getState().tavernLivePanelEnabled) {
			const { injectLiveTavernPanel } = await import('@/features/tavern/live-panel')
			if (useSettingsStore.getState().tavernEnabled) injectLiveTavernPanel(subforumSlug)
		}
	}
	const isUserProfilePage = /^\/id\/[^/]+(?:\/.*)?$/.test(window.location.pathname)
	if (
		pageContext?.isForumList ||
		pageContext?.isSubforum ||
		isPaginatedSubforum ||
		pageContext?.isForumGlobalView ||
		pageContext?.isFavorites ||
		isUserProfilePage
	) {
		const { initHiddenThreadsFiltering } = await import('@/features/hidden-threads')
		void initHiddenThreadsFiltering()
	}

	if (pageContext?.isForumList || pageContext?.isSubforum) {
		const { injectFavoriteSubforumButtons } = await import(
			'@/features/favorite-subforums/logic/favorite-subforum-inject'
		)
		injectFavoriteSubforumButtons()
	}

	if (
		(pageContext?.isSubforum || isPaginatedSubforum || pageContext?.isForumGlobalView || pageContext?.isFavorites) &&
		isFeatureEnabled(FeatureFlag.ThreadPreview)
	) {
		const { injectThreadPreviewButtons } = await import('@/features/thread-preview')
		injectThreadPreviewButtons()
	}

	if (
		pageContext?.isSubforum &&
		/^\/foro\/(?:juegos|club-hucha)\/?$/.test(window.location.pathname)
	) {
		const { injectItadSubforumSearch } = await import('@/features/itad-search')
		injectItadSubforumSearch()
	}

	if (
		pageContext?.isSubforum &&
		/^\/foro\/juegos(?:-movil)?\/?$/.test(window.location.pathname)
	) {
		const { injectReleaseCalendar } = await import('@/features/release-calendar')
		injectReleaseCalendar()
	}

	if (
		pageContext?.isSubforum &&
		/^\/foro\/cine\/?$/.test(window.location.pathname)
	) {
		const { injectMovieReleaseCalendar } = await import('@/features/movie-release-calendar')
		injectMovieReleaseCalendar()
	}

	if (pageContext?.isDeportes && /^\/foro\/deportes\/?$/.test(window.location.pathname)) {
		const { injectFootballCalendar } = await import('@/features/football-calendar')
		injectFootballCalendar()
	}

	// Sidebar on subforum pages, global view pages (spy, new, unread, top, featured), and thread pages
	if (pageContext?.isSubforum || pageContext?.isForumGlobalView || pageContext?.isThread) {
		const { injectFavoriteSubforumsSidebar } = await import(
			'@/features/favorite-subforums/logic/favorite-subforum-inject'
		)
		injectFavoriteSubforumsSidebar()
	}

	// =========================================================================
	// THREAD PAGES
	// =========================================================================
	if ((pageContext?.isThread || window.location.pathname.includes('/nuevo-hilo')) &&
		isFeatureEnabled(FeatureFlag.MercadonaEmbeds)) {
		void import('@/features/mercadona-embeds')
			.then(({ initMercadonaEmbeds }) => initMercadonaEmbeds())
			.catch(error => logger.error('Failed to initialize Mercadona embeds', error))
	}

	if (pageContext?.isThread) {
		const { initRelatedThreadsDisplay } = await import('@/features/related-threads')
		initRelatedThreadsDisplay()

		// Confirms which generated review cards ended up published. Returns immediately once a
		// page load has established there is nothing pending, which is the common case.
		const { detectPublishedMovieReviews } = await import('@/features/cine/logic/movie-review-detection')
		void detectPublishedMovieReviews()

		// Offers to register cards published before the review log existed. Returns immediately
		// when the user has no posts on this page.
		const { injectMovieReviewImportButtons } = await import('@/features/cine/logic/inject-import-button')
		void injectMovieReviewImportButtons()

		const twitterLiteEnabled = useSettingsStore.getState().twitterLiteEmbedsEnabled === true
		if (twitterLiteEnabled) {
			const { replaceTwitterEmbedsWithLite, startTwitterLiteEmbedGuard } = await import(
				'@/lib/content-modules/utils/reinitialize-embeds'
			)
			const initTwitterLiteEmbeds = () => {
				startTwitterLiteEmbedGuard()
				replaceTwitterEmbedsWithLite(document)
			}

			const isFirefox = /firefox/i.test(globalThis.navigator?.userAgent || '')
			if (isFirefox && document.readyState !== 'complete') {
				logger.debug('Delaying Twitter Lite embed init until window.load in Firefox')
				window.addEventListener(
					'load',
					() => {
						window.setTimeout(initTwitterLiteEmbeds, 150)
					},
					{ once: true }
				)
			} else if (isFirefox) {
				window.setTimeout(initTwitterLiteEmbeds, 150)
			} else {
				initTwitterLiteEmbeds()
			}
		} else {
			const { stopTwitterLiteEmbedGuard } = await import('@/lib/content-modules/utils/reinitialize-embeds')
			stopTwitterLiteEmbedGuard()
		}

		if (isFeatureEnabled(FeatureFlag.SteamBundleInlineCards)) {
			import('@/features/media-hover-cards').then(({ initSteamBundleInlineCards }) => {
				initSteamBundleInlineCards()
			})
		}

		// Inject scroll-to-bottom button (lightweight, no dynamic import needed)
		import('@/lib/content-modules').then(({ injectScrollToBottomButton }) => {
			injectScrollToBottomButton()
		})

		// Postit toggle - Adds accessible toggle for postits with embedded videos
		import('@/features/postit-toggle').then(({ initPostitToggle }) => {
			initPostitToggle()
		})

		// Check for pending thread creation, post edit, or reply (captures context after redirect)
		import('@/features/stats/post-tracker').then(
			({ completePendingThreadCreation, completePendingPostEdit, completePendingReply }) => {
				completePendingThreadCreation()
				completePendingPostEdit()
				completePendingReply()
			}
		)

		const threadModules = await loadThreadFeatureModules()

		// Each feature initializes independently
		if (threadModules.pinnedPosts && isFeatureEnabled(FeatureFlag.PinnedPosts)) {
			threadModules.pinnedPosts.initPinButtonsObserver()
			threadModules.pinnedPosts.injectPinnedPostsSidebar()
		}

		if (threadModules.infiniteScroll && isFeatureEnabled(FeatureFlag.InfiniteScroll)) {
			threadModules.infiniteScroll.injectInfiniteScroll(ctx)
		}

		if (threadModules.liveThread && isFeatureEnabled(FeatureFlag.LiveThread)) {
			threadModules.liveThread.injectLiveThreadButton()
		}

		if (threadModules.gallery && isFeatureEnabled(FeatureFlag.Gallery)) {
			threadModules.gallery.injectGalleryTrigger()
		}

		if (threadModules.savedThreads) {
			threadModules.savedThreads.injectSaveThreadButton()
		}

		{
			const [{ injectThreadPageHideButton, setupHiddenThreadGuard }, { desktopThreadHideNotifier }] =
				await Promise.all([
					import('@/features/hidden-threads/logic/thread-page-hide'),
					import('@/features/hidden-threads/logic/hide-toast'),
				])
			setupHiddenThreadGuard()
			injectThreadPageHideButton(desktopThreadHideNotifier)
		}

		if (threadModules.threadSummarizer && isFeatureEnabled(FeatureFlag.ThreadSummarizer)) {
			threadModules.threadSummarizer.injectSummarizerButton()
			threadModules.threadSummarizer.injectMultiPageSummarizerButton()
		}

		if (threadModules.postSummary && isFeatureEnabled(FeatureFlag.PostSummary)) {
			threadModules.postSummary.initSummaryButtonsObserver()
		}

		if (threadModules.mutedWords && isFeatureEnabled(FeatureFlag.MutedWords)) {
			void threadModules.mutedWords.applyMutedWordsFilter()
		}
	}

	// =========================================================================
	// FAVORITES PAGE
	// =========================================================================
	if (pageContext?.isFavorites) {
		const { injectFavoritesPageButtons } = await import('@/features/favorites')
		injectFavoritesPageButtons()
	}

	// =========================================================================
	// BOOKMARKS PAGE
	// =========================================================================
	if (pageContext?.isBookmarks) {
		const { injectBookmarksUI } = await import('@/features/bookmarks')
		injectBookmarksUI()
	}

	// =========================================================================
	// PROFILE PAGES
	// =========================================================================
	if (pageContext?.isProfileSubpage) {
		const { initProfileSavedThreadsTab } = await import('@/features/saved-threads')
		initProfileSavedThreadsTab()
	}

	// =========================================================================
	// NATIVE LIVE THREAD PAGES (e.g., /foro/feda/thread-123/live)
	// =========================================================================
	const { isNativeLiveThreadPage } = await import('@/lib/content-modules/utils/page-detection')
	if (isNativeLiveThreadPage()) {
		import('@/features/native-live-delay').then(({ injectNativeLiveDelayControl }) => {
			injectNativeLiveDelayControl()
		})
	}
}
