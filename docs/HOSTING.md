# Hosting the site

Since 9 December 2026 tradewindow.xyz is served by GitHub Pages from the
`gh-pages` branch of this repository, as plain files. The realms, practice
rooms and wallet signing run in the browser, so they need no server.

## Publish a new version

Build from the commit you want live, then commit the contents of
`apps/web/.pages/out` on `gh-pages` and push it (never force). Copy over the
existing files and keep the older ones under `_next/`, so an open tab can
still load them.

```bash
cd apps/web
npm ci
PAGES_BASE_PATH= SITE_URL=https://tradewindow.xyz CNAME=tradewindow.xyz \
  node scripts/pages.mjs path/to/trade-window-walkthrough.mp4
```

In Git Bash on Windows put `MSYS_NO_PATHCONV=1 MSYS2_ENV_CONV_EXCL="*"` in
front, so that an empty or `/…` base path is not rewritten.

The walkthrough video is only on `gh-pages` (`media/`), not in this branch.

GitHub also commits to `gh-pages` when the custom domain is set in the
repository's Pages settings, so run `git pull --rebase origin gh-pages` in the
clone before you push.

## What a static copy does not have

- Trade chat: its routes need a server and Redis. A real room shows no chat
  there. Practice rooms keep their scripted chat.
- Private requests: no backend is set, so nothing links the request page.
  Opened by its address it says "Not connected yet".
- Response headers. The content security policy and referrer policy are in
  the page itself, and the page hides itself inside a frame.
- The server's redirects from old addresses.

Rooms 1 to 100 and practice rooms 1 to 50 have their own files. A later room
opens through the 404 page, which reads the address and shows the room; the
response status is 404. Rebuild to give new rooms their own files.

## DNS (Namecheap)

| Type | Host | Value |
| --- | --- | --- |
| A | @ | 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153 |
| CNAME | www | ddintsen.github.io. |

In the repository's Settings, Pages, keep "Enforce HTTPS" ticked.

## Going back to a server

`npm run build` still makes the server build, with the chat routes and the
headers in `next.config.ts`.
