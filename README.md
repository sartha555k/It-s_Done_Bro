# It's Done bro

An independent journal with reader accounts, a reading dashboard, public stories, bookmarks, and share cards for each published article. The site uses the Next.js App Router, React, and Tailwind CSS. The four included stories and their covers are sample content.

## Run locally

Use Node.js 20.9 or newer. Install the locked dependencies before starting Next.js.

```sh
npm ci
npm run dev
```

Open [reader sign-in](http://127.0.0.1:4173/#sign-in). Create an account with a username and password, sign in to an existing account, or choose **Try the demo**. Direct article links open publicly. Reader accounts give access to the reading room. Bookmarks, opinion votes, comments, and check-ins are still saved in the browser.

Before the database is connected, the Next.js server saves password hashes and session records in the gitignored `.journal-data/` directory. Set `JOURNAL_DATA_DIR` to an absolute path to use a different writable directory. This storage is intended for local development with a single server instance. Sessions expire after seven days and are revoked on sign-out.

## Invite the first admin

Create a normal reader account, then run this from the server workspace with that account's username and the same `JOURNAL_DATA_DIR` as the app.

```sh
npm run invite-admin -- ReaderUsername
```

Sign in with the invited reader account and paste the code into [Writer access](http://127.0.0.1:4173/studio/). Each code works once and expires after 48 hours. After accepting it, the admin can save a private draft, publish a public story, and invite other existing readers as admins. Public reader registration grants reader access.

Drafts, published stories, and admin grants are saved in the same server data directory. Published stories appear on the feed and have public article URLs. Stories use an existing cover based on their topic.

## Build for deployment

```sh
SITE_URL=https://your-domain.example npm run build
npm start
```

Run the build with a Next.js server so the reader account endpoints are available. Set `SITE_URL` to the public HTTPS origin so social crawlers get absolute article and image URLs. The site includes article-specific Open Graph and X metadata and matching downloadable 1200 × 630 JPEG cards. Link previews can be checked on the sharing platforms once the site has a public URL.

Bundled sample stories are defined in `stories.mjs` with covers and share cards in `public/images/`.
