import { useEffect, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { OPTIONAL_SERVICES, type ServiceId } from '@/constants/optional-services'
import { logger } from '@/lib/logger'
import { cn } from '@/lib/utils'
import { dismissService, requestServiceAccess } from '@/lib/service-access'
import { useGrantedServices, useServiceDismissed } from './use-service-access'

/** A thread can hold dozens of links to one shop; only the first offers to activate it. */
const offeredInPage = new Map<ServiceId, symbol>()

function useSingleOffer(service: ServiceId, enabled: boolean): boolean {
	const [owner] = useState(() => Symbol(service))
	const [offered, setOffered] = useState(false)

	useEffect(() => {
		if (!enabled) return
		if (!offeredInPage.has(service)) offeredInPage.set(service, owner)
		setOffered(offeredInPage.get(service) === owner)
		return () => {
			if (offeredInPage.get(service) === owner) offeredInPage.delete(service)
		}
	}, [enabled, owner, service])

	return offered
}

interface ServiceAccessPromptProps {
	service: ServiceId
	onDismiss?: () => void
	/** Fills the width of the page column instead of sitting among a post's text. */
	banner?: boolean
}

export function ServiceAccessPrompt({ service, onDismiss, banner = false }: ServiceAccessPromptProps) {
	const { label, purpose, sites } = OPTIONAL_SERVICES[service]

	function allow() {
		requestServiceAccess(service).catch(error => logger.error('Permission request failed', error))
	}

	return (
		<aside
			aria-label={`Activar ${label}`}
			className={cn(
				'mvp-service-access flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border border-border bg-card px-4 text-left text-card-foreground',
				banner ? 'mb-2.5 py-2.5' : 'my-3 max-w-[640px] py-3'
			)}
		>
			<div className="min-w-0 flex-1 basis-60">
				<p className="m-0 text-sm font-semibold">Activar {label}</p>
				<p className="m-0 mt-0.5 text-xs text-muted-foreground">
					Para {purpose}, MV Premium necesita conectarse a {sites}.
				</p>
			</div>
			<div className="ml-auto flex items-center gap-1">
				{onDismiss && (
					<Button type="button" size="sm" variant="ghost" onClick={onDismiss}>
						No mostrar
					</Button>
				)}
				<Button type="button" size="sm" onClick={allow}>
					Activar
				</Button>
			</div>
		</aside>
	)
}

interface ServiceAccessGateProps {
	service: ServiceId
	children: ReactNode
	/** Shown while the service is off, e.g. the plain link a card would replace. */
	fallback?: ReactNode
	/** For places the user opened on purpose: always offers activation and cannot be hidden. */
	persistent?: boolean
	banner?: boolean
}

/** Renders its children only once the service is allowed, offering to activate it otherwise. */
export function ServiceAccessGate({
	service,
	children,
	fallback = null,
	persistent = false,
	banner = false,
}: ServiceAccessGateProps) {
	const granted = useGrantedServices()
	const dismissed = useServiceDismissed(service)
	const blocked = granted !== null && !granted.includes(service)
	const offered = useSingleOffer(service, blocked && !persistent && !dismissed)

	if (granted === null) return null
	if (!blocked) return <>{children}</>

	return (
		<>
			{fallback}
			{persistent ? (
				<ServiceAccessPrompt service={service} banner={banner} />
			) : (
				offered &&
				!dismissed && (
					<ServiceAccessPrompt service={service} banner={banner} onDismiss={() => void dismissService(service)} />
				)
			)}
		</>
	)
}
