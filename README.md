# It's Done bro

An independent journal with public stories, topic filters, search, and share cards for each published article. The four included stories and their covers are sample content.

## Run locally

Use Node.js 20 or newer. No package installation is required.

```sh
npm run dev
```

Open [the journal](http://localhost:4173/). Create a reader profile from the header, or when reacting or commenting for the first time. The frontend saves your username, reactions, and comments in your browser.

Open the [editor preview](http://localhost:4173/studio/?demo=owner) to create a draft, publish a local preview, or generate a one-time writer invitation. Open the invitation URL in another tab of the same browser to test the contributor experience. The editor preview switch and invitations simulate the workflow. Production publishing and invitations need server-side authentication and authorization.

## Build for deployment

```sh
SITE_URL=https://your-domain.example npm run build
```

Serve `dist/` from the root of a static host with directory index support. Set `SITE_URL` to the public HTTPS origin so social crawlers get absolute article and image URLs. The build includes article-specific Open Graph and X metadata and matching downloadable 1200 × 630 JPEG cards. Link previews can be checked on the sharing platforms once the site has a public URL.

To add a public story, update `stories.mjs` and place its cover and share card in `public/images/`. Rebuild to publish the article HTML.
