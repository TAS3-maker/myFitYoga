# MyFitYoga

npm workspaces monorepo: `client/` (React 19, Vite 8, Tailwind CSS 4) and `server/` (Node, Express 5, Mongoose 9). Setup and commands are in `README.md`.

## How a page is served

`server/render.js` renders React to a full HTML document with inline CSS and the page data, then compresses and caches it for a minute. Saving in the dashboard clears the cache. The browser hydrates it from `client/src/site/entry-client.jsx`, loading only the chunk for that page type.

Content comes from MongoDB and falls back to `server/content/` when a page is not saved or MongoDB is away.

- `client/src/site/pages/`: `Home`, `Live`, and `Condition`, which is shared by the three condition pages.
- `client/src/admin/`: the dashboard. `Editor.jsx` builds its form from the shape of the content, so new content fields appear without extra work.
- `server/content/`: original content. Also the template that saved edits are checked against (`server/validate.js`). After adding a field here, existing saved pages need the field too: run `npm run seed -- --reset` or migrate them.
- `server/media.js`: swaps original CDN addresses for local files in `client/public/media/manifest.json`. Anything not copied yet goes through the CDN's WebP resizer.

## Conventions

- Keep copy, prices, links and media addresses in content, not in components.
- Prices are whole rupees. The price on a plan card is display only: the amount charged is set in the Razorpay payment button behind `paymentUrl`.
- Below-the-fold images use `Photo` or `Backdrop` and videos use `LazyVideo`, so nothing loads early.
- Import icons one file at a time, as in `Icon.jsx`.
- Keep text sizes, colours and spacing matched to the live site. The mobile breakpoint is 768px (`md`).
