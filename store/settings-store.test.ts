/**
 * Tests for Settings Store
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { act } from '@testing-library/react'

// Mock WXT storage before importing the store
vi.mock('@wxt-dev/storage', () => {
	const mockStorage = new Map<string, unknown>()
	return {
		storage: {
			defineItem: (key: string, options?: { fallback?: unknown }) => ({
				getValue: async () => mockStorage.get(key) ?? options?.fallback ?? null,
				setValue: async (value: unknown) => {
					mockStorage.set(key, value)
				},
				removeValue: async () => {
					mockStorage.delete(key)
				},
			}),
			getItem: async <T>(key: string): Promise<T | null> => (mockStorage.get(key) as T) ?? null,
			setItem: async (key: string, value: unknown) => {
				mockStorage.set(key, value)
			},
			removeItem: async (key: string) => {
				mockStorage.delete(key)
			},
		},
	}
})

// Mock logger
vi.mock('@/lib/logger', () => ({
	logger: {
		debug: vi.fn(),
		info: vi.fn(),
		warn: vi.fn(),
		error: vi.fn(),
	},
}))

// Import store after mocks are set up
import { useSettingsStore, DEFAULT_SETTINGS } from '@/store/settings-store'

describe('settings-store', () => {
	beforeEach(() => {
		// Reset store to defaults before each test
		act(() => {
			useSettingsStore.getState().resetSettings()
		})
	})

	it.each(['gemini-3-flash-preview', 'gemini-2.5-flash', 'gemini-2.5-flash-lite'])(
		'hydrates legacy %s as Flash-Lite while preserving unrelated settings',
		model => {
			const merge = useSettingsStore.persist.getOptions().merge!
			const state = merge({ aiModel: model, geminiApiKey: 'local-test' }, useSettingsStore.getState())
			expect(state.aiModel).toBe('gemini-3.5-flash-lite')
			expect(state.geminiApiKey).toBe('local-test')
		}
	)

	describe('default values', () => {
		it('has correct default theme', () => {
			expect(useSettingsStore.getState().theme).toBe('dark')
		})

		it('has correct default bold color', () => {
			expect(useSettingsStore.getState().boldColor).toBe('')
		})

		it('has infinite scroll disabled by default', () => {
			expect(useSettingsStore.getState().infiniteScrollEnabled).toBe(false)
		})

		it('has mobile lite enabled by default', () => {
			expect(useSettingsStore.getState().mobileLiteEnabled).toBe(true)
			expect(DEFAULT_SETTINGS.mobileLiteEnabled).toBe(true)
		})

		it('has live thread disabled by default', () => {
			expect(useSettingsStore.getState().liveThreadEnabled).toBe(false)
		})

		it('has automatic live thread disabled by default', () => {
			expect(useSettingsStore.getState().autoLiveThreadEnabled).toBe(false)
			expect(DEFAULT_SETTINGS.autoLiveThreadEnabled).toBe(false)
		})

		it('has live thread delay enabled by default', () => {
			expect(useSettingsStore.getState().liveThreadDelayEnabled).toBe(true)
		})

		it('has ignored user thread filtering enabled by default', () => {
			expect(useSettingsStore.getState().hideIgnoredUserThreadsEnabled).toBe(true)
		})

		it('hides related threads by default', () => {
			expect(useSettingsStore.getState().relatedThreadsDisplay).toBe('hidden')
			expect(DEFAULT_SETTINGS.relatedThreadsDisplay).toBe('hidden')
		})

		it('has legacy activity heatmap tracking disabled by default', () => {
			expect(useSettingsStore.getState().enableActivityTracking).toBe(false)
			expect(DEFAULT_SETTINGS.enableActivityTracking).toBe(false)
		})

		it('has ITAD subforum search enabled by default', () => {
			expect(useSettingsStore.getState().itadSubforumSearchEnabled).toBe(true)
			expect(useSettingsStore.getState().itadSubforumSearchJuegosEnabled).toBe(true)
			expect(useSettingsStore.getState().itadSubforumSearchHuchaEnabled).toBe(true)
			expect(useSettingsStore.getState().itadCountry).toBe('ES')
		})

		it('has game release calendar enabled by default', () => {
			expect(useSettingsStore.getState().gameReleaseCalendarEnabled).toBe(true)
			expect(useSettingsStore.getState().gameReleaseCalendarJuegosEnabled).toBe(true)
		})

		it('has movie release calendar enabled by default', () => {
			expect(useSettingsStore.getState().movieReleaseCalendarCineEnabled).toBe(true)
			expect(useSettingsStore.getState().movieReleaseCalendarLayout).toBe('minimal')
		})

		it('has minimal release calendar layout by default', () => {
			expect(useSettingsStore.getState().gameReleaseCalendarLayout).toBe('minimal')
		})

		it('has centered controls position set to top by default', () => {
			expect(useSettingsStore.getState().centeredControlsPosition).toBe('top')
		})

		it('has empty API keys by default', () => {
			const state = useSettingsStore.getState()
			expect(state.imgbbApiKey).toBe('')
			expect(state.tmdbApiKey).toBe('')
			expect(state.giphyApiKey).toBe('')
			expect(state.geminiApiKey).toBe('')
		})
	})

	describe('individual setters', () => {
		it('setTheme updates theme', () => {
			act(() => {
				useSettingsStore.getState().setTheme('light')
			})
			expect(useSettingsStore.getState().theme).toBe('light')
		})

		it('setBoldColor updates bold color', () => {
			act(() => {
				useSettingsStore.getState().setBoldColor('#ff0000')
			})
			expect(useSettingsStore.getState().boldColor).toBe('#ff0000')
		})

		it('setInfiniteScrollEnabled toggles infinite scroll', () => {
			act(() => {
				useSettingsStore.getState().setInfiniteScrollEnabled(true)
			})
			expect(useSettingsStore.getState().infiniteScrollEnabled).toBe(true)
		})

		it('setInfiniteScrollEnabled toggles infinite scroll', () => {
			act(() => {
				useSettingsStore.getState().setInfiniteScrollEnabled(true)
			})
			expect(useSettingsStore.getState().infiniteScrollEnabled).toBe(true)
		})

		it('setAutoTagsEnabled toggles auto-tags on paste', () => {
			act(() => {
				useSettingsStore.getState().setAutoTagsEnabled(false)
			})
			expect(useSettingsStore.getState().autoTagsEnabled).toBe(false)
		})

		it('autoTagsEnabled defaults to true', () => {
			expect(useSettingsStore.getState().autoTagsEnabled).toBe(true)
		})

		it('setImgbbApiKey updates API key', () => {
			act(() => {
				useSettingsStore.getState().setImgbbApiKey('test-key-123')
			})
			expect(useSettingsStore.getState().imgbbApiKey).toBe('test-key-123')
		})

		it('setMutedWords updates muted words array', () => {
			const words = ['spam', 'ad', 'promo']
			act(() => {
				useSettingsStore.getState().setMutedWords(words)
			})
			expect(useSettingsStore.getState().mutedWords).toEqual(words)
		})

		it('setShortcut updates specific shortcut', () => {
			act(() => {
				useSettingsStore.getState().setShortcut('openCommandMenu', 'Ctrl+K')
			})
			expect(useSettingsStore.getState().shortcuts.openCommandMenu).toBe('Ctrl+K')
		})

		it('setShortcut can set shortcut to null', () => {
			act(() => {
				useSettingsStore.getState().setShortcut('openCommandMenu', 'Ctrl+K')
				useSettingsStore.getState().setShortcut('openCommandMenu', null)
			})
			expect(useSettingsStore.getState().shortcuts.openCommandMenu).toBeNull()
		})
	})

	describe('generic setter', () => {
		it('setSetting updates any setting by key', () => {
			act(() => {
				useSettingsStore.getState().setSetting('theme', 'system')
			})
			expect(useSettingsStore.getState().theme).toBe('system')
		})

		it('setSetting works with boolean settings', () => {
			act(() => {
				useSettingsStore.getState().setSetting('liveThreadEnabled', true)
			})
			expect(useSettingsStore.getState().liveThreadEnabled).toBe(true)
		})

		it('setSetting supports automatic live thread toggle', () => {
			act(() => {
				useSettingsStore.getState().setSetting('autoLiveThreadEnabled', true)
			})
			expect(useSettingsStore.getState().autoLiveThreadEnabled).toBe(true)
		})

		it('disables auto Live atomically when Live is disabled', () => {
			act(() => {
				useSettingsStore.setState({ liveThreadEnabled: true, autoLiveThreadEnabled: true })
				useSettingsStore.getState().setLiveThreadEnabled(false)
			})

			expect(useSettingsStore.getState().liveThreadEnabled).toBe(false)
			expect(useSettingsStore.getState().autoLiveThreadEnabled).toBe(false)
		})

		it('setSetting supports ignored user thread filtering toggle', () => {
			act(() => {
				useSettingsStore.getState().setSetting('hideIgnoredUserThreadsEnabled', false)
			})
			expect(useSettingsStore.getState().hideIgnoredUserThreadsEnabled).toBe(false)
		})

		it('setSetting supports related thread display modes', () => {
			act(() => {
				useSettingsStore.getState().setSetting('relatedThreadsDisplay', 'collapsible')
			})
			expect(useSettingsStore.getState().relatedThreadsDisplay).toBe('collapsible')
		})

		it('setSetting supports centered controls position', () => {
			act(() => {
				useSettingsStore.getState().setSetting('centeredControlsPosition', 'side')
			})
			expect(useSettingsStore.getState().centeredControlsPosition).toBe('side')
		})

		it('setSetting supports game release calendar toggle', () => {
			act(() => {
				useSettingsStore.getState().setSetting('gameReleaseCalendarEnabled', false)
			})
			expect(useSettingsStore.getState().gameReleaseCalendarEnabled).toBe(false)
		})

		it('setSetting supports game release calendar layout', () => {
			act(() => {
				useSettingsStore.getState().setSetting('gameReleaseCalendarLayout', 'bottom')
			})
			expect(useSettingsStore.getState().gameReleaseCalendarLayout).toBe('bottom')
		})

		it('setSetting supports movie release calendar toggle', () => {
			act(() => {
				useSettingsStore.getState().setSetting('movieReleaseCalendarCineEnabled', false)
			})
			expect(useSettingsStore.getState().movieReleaseCalendarCineEnabled).toBe(false)
		})

		it('setSetting supports movie release calendar layout', () => {
			act(() => {
				useSettingsStore.getState().setSetting('movieReleaseCalendarLayout', 'showcase')
			})
			expect(useSettingsStore.getState().movieReleaseCalendarLayout).toBe('showcase')
		})

		it('setSetting supports ITAD country', () => {
			act(() => {
				useSettingsStore.getState().setSetting('itadCountry', 'GB')
			})
			expect(useSettingsStore.getState().itadCountry).toBe('GB')
		})
	})

	describe('batch operations', () => {
		it('updateSettings updates multiple settings at once', () => {
			act(() => {
				useSettingsStore.getState().updateSettings({
					theme: 'light',
					infiniteScrollEnabled: true,
				})
			})

			const state = useSettingsStore.getState()
			expect(state.theme).toBe('light')
			expect(state.infiniteScrollEnabled).toBe(true)
		})

		it('updateSettings preserves other settings', () => {
			act(() => {
				useSettingsStore.getState().setBoldColor('#123456')
				useSettingsStore.getState().updateSettings({ theme: 'light' })
			})

			expect(useSettingsStore.getState().boldColor).toBe('#123456')
		})

		it('resetSettings restores all defaults', () => {
			act(() => {
				// Change several settings
				useSettingsStore.getState().setTheme('light')
				useSettingsStore.getState().setBoldColor('#000000')

				// Reset
				useSettingsStore.getState().resetSettings()
			})

			const state = useSettingsStore.getState()
			expect(state.theme).toBe(DEFAULT_SETTINGS.theme)
			expect(state.boldColor).toBe(DEFAULT_SETTINGS.boldColor)
		})
	})

	describe('ultrawide mode', () => {
		it('setUltrawideMode updates mode', () => {
			act(() => {
				useSettingsStore.getState().setUltrawideMode('wide')
			})
			expect(useSettingsStore.getState().ultrawideMode).toBe('wide')
		})

		it('supports all ultrawide mode values', () => {
			const modes = ['off', 'wide', 'extra-wide', 'full'] as const
			for (const mode of modes) {
				act(() => {
					useSettingsStore.getState().setUltrawideMode(mode)
				})
				expect(useSettingsStore.getState().ultrawideMode).toBe(mode)
			}
		})
	})

	describe('AI settings', () => {
		it('setGeminiApiKey updates API key', () => {
			act(() => {
				useSettingsStore.getState().setGeminiApiKey('gemini-key-123')
			})
			expect(useSettingsStore.getState().geminiApiKey).toBe('gemini-key-123')
		})

		it('setAIModel updates AI model', () => {
			act(() => {
				useSettingsStore.getState().setAIModel('gemini-4-hydrogen')
			})
			expect(useSettingsStore.getState().aiModel).toBe('gemini-4-hydrogen')
		})
	})
})
