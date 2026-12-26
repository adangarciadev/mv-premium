import { useEffect, useRef, useState } from 'react'
import ShieldCheck from 'lucide-react/dist/esm/icons/shield-check'
import { browser } from 'wxt/browser'
import { Button } from '@/components/ui/button'
import { OPTIONAL_SERVICES, type ServiceId } from '@/constants/optional-services'
import { logger } from '@/lib/logger'
import { declineServiceAccess, requestServiceAccess } from '@/lib/service-access'

async function closeView(): Promise<void> {
	// window.close() is ignored in tabs, which is how this page opens on Android.
	const tab = await browser.tabs.getCurrent()
	if (tab?.id !== undefined) await browser.tabs.remove(tab.id)
	else window.close()
}

export function PermissionView({ service }: { service: ServiceId }) {
	const { label, purpose, sites } = OPTIONAL_SERVICES[service]
	const [status, setStatus] = useState<'idle' | 'denied' | 'failed'>('idle')
	const settled = useRef(false)

	useEffect(() => {
		// Closing the window counts as "not now", so whoever is waiting does not hang.
		const handleClose = () => {
			if (!settled.current) void declineServiceAccess(service)
		}
		window.addEventListener('pagehide', handleClose)
		return () => window.removeEventListener('pagehide', handleClose)
	}, [service])

	async function finish() {
		settled.current = true
		await closeView()
	}

	function allow() {
		requestServiceAccess(service).then(
			granted => (granted ? finish() : setStatus('denied')),
			error => {
				logger.error('Permission request failed', error)
				setStatus('failed')
			}
		)
	}

	async function decline() {
		await declineServiceAccess(service)
		await finish()
	}

	return (
		<main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 p-6">
			<ShieldCheck className="h-9 w-9 text-primary" aria-hidden="true" />
			<div className="space-y-2">
				<h1 className="text-xl font-semibold tracking-tight">Activar {label}</h1>
				<p className="text-sm">
					Para {purpose}, MV Premium necesita conectarse a <strong>{sites}</strong>.
				</p>
			</div>
			<ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
				<li>
					El navegador puede avisar de «leer y modificar datos». Es su texto estándar y solo afecta a esos sitios.
				</li>
				<li>El resto de MV Premium funciona igual si no lo permites.</li>
				<li>Puedes retirarlo cuando quieras en Ajustes → Integraciones.</li>
			</ul>
			<p role="status" className="text-sm text-destructive empty:hidden">
				{status === 'denied' && 'No se ha concedido el permiso. Puedes intentarlo de nuevo.'}
				{status === 'failed' && 'El navegador no ha podido mostrar la solicitud. Inténtalo de nuevo.'}
			</p>
			<div className="flex gap-2">
				<Button onClick={allow} autoFocus>
					Permitir
				</Button>
				<Button variant="ghost" onClick={() => void decline()}>
					Ahora no
				</Button>
			</div>
		</main>
	)
}
