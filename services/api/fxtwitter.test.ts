import { describe, expect, it } from 'vitest'
import { parseFxTwitterMetadata } from './fxtwitter'

const author = { screen_name: 'usuario', avatar_url: 'https://pbs.twimg.com/profile_images/123/avatar.jpg' }
const status = { type: 'status', id: '123', author, likes: 0 }

function parse(overrides: Record<string, unknown>) {
	return parseFxTwitterMetadata({ code: 200, status: { ...status, ...overrides } }, '123', 'Usuario')
}

describe('FxTwitter metadata for Tweets Lite', () => {
	it('keeps zeroes, video posters and verification without using provider text or links', () => {
		const data = parse({
			url: 'https://example.com',
			text: 'Provider text',
			author: { ...author, verification: { verified: true, type: 'government' } },
			media: { videos: [{ thumbnail_url: 'https://pbs.twimg.com/ext_tw_video_thumb/1/frame.jpg' }] },
			replies: -1,
			quotes: null,
		})
		expect(data).toMatchObject({
			likeCount: 0, isVerified: true, verifiedType: 'Government', hasVideo: true,
			videoThumbnailUrls: ['https://pbs.twimg.com/ext_tw_video_thumb/1/frame.jpg'],
		})
		expect(data?.replyCount).toBeUndefined()
		expect(data?.quoteCount).toBeUndefined()
		expect(data).not.toHaveProperty('url')
		expect(data).not.toHaveProperty('text')
	})

	it.each([
		{ id: '999' },
		{ type: 'tombstone' },
		{ author: { ...author, protected: true } },
		{ author: { screen_name: 'other' } },
		{ author: null },
	])('rejects mismatched and unavailable posts (%j)', overrides => {
		expect(parse(overrides)).toBeNull()
	})

	it('only loads HTTPS images hosted by the Twitter image CDN', () => {
		const data = parse({
			author: { ...author, avatar_url: 'https://pbs.twimg.com.example.com/profile.jpg' },
			media: {
				photos: [
					{ url: 'http://pbs.twimg.com/media/photo.jpg' },
					{ url: 'https://other.example@pbs.twimg.com/media/photo.jpg' },
					{ url: 'blob:https://pbs.twimg.com/id' },
					{ url: 'https://pbs.twimg.com/media/ok.jpg' },
				],
				videos: [{ thumbnail_url: 'https://example.com/frame.jpg' }],
			},
		})
		expect(data?.authorAvatarUrl).toBeUndefined()
		expect(data?.mediaUrls).toEqual(['https://pbs.twimg.com/media/ok.jpg'])
		expect(data?.videoThumbnailUrls).toEqual([])
	})

	it('leaves sensitive media to the original embed', () => {
		const data = parse({ possibly_sensitive: true, media: { photos: [{ url: 'https://pbs.twimg.com/media/p.jpg' }] } })
		expect(data?.mediaUrls).toEqual([])
		expect(data?.likeCount).toBe(0)
	})
})
