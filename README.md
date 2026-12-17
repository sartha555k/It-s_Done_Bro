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

Open the [editor preview](http://127.0.0.1:4173/studio/?demo=owner) to create a draft, publish a local preview, or generate a one-time writer invitation. Open the invitation URL in another tab of the same browser to test the contributor experience. The editor preview switch and invitations simulate the workflow. Production publishing and invitations need server-side authentication and authorization.

## Build for deployment

```sh
SITE_URL=https://your-domain.example npm run build
npm start
```

Run the build with a Next.js server so the reader account endpoints are available. Set `SITE_URL` to the public HTTPS origin so social crawlers get absolute article and image URLs. The site includes article-specific Open Graph and X metadata and matching downloadable 1200 × 630 JPEG cards. Link previews can be checked on the sharing platforms once the site has a public URL.

To add a public story, update `stories.mjs` and place its cover and share card in `public/images/`. Rebuild to publish the article HTML.
