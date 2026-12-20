import { z } from 'zod'

// FxTwitter v2 is only a source of metadata. Keep the public text, author and link from X.
const count = z.number().int().nonnegative().optional().catch(undefined)
const statusSchema = z.object({
	type: z.literal('status'),
	id: z.string(),
	author: z.object({
		screen_name: z.string(),
		protected: z.boolean().optional(),
		avatar_url: z.string().nullish(),
		verification: z.object({ verified: z.boolean(), type: z.string().nullish() }).nullish(),
	}),
	created_at: z.string().nullish(),
	replies: count,
	reposts: count,
	quotes: count,
	likes: count,
	replying_to: z.unknown().optional(),
	possibly_sensitive: z.boolean().nullish(),
	media: z.object({
		photos: z.array(z.object({ url: z.string() })).nullish(),
		videos: z.array(z.object({ thumbnail_url: z.string().nullish() })).nullish(),
	}).nullish(),
})
const responseSchema = z.object({ code: z.literal(200), status: statusSchema })

function imageUrl(raw: string | null | undefined): string | undefined {
	if (!raw) return undefined
	try {
		const url = new URL(raw)
		if (url.protocol !== 'https:' || url.host !== 'pbs.twimg.com' || url.username || url.password) return undefined
		// Avoid downloading full-resolution originals in a thread with many cards.
		if (url.searchParams.get('name') === 'orig') url.searchParams.set('name', 'medium')
		return url.href
	} catch {
		return undefined
	}
}

export function parseFxTwitterMetadata(raw: unknown, statusId: string, username: string) {
	const result = responseSchema.safeParse(raw)
	if (!result.success) return null
	const { status } = result.data
	const { author } = status
	if (status.id !== statusId || author.protected || author.screen_name.toLowerCase() !== username.toLowerCase()) return null

	const media = status.possibly_sensitive ? null : status.media
	const mediaUrls = (media?.photos ?? []).flatMap(photo => imageUrl(photo.url) ?? []).slice(0, 4)
	const videoThumbnailUrls = (media?.videos ?? []).flatMap(video => imageUrl(video.thumbnail_url) ?? []).slice(0, 4)
	const badge = author.verification?.type
	const isBusiness = badge === 'business' || badge === 'organization'
	return {
		authorAvatarUrl: imageUrl(author.avatar_url),
		isVerified: author.verification?.verified === true,
		verifiedType: badge === 'government' ? 'Government' : isBusiness ? 'Business' : undefined,
		createdAt: status.created_at,
		replyCount: status.replies,
		retweetCount: status.reposts,
		quoteCount: status.quotes,
		likeCount: status.likes,
		mediaUrls,
		videoThumbnailUrls,
		hasVideo: Boolean(media?.videos?.length),
		isStandalone: status.replying_to === null,
	}
}

export async function fetchFxTwitterMetadata(statusId: string, username: string) {
	if (!/^\d{1,20}$/.test(statusId) || !username) return null
	try {
		const response = await fetch(`https://api.fxtwitter.com/2/status/${statusId}`, {
			headers: { Accept: 'application/json' },
			credentials: 'omit',
			referrerPolicy: 'no-referrer',
			redirect: 'error',
			signal: AbortSignal.timeout(3500),
		})
		if (!response.ok) return null
		return parseFxTwitterMetadata(await response.json(), statusId, username)
	} catch {
		// Optional metadata must never prevent an oEmbed card from rendering.
		return null
	}
}
