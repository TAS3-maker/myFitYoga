# Creating pages in MyFitYoga

Add a page definition in the code first. Once registered, the page has a public route and appears under **Dashboard → Pages**, where you can edit its content and SEO.

## Use an existing layout

1. Choose an existing page with the layout you need. Start with [programmes.js](server/content/programmes.js) for a wellness page with plan cards and checkout, [catalogue.js](server/content/catalogue.js) for a card listing, or [policies.js](server/content/policies.js) for a text page.
2. In `server/content/`, define a page with a unique `slug` without a leading slash, a `type` matching the layout, a dashboard `name`, an `seo` object with `title` and `description`, and a `content` object. Use the example page's content structure so the layout and CMS editor can read it.
3. Import the new page in [server/content/index.js](server/content/index.js) and add it to `defaultPages`. For example, the slug `mens-fertility` becomes `/mens-fertility`. Registration also adds the page to the sitemap and the dashboard.
4. Link to the page with a local path such as `/mens-fertility`. For cards under **Live Classes → Men**, edit `men.cards` in [live.js](server/content/live.js). Homepage cards are in [home.js](server/content/home.js). Edit navigation and footer links under **Dashboard → Settings**, or in [settings.js](server/content/settings.js) for the built-in defaults.

`/healthy-weight-management` and `/mens-fertility` are working examples. Each uses the `condition` type and renders through [Condition.jsx](client/src/site/pages/Condition.jsx).

## Create a custom layout

1. Create a component under [client/src/site/pages](client/src/site/pages) that receives a `content` prop. Use the shared header, footer, and media components where they fit. Keep editable copy, links, and image URLs in the page definition.
2. Register the new type in [entry-client.jsx](client/src/site/entry-client.jsx) for browser hydration and [entry-server.jsx](client/src/site/entry-server.jsx) for server rendering.
3. In [server/render.js](server/render.js), add the component filename to `pageModules` and its font list to `pageFonts`. An empty font list is valid.
4. Add the type to the Page model enum in [server/models.js](server/models.js). Register each page that uses the type in `defaultPages`.

## Pages with checkout

Use the existing `condition` layout and plan structure for a standard paid program. Give each plan a stable `planId` that is unique within the page, and enter the price in rupees. The server looks up the selected plan and converts its price to paise for Razorpay. Use `selfPaced: true` on a plan where the template supports it if buyers should skip class-time selection. The two men's program definitions show this setup.

## Check the page

1. Run `npm run dev` and open the new URL. Check it on desktop and mobile, and click through from each card or menu link.
2. Open **Dashboard → Pages**, edit the new page, save, and refresh the public page to confirm the edit. The page can render from its built-in defaults before the first save. CMS saves require MongoDB.
3. Run `npm run build` to verify the production client and server builds. If the page has checkout, test the purchase flow with the existing Razorpay Test Mode setup described in [README.md](README.md).

Saved CMS records take precedence over the built-in content. If you change a built-in field on an existing page, apply the same change in the CMS if that page has already been saved. If you add a required field to an existing page's content structure, migrate saved records to include it. Running `npm run seed -- --reset` resets saved content and settings to their defaults.
