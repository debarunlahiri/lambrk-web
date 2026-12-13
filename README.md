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

## Deploy on Vercel

The public production defaults are in `.env.production`:

```env
NEXT_PUBLIC_API_URL=https://api.lambrk.com
NEXT_PUBLIC_ADMIN_API_URL=https://api.lambrk.com
NEXT_PUBLIC_WS_URL=
```

Set the same variables in the Vercel project's **Settings > Environment Variables**
to override these defaults. Use the API origin without a trailing slash or `/api`
suffix. Redeploy after changing them: Next.js includes `NEXT_PUBLIC_*` values in
the browser bundle during the build. These variables are public; do not put
database passwords, JWT secrets, or Firebase service account credentials in them.

`.env.local` remains ignored and keeps the existing local development URLs. It
also overrides `.env.production` when building on your computer, so set the
desired values there or in the shell before making a local production build.

The web app's public API services currently expect the Spring Boot API contracts.
The Node.js API deployed at `api.lambrk.com` uses different routes and response
formats; changing the URL alone does not make those services compatible. For
example, registration uses `/api/auth/register` here and `/api/auth/signup` in
the Node.js API. The admin client uses the Node.js `/api/admin` routes.

Leave `NEXT_PUBLIC_WS_URL` empty for the current Node.js deployment, which does
not provide the STOMP endpoint used by this web app. A blank value disables the
WebSocket connection. Set a `wss://` URL only when a compatible endpoint exists.

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
