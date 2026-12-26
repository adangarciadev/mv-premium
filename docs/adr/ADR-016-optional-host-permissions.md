# ADR-016: Optional Host Permissions

| Status      | Date     |
| ----------- | -------- |
| ✅ Accepted | Dec 2026 |

## Context

Every third-party host used to be a required permission. Each new integration therefore disabled the extension in Chrome, or held the update in Firefox, until every user accepted a "read and change your data" warning, including users who never touched the feature.

## Decision

- `constants/manifest-permissions.ts` holds what everyone must accept: Mediavida and nothing else.
- `constants/optional-services.ts` holds hosts used by individual features. Adding one there does not warn existing users.
- Hosts that answer with permissive CORS (Gemini, ImgBB, GIPHY, TMDB's API, AniList's API, FxTwitter) declare no permission. They still need an entry in the CSP `connect-src`.
- Content scripts cannot call `permissions.request`, so they ask the background. Chromium accepts the forum click and shows its own dialog right away. Firefox refuses, and services the user withdrew need a confirmation because Chromium would restore them silently: both open `entrypoints/permissions` in a small window (a tab on Android). Granted services are mirrored in storage, which content scripts watch (`lib/service-access.ts`).
- `declarativeNetRequestWithHostAccess` replaces `declarativeNetRequest`, which warned about blocking content on any page.

## Adding a service

1. Try it without a permission first: if the API sends `Access-Control-Allow-Origin` for extension origins, only the CSP entry is needed.
2. Otherwise add it to `OPTIONAL_SERVICES` and to the CSP.
3. Wrap cards in `<ServiceAccessGate>`, or `await ensureServiceAccess(id)` before an action the user started.

## Consequences

- Users see a browser dialog the first time they use each optional service.
- Origin strings must stay stable. Browsers compare them literally when a required host becomes optional.
- `constants/manifest-permissions.test.ts` fails when required permissions change, so that a new warning is always a deliberate choice.
- Showing a remote `<img>` never needs a permission; only reading its bytes does. TMDB images allow that too, provided the request bypasses copies cached by an `<img>` (`cache: 'no-store'`).
