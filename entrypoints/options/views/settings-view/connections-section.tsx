/**
 * Connections - Review and change which optional services MV Premium may contact
 */
import { toast } from 'sonner'
import Plug from 'lucide-react/dist/esm/icons/plug'
import { useGrantedServices } from '@/components/service-access'
import { Switch } from '@/components/ui/switch'
import { OPTIONAL_SERVICES, SERVICE_IDS, type ServiceId } from '@/constants/optional-services'
import { logger } from '@/lib/logger'
import { requestServiceAccess, revokeServiceAccess } from '@/lib/service-access'

export function ConnectionsSection() {
	const granted = useGrantedServices()

	function toggle(service: ServiceId, enable: boolean) {
		const { label } = OPTIONAL_SERVICES[service]
		// No await before requesting: the browser only accepts it inside the click itself.
		const change = enable ? requestServiceAccess(service) : revokeServiceAccess(service).then(() => true)
		change.then(
			done => {
				if (done) toast.success(enable ? `${label}: conexión permitida` : `${label}: conexión retirada`)
			},
			error => {
				logger.error('Could not change service access', error)
				toast.error('No se pudo cambiar el permiso')
			}
		)
	}

	return (
		<div className="py-4">
			<div className="flex gap-3">
				<Plug className="mt-0.5 h-5 w-5 text-primary" />
				<div>
					<h4 className="text-sm font-medium leading-none">Conexiones opcionales</h4>
					<p className="mt-1.5 max-w-md text-sm text-muted-foreground">
						Permisos del navegador que solo necesitan algunas funciones. Actívalos aquí o la primera vez que uses cada
						una.
					</p>
				</div>
			</div>
			<ul className="mt-3 divide-y divide-border/60 pl-8">
				{SERVICE_IDS.map(service => {
					const { label, purpose, sites } = OPTIONAL_SERVICES[service]
					return (
						<li key={service} className="flex items-center justify-between gap-4 py-2.5">
							<div className="min-w-0">
								<p id={`connection-${service}`} className="text-sm font-medium">
									{label}
								</p>
								<p className="mt-0.5 text-xs text-muted-foreground">
									Para {purpose} · {sites}
								</p>
							</div>
							<Switch
								aria-labelledby={`connection-${service}`}
								checked={granted?.includes(service) ?? false}
								disabled={granted === null}
								onCheckedChange={checked => toggle(service, checked)}
							/>
						</li>
					)
				})}
			</ul>
		</div>
	)
}
