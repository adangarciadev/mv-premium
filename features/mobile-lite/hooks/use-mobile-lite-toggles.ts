import { useEffect, useState } from 'react'
import { ensureServiceAccess } from '@/lib/service-access'
import { getSettings, useSettingsStore } from '@/store/settings-store'
import { applyMobileLiteHiddenThreads } from '../logic/hidden-threads'
import { syncMobileLiteGalleryButton } from '../logic/gallery'
import { syncMobileLiteLiveThreadButton } from '../logic/live-thread'
import { syncMobileLiteQuoteSelection } from '../logic/quote-selection'
import { syncMobileLitePostGestures } from '../logic/post-gestures'
import { type SavingMobileLiteSetting } from '../components/panel-helpers'
import { useAutoDismiss } from './use-auto-dismiss'
import { applyRelatedThreadsDisplay } from '@/features/related-threads'
import type { RelatedThreadsDisplay } from '@/store/settings-types'

/**
 * Mobile Lite feature toggles (live thread, gallery button, quote-on-selection,
 * hide-thread button, post swipe gestures). Each toggle writes to the settings
 * store, runs its side effect, and rolls back on failure.
 */
export function useMobileLiteToggles(open: boolean) {
	const [twitterLiteEmbedsEnabled, setTwitterLiteEmbedsEnabled] = useState(false)
	const [liveThreadEnabled, setLiveThreadEnabled] = useState(false)
	const [galleryButtonEnabled, setGalleryButtonEnabled] = useState(true)
	const [quoteSelectionEnabled, setQuoteSelectionEnabled] = useState(true)
	const [hideThreadButtonEnabled, setHideThreadButtonEnabled] = useState(true)
	const [postGesturesEnabled, setPostGesturesEnabled] = useState(true)
	const [relatedThreadsDisplay, setRelatedThreadsDisplay] = useState<RelatedThreadsDisplay>('hidden')
	const [savingMobileLiteSetting, setSavingMobileLiteSetting] = useState<SavingMobileLiteSetting>(null)
	const [statusMessage, setStatusMessage] = useState<string | null>(null)
	const [errorMessage, setErrorMessage] = useState<string | null>(null)

	useAutoDismiss(statusMessage, setStatusMessage)

	useEffect(() => {
		if (!open) return

		let mounted = true
		getSettings()
			.then(settings => {
				if (!mounted) return
				setLiveThreadEnabled(settings.liveThreadEnabled === true)
				setTwitterLiteEmbedsEnabled(settings.twitterLiteEmbedsEnabled === true)
				setGalleryButtonEnabled(settings.galleryButtonEnabled !== false)
				setQuoteSelectionEnabled(settings.quoteSelectionEnabled !== false)
				setHideThreadButtonEnabled(settings.hideThreadEnabled !== false)
				setPostGesturesEnabled(settings.mobileLitePostGesturesEnabled !== false)
				setRelatedThreadsDisplay(settings.relatedThreadsDisplay ?? 'hidden')
				setStatusMessage(null)
				setErrorMessage(null)
			})
			.catch(() => {
				if (mounted) setErrorMessage('No se pudieron cargar los ajustes de Mobile Lite.')
			})

		return () => {
			mounted = false
		}
	}, [open])

	const toggleTwitterLite = () => {
		const nextEnabled = !twitterLiteEmbedsEnabled
		setSavingMobileLiteSetting('twitterLiteEmbedsEnabled')
		setErrorMessage(null)
		setStatusMessage(null)
		try {
			useSettingsStore.getState().setSetting('twitterLiteEmbedsEnabled', nextEnabled)
			setTwitterLiteEmbedsEnabled(nextEnabled)
			if (nextEnabled) void ensureServiceAccess('twitter')
			setStatusMessage('Tweets Lite ' + (nextEnabled ? 'activados' : 'desactivados') + '. Recarga el hilo para aplicar el cambio.')
		} catch {
			setErrorMessage('No se pudo cambiar Tweets Lite. Inténtalo de nuevo.')
		} finally {
			setSavingMobileLiteSetting(null)
		}
	}

	const toggleLiveThread = async () => {
		const nextEnabled = !liveThreadEnabled
		setSavingMobileLiteSetting('liveThreadEnabled')
		setErrorMessage(null)
		setStatusMessage(null)
		try {
			useSettingsStore.getState().setLiveThreadEnabled(nextEnabled)
			setLiveThreadEnabled(nextEnabled)
			await syncMobileLiteLiveThreadButton(nextEnabled)
			setStatusMessage(nextEnabled ? 'Modo Live activado.' : 'Modo Live desactivado.')
		} catch {
			setLiveThreadEnabled(!nextEnabled)
			setErrorMessage('No se pudo cambiar el Modo Live.')
		} finally {
			setSavingMobileLiteSetting(null)
		}
	}

	const toggleGallery = async () => {
		const nextEnabled = !galleryButtonEnabled
		setSavingMobileLiteSetting('galleryButtonEnabled')
		setErrorMessage(null)
		setStatusMessage(null)
		try {
			useSettingsStore.getState().setSetting('galleryButtonEnabled', nextEnabled)
			setGalleryButtonEnabled(nextEnabled)
			await syncMobileLiteGalleryButton(nextEnabled)
			setStatusMessage(nextEnabled ? 'Botón de galería activado.' : 'Botón de galería desactivado.')
		} catch {
			setGalleryButtonEnabled(!nextEnabled)
			setErrorMessage('No se pudo cambiar el botón de galería.')
		} finally {
			setSavingMobileLiteSetting(null)
		}
	}

	const toggleQuoteSelection = async () => {
		const nextEnabled = !quoteSelectionEnabled
		setSavingMobileLiteSetting('quoteSelectionEnabled')
		setErrorMessage(null)
		setStatusMessage(null)
		try {
			useSettingsStore.getState().setSetting('quoteSelectionEnabled', nextEnabled)
			setQuoteSelectionEnabled(nextEnabled)
			await syncMobileLiteQuoteSelection(nextEnabled)
			setStatusMessage(nextEnabled ? 'Citar selección activado.' : 'Citar selección desactivado.')
		} catch {
			setQuoteSelectionEnabled(!nextEnabled)
			setErrorMessage('No se pudo cambiar Citar selección.')
		} finally {
			setSavingMobileLiteSetting(null)
		}
	}

	const toggleHideThread = () => {
		const nextEnabled = !hideThreadButtonEnabled
		setSavingMobileLiteSetting('hideThreadEnabled')
		setErrorMessage(null)
		setStatusMessage(null)
		try {
			useSettingsStore.getState().setSetting('hideThreadEnabled', nextEnabled)
			setHideThreadButtonEnabled(nextEnabled)
			applyMobileLiteHiddenThreads()
			setStatusMessage(nextEnabled ? 'Botón de ocultar hilos activado.' : 'Botón de ocultar hilos desactivado.')
		} catch {
			setHideThreadButtonEnabled(!nextEnabled)
			setErrorMessage('No se pudo cambiar el botón de ocultar hilos.')
		} finally {
			setSavingMobileLiteSetting(null)
		}
	}

	const togglePostGestures = () => {
		const nextEnabled = !postGesturesEnabled
		setSavingMobileLiteSetting('mobileLitePostGesturesEnabled')
		setErrorMessage(null)
		setStatusMessage(null)
		try {
			useSettingsStore.getState().setSetting('mobileLitePostGesturesEnabled', nextEnabled)
			setPostGesturesEnabled(nextEnabled)
			syncMobileLitePostGestures()
			setStatusMessage(nextEnabled ? 'Gestos de swipe activados.' : 'Gestos de swipe desactivados.')
		} catch {
			setPostGesturesEnabled(!nextEnabled)
			setErrorMessage('No se pudieron cambiar los gestos de swipe.')
		} finally {
			setSavingMobileLiteSetting(null)
		}
	}

	const selectRelatedThreadsDisplay = (mode: RelatedThreadsDisplay) => {
		if (mode === relatedThreadsDisplay) return

		const previousMode = relatedThreadsDisplay
		setSavingMobileLiteSetting('relatedThreadsDisplay')
		setErrorMessage(null)
		setStatusMessage(null)
		try {
			useSettingsStore.getState().setSetting('relatedThreadsDisplay', mode)
			setRelatedThreadsDisplay(mode)
			applyRelatedThreadsDisplay(mode)
			const label = mode === 'hidden' ? 'ocultos' : mode === 'collapsible' ? 'en desplegable' : 'en modo original'
			setStatusMessage(`Hilos relacionados ${label}.`)
		} catch {
			setRelatedThreadsDisplay(previousMode)
			setErrorMessage('No se pudo cambiar la visualización de los hilos relacionados.')
		} finally {
			setSavingMobileLiteSetting(null)
		}
	}

	return {
		twitterLiteEmbedsEnabled,
		toggleTwitterLite,
		liveThreadEnabled,
		galleryButtonEnabled,
		quoteSelectionEnabled,
		hideThreadButtonEnabled,
		postGesturesEnabled,
		relatedThreadsDisplay,
		savingMobileLiteSetting,
		statusMessage,
		errorMessage,
		toggleLiveThread,
		toggleGallery,
		toggleQuoteSelection,
		toggleHideThread,
		togglePostGestures,
		selectRelatedThreadsDisplay,
	}
}
