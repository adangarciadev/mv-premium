import ReactDOM from 'react-dom/client'
import { AppProvider } from '@/providers/app-provider'
import { isServiceId } from '@/constants/optional-services'
import { PermissionView } from './permission-view'
import '../options/style.css'

const service = new URLSearchParams(window.location.search).get('service')

ReactDOM.createRoot(document.getElementById('root')!).render(
	<AppProvider withToaster={false}>
		{isServiceId(service) ? (
			<PermissionView service={service} />
		) : (
			<p className="p-6 text-sm">Este permiso ya no existe. Puedes cerrar esta ventana.</p>
		)}
	</AppProvider>
)
