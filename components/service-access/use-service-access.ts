import { useEffect, useState } from 'react'
import type { ServiceId } from '@/constants/optional-services'
import { logger } from '@/lib/logger'
import {
	getDismissedServices,
	getGrantedServices,
	watchDismissedServices,
	watchGrantedServices,
} from '@/lib/service-access'

/** Granted services, kept up to date. Null until known. */
export function useGrantedServices(): ServiceId[] | null {
	const [granted, setGranted] = useState<ServiceId[] | null>(null)

	useEffect(() => {
		let active = true
		const unwatch = watchGrantedServices(setGranted)
		getGrantedServices().then(
			value => {
				if (active) setGranted(current => current ?? value)
			},
			error => {
				logger.warn('Could not read service access', error)
				if (active) setGranted(current => current ?? [])
			}
		)
		return () => {
			active = false
			unwatch()
		}
	}, [])

	return granted
}

export function useServiceDismissed(service: ServiceId): boolean {
	const [dismissed, setDismissed] = useState(false)

	useEffect(() => {
		let active = true
		const update = (services: ServiceId[]) => {
			if (active) setDismissed(services.includes(service))
		}
		const unwatch = watchDismissedServices(update)
		getDismissedServices().then(update, () => {})
		return () => {
			active = false
			unwatch()
		}
	}, [service])

	return dismissed
}
