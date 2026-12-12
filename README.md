# It's Done bro

An independent journal with a demo login, a reading dashboard, public stories, bookmarks, and share cards for each published article. The frontend is built with the Next.js App Router, React, and Tailwind CSS. The four included stories and their covers are sample content.

## Run locally

Use Node.js 20.9 or newer. Install the locked dependencies before starting Next.js.

```sh
npm ci
npm run dev
```

Open [the journal](http://127.0.0.1:4173/). Enter a username or choose **Try the demo** to open the reading dashboard. Find your profile in the sidebars and use a story’s bookmark button to save it. The frontend stores your demo session, username, bookmarks, opinion votes, and comments in your browser. Opinion percentages on sample stories are demo totals adjusted by your vote. Direct article links open publicly.

Open the [editor preview](http://127.0.0.1:4173/studio/?demo=owner) to create a draft, publish a local preview, or generate a one-time writer invitation. Open the invitation URL in another tab of the same browser to test the contributor experience. The editor preview switch and invitations simulate the workflow. Production publishing and invitations need server-side authentication and authorization.

## Build for deployment

```sh
SITE_URL=https://your-domain.example npm run build
```

Serve the Next.js static export from `out/` from the root of a static host with directory index support. Set `SITE_URL` to the public HTTPS origin so social crawlers get absolute article and image URLs. The build includes article-specific Open Graph and X metadata and matching downloadable 1200 × 630 JPEG cards. Link previews can be checked on the sharing platforms once the site has a public URL.

To add a public story, update `stories.mjs` and place its cover and share card in `public/images/`. Rebuild to publish the article HTML.
