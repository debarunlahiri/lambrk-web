# Lambrk web flows and Android parity

This change uses the Android sources under
`app/src/main/java/com/lambrk/android` as the reference, together with the Node
backend's actual routes and response shapes. The Android and backend checkouts
are unchanged by this web implementation.

## Google sign-in

The web flow follows `GoogleSignIn.kt` and `AuthRepositoryImpl.signInWithGoogle`:

1. The official Google Identity Services button returns a Google ID token.
2. The browser exchanges that credential with Firebase Authentication using
   `accounts:signInWithIdp`, with `providerId=google.com` and `returnSecureToken`.
3. The browser sends the resulting **Firebase ID token** to `POST /api/auth/google`.
4. Lambrk's backend verifies the Firebase token and returns the app's own access
   token, refresh token, and user. The Google credential and Firebase token are
   not saved as Lambrk session credentials.
5. Google users enter the app directly. They do not see the generated-password
   setup screen, matching Android.

This uses the Google script and Firebase's REST endpoint without installing a
new package. The Google-rendered button supplies the official branding.

References: [Google JavaScript API](https://developers.google.com/identity/gsi/web/reference/js-reference),
[Firebase Auth REST API](https://firebase.google.com/docs/reference/rest/auth/).

### Cloud configuration required

The committed public configuration matches the Android Firebase project,
`lambrk-b5a90`. Confirm the following in the existing project; these console
settings were not accessed or modified during source-only work:

- Enable the Google provider in Firebase Authentication.
- In the OAuth **Web client** ending in `0p.apps.googleusercontent.com`, add
  `https://lambrk.com` and `https://www.lambrk.com` to **Authorized JavaScript
  origins**. Add `http://localhost:3000` only if local Google sign-in is needed.
- Add `lambrk.com` and `www.lambrk.com` to Firebase Authentication's **Authorized
  domains**. Add `localhost` if needed for local development.
- If the Android API key is restricted to Android applications, supply a web API
  key from this same Firebase project through `NEXT_PUBLIC_FIREBASE_API_KEY`.
  It must permit Firebase Authentication's Identity Toolkit requests.
- Set `NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID` and `NEXT_PUBLIC_FIREBASE_API_KEY` in
  Vercel if overriding `.env.production`, then redeploy.

The browser never receives the Firebase service account JSON, private key,
backend JWT secret, or database credentials.

## Feature coverage

| Android flow                          | Web implementation                                                                                             |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Name and bio, then checked username   | Two-step registration with a debounced availability check and server suggestions                               |
| Generated password and recovery token | Setup screen, recovery QR, download, save confirmation, optional chosen password                               |
| Username/password and Google sign-in  | Shared session handling and refresh using the Node API                                                         |
| Recovery and password changes         | Recovery-token form, replacement token after recovery, password settings                                       |
| Save login and switch accounts        | Explicit save prompt, saved-account picker, expired-login handling, forget action                              |
| Home, hot/new/top feeds               | Node response adapters, cursor paging, duplicate suppression, automatic loading                                |
| Posts and regular videos              | Multipart uploads, alt text, optional community, up to ten files, generated video covers                       |
| LoopMix                               | Separate feed and creation mode, watch-time reporting, not-interested action, voting, saving, sharing, reports |
| Failed uploads and drafts             | Per-account IndexedDB drafts, retained files, reopen/edit/retry, delete confirmation                           |
| Story creation                        | File picker, mobile capture controls where supported, caption, photo filters                                   |
| Story filters                         | Original, Mono, Sepia, Warm, Cool, Vivid; uses the Android RGB matrices for photo preview/export               |
| Story viewing                         | Stories tray, unseen indication, previous/next, automatic advance, view reporting                              |
| Own stories                           | Viewer list and delete confirmation                                                                            |
| Profiles                              | Edit text, avatar and cover uploads, location suggestions, posts and LoopMix tabs                              |
| Follows                               | Follow/unfollow, server counts, followers/following pages with cursor loading                                  |
| Communities                           | Search/browse, create, join/leave, paged feed, create within a community                                       |
| Search                                | People, posts, LoopMix, comments and communities; recent searches per account                                  |
| Comments                              | Node endpoints, threaded replies across pages, image comments, votes, error feedback                           |
| Saved posts                           | Node saved-post toggle and cursor pagination                                                                   |
| Notifications                         | Unread count, all/unread lists, mark read, mark all read, delete and clear                                     |
| Chat                                  | Direct conversations, groups, people search, inbox polling, unread counts                                      |
| Chat attachments                      | Authenticated images, GIFs, video, audio and document downloads without tokens in URLs                         |
| Chat actions                          | Reply, edit text, delete for me/everyone, reactions and forwarding to up to ten chats                          |
| Chat details                          | Members, shared media, mute/unmute, clear history and leave group                                              |
| Location messages                     | Current location and live sharing for 15 minutes, 1 hour or 8 hours while the chat stays open                  |
| Appearance                            | System, light and dark preferences saved on the browser                                                        |
| Media library                         | Browse the current account's published media and open the owning post                                          |

## Session and data flow

- Every Node envelope is converted at the service boundary, including relative
  media URLs, post fields, community membership, and notification destinations.
- Cursor pages remember the server's next cursor and reset on a fresh first page.
  UI page metadata describes discovered pages, not a fabricated database total.
- Switching accounts clears cursors and remounts account-bound screens, chat,
  badges and pending UI state. In-flight responses cannot replace a newer session.
- Refresh is coordinated within the current tab. Saved logins keep rotated tokens
  when the corresponding account is saved; failed switches leave the active login
  intact. A 401 retry does not replay a previous account's action under another user.
- Recovery details and generated passwords stay in memory until setup completes;
  they are not added to localStorage. Downloaded account details are deliberately
  saved only when the user requests the download.
- Saved logins contain tokens on this browser only after explicit consent. Signing
  out keeps a saved login; forgetting it removes the saved copy. Unsaved refresh
  tokens are revoked when signing out or moving to another account.
- Posts are saved as local drafts before upload. Upload progress, cancellation and
  errors are shown; a failed upload does not discard its local files. Since the
  server has no idempotency key, the UI asks users to check their profile after an
  interrupted or incomplete upload response before retrying.
- Chat files use bearer-authenticated requests and temporary blob URLs. URLs are
  released when the preview leaves the page. No access token is put in a link.
- Polling runs while the page is visible. Chat merges newer server revisions with
  older loaded messages, preserves scroll position when loading history, and sends
  typing/read updates through the API.

## Browser and backend limits

- Story videos are limited to 30 seconds with the same recording tolerance as
  Android; uploads are under 60 MB and the backend enforces ten active stories.
  Photo filters are exported into the upload. Video color-filter export is not
  implemented; original video stories are supported.
- Camera capture depends on the browser/device. The file picker remains available.
- Live location needs browser permission and an open chat. It stops when leaving
  the chat or closing the page; it is not an Android background location service.
- Browser background push is not included. In-app notifications and chat badges
  use polling; Android FCM delivery is a separate platform integration.
- Friends, privacy-setting writes, account deletion, categories and standalone file
  storage are not exposed as working web actions because the current Node backend
  does not implement them. The Android repositories also return unsupported/empty
  results for these operations. The web media library uses actual published posts.
- Story expiration, membership rules, upload limits, and authorization remain
  enforced by the backend. Browser checks improve feedback rather than replacing
  those checks.

## Validation boundary

Only source checks are used: TypeScript without emit, lint on changed files,
formatting checks, whitespace checks, and inspection against Android DTOs and
backend route handlers. No project build, dev server, dependency installation,
app launch, browser automation, emulator, simulator or device control is used.

Google popup behavior, cloud-console configuration, uploads, camera capture,
geolocation and visual rendering still need runtime verification when authorized.
