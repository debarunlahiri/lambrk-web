This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Admin

The admin is at `/admin`, with its own sign-in. Set `NEXT_PUBLIC_ADMIN_API_URL` to the API. Accounts and allowed web addresses are managed by the backend: see `docs/ADMIN.md` in `lambrk-backend`. Code is in `src/app/admin`, `src/components/admin` and `src/lib/admin`.

## API and Android parity

The web app now uses the Lambrk Node API, matching the Android app's route and
response contracts. See [web flows and setup](docs/WEB_APP_FLOWS.md) for Google
sign-in configuration, feature coverage, browser limits, and static validation.

## Tests and CI

`npm run lint`, `npm test` (Node 22.6 or newer) and `npm run typecheck`. GitHub Actions runs them and a build on
every pull request and push to `main`.

## Opening links in the app

`public/.well-known/assetlinks.json` lists the signing keys of `com.lambrk.android`. Android doesn't follow
redirects when it checks that file, so `lambrk.com` must serve it directly rather than redirect to `www`. If the
app is distributed through Google Play, add Play's app signing fingerprint too. On Android browsers, post and
profile pages also show an "Open app" bar.

## Deploy on Vercel

Public production defaults are in `.env.production`. Vercel environment variables
can override them:

```env
NEXT_PUBLIC_API_URL=https://api.lambrk.com
NEXT_PUBLIC_ADMIN_API_URL=https://api.lambrk.com
NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID=593099810882-r8q074iqbogivo74n1gf4ug81pvrg80p.apps.googleusercontent.com
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyBOqRIW1kcwoGjEGS6cNG2lelOPbs6q1aY
```

These are public browser settings. Keep database passwords, JWT secrets, and
Firebase service account credentials on the backend. Redeploy Vercel after
changing `NEXT_PUBLIC_*` values; Next.js embeds them during the build.

Use API origins without a trailing slash or `/api` suffix. Activity badges and
chat use REST polling, matching the Node-backed Android app. No WebSocket URL is
needed.

For local development, copy `.env.example` to `.env.local`; the Node API defaults
to `http://localhost:4400`. The local backend must allow your frontend origin
(for example, `CORS_ORIGIN=http://localhost:3000`). `.env.local` overrides
`.env.production` on your computer and remains ignored by Git.

The production site redirects to `https://www.lambrk.com`. The production backend
must allow both origins:

```env
CORS_ORIGIN=https://lambrk.com,https://www.lambrk.com
```

Google sign-in also needs both website origins in the Google OAuth web client's
**Authorized JavaScript origins**, and `lambrk.com` / `www.lambrk.com` in Firebase
Authentication's **Authorized domains**. See the linked setup guide before
publishing Google sign-in.
