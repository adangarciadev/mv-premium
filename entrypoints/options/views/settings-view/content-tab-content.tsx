/**
 * Content Tab Content - Bold color + page width settings + dashboard icon + work mode
 */
import { useState } from 'react'
import PanelTopClose from 'lucide-react/dist/esm/icons/panel-top-close'
import Sparkles from 'lucide-react/dist/esm/icons/sparkles'
import MessageSquare from 'lucide-react/dist/esm/icons/message-square'
import Flower2 from 'lucide-react/dist/esm/icons/flower-2'
import ShoppingBasket from 'lucide-react/dist/esm/icons/shopping-basket'
import Settings2 from 'lucide-react/dist/esm/icons/settings-2'
import LayoutDashboard from 'lucide-react/dist/esm/icons/layout-dashboard'
import Shield from 'lucide-react/dist/esm/icons/shield'
import Rocket from 'lucide-react/dist/esm/icons/rocket'
import Cog from 'lucide-react/dist/esm/icons/cog'
import Briefcase from 'lucide-react/dist/esm/icons/briefcase'
import AtSign from 'lucide-react/dist/esm/icons/at-sign'
import CircleUserRound from 'lucide-react/dist/esm/icons/circle-user-round'
import Image from 'lucide-react/dist/esm/icons/image'
import Play from 'lucide-react/dist/esm/icons/play'
import Share2 from 'lucide-react/dist/esm/icons/share-2'
import Gamepad2 from 'lucide-react/dist/esm/icons/gamepad-2'
import Hash from 'lucide-react/dist/esm/icons/hash'
import AppWindow from 'lucide-react/dist/esm/icons/app-window'
import Check from 'lucide-react/dist/esm/icons/check'
import { toast } from 'sonner'
import { logger } from '@/lib/logger'
import { requestServiceAccess } from '@/lib/service-access'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SettingsSection } from '../../components/settings/settings-section'
import { SettingRow, ColorPickerWithConfirm } from '../../components/settings'
import { useSettingsStore } from '@/store/settings-store'
import type { DashboardIcon, WorkModeOptions } from '@/store/settings-types'
import { browser } from 'wxt/browser'
import { isHighlightedSetting, shouldShowSetting, type SettingsContentFilter } from './constants'

const logoUrl = browser.runtime.getURL('/icon/48.png')

const DASHBOARD_ICON_OPTIONS: { value: DashboardIcon; label: string; icon: React.ReactNode }[] = [
	{ value: 'logo', label: 'Logo MV Premium', icon: <img src={logoUrl} alt="Logo" className="h-4 w-4" /> },
	{ value: 'user-shield', label: 'Escudo', icon: <Shield className="h-4 w-4" /> },
	{ value: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
	{ value: 'rocket', label: 'Cohete', icon: <Rocket className="h-4 w-4" /> },
	{ value: 'gears', label: 'Engranajes', icon: <Cog className="h-4 w-4" /> },
]

const CONTENT_SETTING_IDS = [
	'bold-color',
	'twitter-lite',
	'fragrantica-embeds',
	'mercadona-embeds',
	'dashboard-icon',
	'hide-header',
	'work-mode',
	'ultrawide-mode',
]

export function ContentTabContent({ settingFilter }: { settingFilter?: SettingsContentFilter }) {
	const {
		boldColor,
		boldColorEnabled,
		twitterLiteEmbedsEnabled,
		fragranticaEmbedsEnabled,
		mercadonaEmbedsEnabled,
		hideHeaderEnabled,
		workModeEnabled,
		workModeOptions,
		workModeTabTitle,
		setBoldColor,
		setBoldColorEnabled,
		dashboardIcon,
		setSetting,
	} =
		useSettingsStore()

	const updateWorkModeOption = (key: keyof WorkModeOptions, value: boolean) => {
		setSetting('workModeOptions', { ...workModeOptions, [key]: value })
	}

	const rowState = (settingId: string) => ({
		settingId,
		hidden: !shouldShowSetting(settingFilter, settingId),
		highlighted: isHighlightedSetting(settingFilter, settingId),
	})
	const visibleRows = CONTENT_SETTING_IDS.filter(settingId => shouldShowSetting(settingFilter, settingId))
	const showSeparatorBefore = (settingId: string) => visibleRows.indexOf(settingId) > 0

	return (
		<SettingsSection title="Contenido" description="Funciones para visualizar y organizar contenido en hilos.">
			{/* Text Styling */}
			<SettingRow
				{...rowState('bold-color')}
				icon={<Sparkles className="h-4 w-4" />}
				label="Personalizar color de negrita"
				description="Usa un color personalizado para el texto en negrita. Desactivado = color nativo de Mediavida."
			>
				<div className="flex items-center gap-3">
					{boldColorEnabled && (
						<ColorPickerWithConfirm value={boldColor || '#ffffff'} defaultValue="#ffffff" onConfirm={setBoldColor} />
					)}
					<Switch
						checked={boldColorEnabled}
						onCheckedChange={checked => {
							setBoldColorEnabled(checked)
							toast.success(checked ? 'Color personalizado activado' : 'Color nativo restaurado')
						}}
					/>
				</div>
			</SettingRow>

			{showSeparatorBefore('twitter-lite') && <Separator />}

			<SettingRow
				{...rowState('twitter-lite')}
				icon={<MessageSquare className="h-4 w-4" />}
				label="Tweets Lite"
				description="Muestra tarjetas ligeras de X/Twitter. Si X no facilita los datos de un tweet público, la extensión consulta su ID en FxTwitter para mostrar el avatar, las imágenes y las estadísticas."
			>
				<Switch
					checked={twitterLiteEmbedsEnabled}
					onCheckedChange={checked => {
						// Tweets Lite also works without it, with FxTwitter's data and without blocking X's scripts.
						if (checked) requestServiceAccess('twitter').catch(error => logger.warn('Permission request failed', error))
						setSetting('twitterLiteEmbedsEnabled', checked)
						toast.success(checked ? 'Modo ligero de tweets activado' : 'Configuración guardada')
					}}
				/>
			</SettingRow>

			{showSeparatorBefore('fragrantica-embeds') && <Separator />}

			<SettingRow
				{...rowState('fragrantica-embeds')}
				icon={<Flower2 className="h-4 w-4" />}
				label="Fichas de Fragrantica"
				description="Convierte enlaces de perfumes de Fragrantica en tarjetas ligeras con imagen, valoración, acordes, pirámide y uso recomendado."
			>
				<Switch
					checked={fragranticaEmbedsEnabled}
					onCheckedChange={checked => {
						setSetting('fragranticaEmbedsEnabled', checked)
						toast.success(checked ? 'Fichas de Fragrantica activadas' : 'Configuración guardada')
					}}
				/>
			</SettingRow>

			{showSeparatorBefore('mercadona-embeds') && <Separator />}
			<SettingRow
				{...rowState('mercadona-embeds')}
				icon={<ShoppingBasket className="h-4 w-4" />}
				label="Fichas de Mercadona"
				description="Busca alimentos y bebidas desde el editor y consulta sus fichas en los hilos."
			>
				<Switch
					aria-label="Fichas de Mercadona"
					checked={mercadonaEmbedsEnabled}
					onCheckedChange={checked => {
						setSetting('mercadonaEmbedsEnabled', checked)
						toast.success('Ajuste guardado. Recarga el hilo para aplicarlo.')
					}}
				/>
			</SettingRow>

			{showSeparatorBefore('dashboard-icon') && <Separator />}

			{/* Dashboard Icon Selection */}
			<SettingRow
				{...rowState('dashboard-icon')}
				icon={<LayoutDashboard className="h-4 w-4" />}
				label="Icono del Dashboard"
				description="Elige el icono que aparece en el navbar de Mediavida para acceder al panel."
			>
				<Select
					value={dashboardIcon || 'logo'}
					onValueChange={val => {
						setSetting('dashboardIcon', val as DashboardIcon)
						toast.success('Icono actualizado. Recarga Mediavida para ver el cambio.')
					}}
				>
					<SelectTrigger className="w-[180px]">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						{DASHBOARD_ICON_OPTIONS.map(opt => (
							<SelectItem key={opt.value} value={opt.value}>
								<span className="flex items-center gap-2">
									{opt.icon}
									{opt.label}
								</span>
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</SettingRow>

			{showSeparatorBefore('hide-header') && <Separator />}

			{/* Hide Header */}
			<SettingRow
				{...rowState('hide-header')}
				icon={<PanelTopClose className="h-4 w-4" />}
				label="Ocultar cabecera"
				description="Oculta el header/navbar superior de Mediavida para ganar espacio vertical. También disponible como atajo de teclado."
			>
				<Switch
					checked={hideHeaderEnabled}
					onCheckedChange={checked => {
						setSetting('hideHeaderEnabled', checked)
						toast.success(checked ? 'Cabecera oculta' : 'Cabecera visible')
					}}
				/>
			</SettingRow>

			{showSeparatorBefore('work-mode') && <Separator />}

			{/* Work Mode */}
			<SettingRow
				{...rowState('work-mode')}
				icon={<Briefcase className="h-4 w-4" />}
				label="Modo trabajo"
				description="Oculta contenido visual del foro para navegar discretamente. También disponible como atajo de teclado."
			>
				<Switch
					checked={workModeEnabled}
					onCheckedChange={checked => {
						setSetting('workModeEnabled', checked)
						toast.success(checked ? 'Modo trabajo activado' : 'Modo trabajo desactivado')
					}}
				/>
			</SettingRow>

			{workModeEnabled && shouldShowSetting(settingFilter, 'work-mode') && (
				<div className="ml-6 space-y-1 border-l-2 border-muted pl-4 pb-1">
					<p className="text-xs text-muted-foreground mb-3">Elige qué contenido ocultar:</p>

					<div className="flex items-center justify-between py-1.5">
						<div className="flex items-center gap-2">
							<CircleUserRound className="h-3.5 w-3.5 text-muted-foreground" />
							<span className="text-sm">Avatares</span>
						</div>
						<Switch
							checked={workModeOptions.hideAvatars}
							onCheckedChange={checked => updateWorkModeOption('hideAvatars', checked)}
						/>
					</div>

					<div className="flex items-center justify-between py-1.5">
						<div className="flex items-center gap-2">
							<AtSign className="h-3.5 w-3.5 text-muted-foreground" />
							<span className="text-sm">Tu nick en la cabecera (hover para mostrarlo)</span>
						</div>
						<Switch
							checked={workModeOptions.hideUsername !== false}
							onCheckedChange={checked => updateWorkModeOption('hideUsername', checked)}
						/>
					</div>

					<div className="flex items-center justify-between py-1.5">
						<div className="flex items-center gap-2">
							<Image className="h-3.5 w-3.5 text-muted-foreground" />
							<span className="text-sm">Imágenes</span>
						</div>
						<Switch
							checked={workModeOptions.hideImages}
							onCheckedChange={checked => updateWorkModeOption('hideImages', checked)}
						/>
					</div>

					<div className="flex items-center justify-between py-1.5">
						<div className="flex items-center gap-2">
							<Play className="h-3.5 w-3.5 text-muted-foreground" />
							<span className="text-sm">Videos</span>
						</div>
						<Switch
							checked={workModeOptions.hideVideos}
							onCheckedChange={checked => updateWorkModeOption('hideVideos', checked)}
						/>
					</div>

					<div className="flex items-center justify-between py-1.5">
						<div className="flex items-center gap-2">
							<Share2 className="h-3.5 w-3.5 text-muted-foreground" />
							<span className="text-sm">Redes sociales</span>
						</div>
						<Switch
							checked={workModeOptions.hideSocialEmbeds}
							onCheckedChange={checked => updateWorkModeOption('hideSocialEmbeds', checked)}
						/>
					</div>

					<div className="flex items-center justify-between py-1.5">
						<div className="flex items-center gap-2">
							<Gamepad2 className="h-3.5 w-3.5 text-muted-foreground" />
							<span className="text-sm">Tarjetas de Steam y GOG</span>
						</div>
						<Switch
							checked={workModeOptions.hideSteamCards}
							onCheckedChange={checked => updateWorkModeOption('hideSteamCards', checked)}
						/>
					</div>

					<div className="flex items-center justify-between py-1.5">
						<div className="flex items-center gap-2">
							<Hash className="h-3.5 w-3.5 text-muted-foreground" />
							<span className="text-sm">Iconos de subforos</span>
						</div>
						<Switch
							checked={workModeOptions.hideForumIcons}
							onCheckedChange={checked => updateWorkModeOption('hideForumIcons', checked)}
						/>
					</div>

					<div className="flex items-center justify-between py-1.5">
						<div className="flex items-center gap-2">
							<AppWindow className="h-3.5 w-3.5 text-muted-foreground" />
							<span className="text-sm">Camuflar pestaña</span>
						</div>
						<Switch
							checked={workModeOptions.disguiseTab}
							onCheckedChange={checked => updateWorkModeOption('disguiseTab', checked)}
						/>
					</div>

					{workModeOptions.disguiseTab && (
						<TabTitleInput value={workModeTabTitle} onConfirm={val => setSetting('workModeTabTitle', val)} />
					)}
				</div>
			)}

			{showSeparatorBefore('ultrawide-mode') && <Separator />}

			{/* Page Width - Layout */}
			<PageWidthSettings settingFilter={settingFilter} />
		</SettingsSection>
	)
}

function PageWidthSettings({ settingFilter }: { settingFilter?: SettingsContentFilter }) {
	const { ultrawideMode, setUltrawideMode } = useSettingsStore()

	return (
		<SettingRow
			settingId="ultrawide-mode"
			hidden={!shouldShowSetting(settingFilter, 'ultrawide-mode')}
			highlighted={isHighlightedSetting(settingFilter, 'ultrawide-mode')}
			icon={<Settings2 className="h-4 w-4" />}
			label="Modo Ultrawide"
			description="Ajusta el ancho del contenido. Ideal para monitores grandes."
		>
			<Select
				value={ultrawideMode}
				onValueChange={val => {
					setUltrawideMode(val as typeof ultrawideMode)
					toast.success('Configuración guardada')
				}}
			>
				<SelectTrigger className="w-[180px]">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="off">Off</SelectItem>
					<SelectItem value="wide">Wide</SelectItem>
					<SelectItem value="extra-wide">Extrawide</SelectItem>
					<SelectItem value="full">Ultrawide</SelectItem>
				</SelectContent>
			</Select>
		</SettingRow>
	)
}

const MAX_TAB_TITLE_LENGTH = 40

function TabTitleInput({ value, onConfirm }: { value: string; onConfirm: (val: string) => void }) {
	const [draft, setDraft] = useState(value)

	const handleConfirm = () => {
		const trimmed = draft.trim() || 'Documentación'
		onConfirm(trimmed)
		setDraft(trimmed)
		toast.success('Título de pestaña actualizado')
	}

	return (
		<div className="ml-6 mt-1 mb-1">
			<label className="text-xs text-muted-foreground mb-1.5 block">
				Título de la pestaña ({draft.length}/{MAX_TAB_TITLE_LENGTH})
			</label>
			<div className="flex items-center gap-2">
				<input
					type="text"
					value={draft}
					onChange={e => setDraft(e.target.value.slice(0, MAX_TAB_TITLE_LENGTH))}
					onKeyDown={e => { if (e.key === 'Enter') handleConfirm() }}
					placeholder="Documentación"
					maxLength={MAX_TAB_TITLE_LENGTH}
					className="flex-1 rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
				/>
				<button
					type="button"
					onClick={handleConfirm}
					className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
					title="Confirmar título"
				>
					<Check className="h-4 w-4" />
				</button>
			</div>
		</div>
	)
}
