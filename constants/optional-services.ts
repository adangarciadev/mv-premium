/**
 * Third-party services whose host access is requested only when the user needs them.
 *
 * Adding a REQUIRED host to the manifest disables the extension (Chrome) or holds the update
 * (Firefox) for every user until they accept it. New services belong here instead.
 * Keep origin strings stable: browsers match them literally when carrying grants over.
 *
 * wxt.config.ts imports this file, so it must not import anything through the `@/` alias.
 */
interface OptionalServiceDefinition {
	label: string
	/** Completes "Para …, MV Premium necesita conectarse a …". */
	purpose: string
	/** Domains as shown to the user. */
	sites: string
	origins: readonly string[]
	/** Other services this one cannot work without. Origins are never repeated between services. */
	requires?: readonly string[]
}

export const OPTIONAL_SERVICES = {
	steam: {
		label: 'Steam',
		purpose: 'mostrar fichas y precios de Steam',
		sites: 'store.steampowered.com',
		origins: ['*://store.steampowered.com/*'],
	},
	gog: {
		label: 'GOG',
		purpose: 'mostrar fichas y precios de GOG',
		sites: 'catalog.gog.com',
		origins: ['https://catalog.gog.com/*'],
	},
	games: {
		label: 'Videojuegos (IGDB)',
		purpose: 'buscar videojuegos y mostrar próximos lanzamientos',
		sites: 'IGDB, Twitch, Steam, App Store y Google Play',
		origins: ['*://api.igdb.com/*', '*://id.twitch.tv/*', 'https://itunes.apple.com/*', 'https://play.google.com/*'],
		requires: ['steam'],
	},
	deals: {
		label: 'Ofertas de juegos',
		purpose: 'comparar precios de juegos',
		sites: 'isthereanydeal.com',
		origins: ['https://api.isthereanydeal.com/*'],
	},
	football: {
		label: 'Calendario de fútbol',
		purpose: 'mostrar partidos y clasificaciones',
		sites: 'football-data.org',
		origins: ['https://api.football-data.org/*'],
	},
	images: {
		label: 'Subida de imágenes',
		purpose: 'subir imágenes sin configurar ImgBB',
		sites: 'freeimage.host',
		origins: ['https://freeimage.host/*'],
	},
	anime: {
		label: 'Imágenes de anime y manga',
		purpose: 'insertar plantillas de anime y manga con sus imágenes',
		sites: 'AniList y freeimage.host',
		origins: ['https://s4.anilist.co/*'],
		requires: ['images'],
	},
	twitter: {
		label: 'Tweets Lite',
		purpose: 'completar los tweets y bloquear los originales, que pesan más',
		sites: 'X (Twitter)',
		origins: ['https://platform.twitter.com/*', 'https://cdn.syndication.twimg.com/*', 'https://publish.x.com/*'],
	},
	fragrantica: {
		label: 'Fragrantica',
		purpose: 'mostrar fichas de perfumes',
		sites: 'fragrantica.com y fragrantica.es',
		origins: [
			'https://www.fragrantica.com/*',
			'https://fragrantica.com/*',
			'https://www.fragrantica.es/*',
			'https://fragrantica.es/*',
		],
	},
	mercadona: {
		label: 'Mercadona',
		purpose: 'buscar productos y mostrar sus fichas',
		sites: 'tienda.mercadona.es',
		origins: ['https://tienda.mercadona.es/*'],
	},
} as const satisfies Record<string, OptionalServiceDefinition>

export type ServiceId = keyof typeof OPTIONAL_SERVICES

export const SERVICE_IDS = Object.keys(OPTIONAL_SERVICES) as ServiceId[]

export const OPTIONAL_ORIGINS: string[] = SERVICE_IDS.flatMap(id => [...OPTIONAL_SERVICES[id].origins])

export function isServiceId(value: unknown): value is ServiceId {
	return SERVICE_IDS.includes(value as ServiceId)
}

/** Every origin a service needs, including those of the services it requires. */
export function getServiceOrigins(id: ServiceId): string[] {
	const service: OptionalServiceDefinition = OPTIONAL_SERVICES[id]
	return [...service.origins, ...(service.requires ?? []).flatMap(other => getServiceOrigins(other as ServiceId))]
}
