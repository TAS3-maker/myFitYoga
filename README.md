# MyFitYoga

MongoDB, Express, React and Node. Five fast landing pages and a dashboard to run them.

| Page | Address |
| --- | --- |
| Home | `/` and `/landing-page-page-578951` |
| Live Classes | `/live-classes` |
| Premature Ejaculation | `/premature-ejaculation` |
| Erectile Dysfunction | `/erectile-dysfunction` |
| Stamina Yoga | `/stamina-yoga` |
| Dashboard | `/admin` |

## First run

Needs Node 20.19 or newer and MongoDB (local or Atlas).

```bash
npm install
cp .env.example .env      # then fill in JWT_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD
npm run seed              # adds the pages and your dashboard login
npm run media:sync        # copies all images from the old CDN and compresses them
npm run build
npm start                 # http://localhost:3000
```

Run `npm run media:sync` while the GoHighLevel account is still active, since the original media URLs may stop working when the account closes. Use `npm run media:sync -- --videos` to copy videos too. Install FFmpeg and add it to your PATH to save HLS streams as MP4 files. The sync saves files in `client/public/media` and updates the manifest used to serve local URLs. Restart the server after syncing, and run `npm run build` for a production deployment.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with live reload, on one port |
| `npm run build` | Builds the site, the dashboard and the server renderer |
| `npm start` | Production server |
| `npm run seed` | Adds missing pages, settings and the first login. Never overwrites |
| `npm run seed -- --reset` | Puts all page content back to the original |
| `npm test` | API tests. Needs MongoDB and a finished build |
| `npm run lint` | Oxlint |

## Going live

### Vercel Services

Import the repository as a Services project with root directory `./`. The root
`vercel.json` builds `client` (Vite assets) and `server` (Express and React SSR)
separately. Both share the same domain, with `/assets/`, `/media/` and the
favicon routed to the client service. All page, dashboard, upload and API
requests go to the server. Browser API calls use relative URLs, so no internal
service binding is necessary.

Use Node.js 22.x or newer and configure `MONGODB_URI` (an accessible MongoDB
deployment), `JWT_SECRET`, `SITE_URL` and `TRUST_PROXY=1` in the project. Set the
Razorpay variables for checkout. Initialize the target database with `npm run seed`
using the same MongoDB URI and the intended admin credentials.

The server service builds its own copy of the client renderer and metadata to
support isolated service builds. Vercel dashboard uploads are stored as WebP in
MongoDB and accept images up to 4 MB. Existing locally stored `/uploads/` files
need to be migrated to the `uploads` collection before using them on Vercel
(`_id` is the filename and `content` is BSON binary).

To build the services locally, run `npm ci`, `npm run build`, and
`npm run build:vercel -w server`. Vercel CLI's `vercel dev --local` can run the
configured services together.

### Standalone Node hosting

1. Set `SITE_URL` to the `https://` address, `TRUST_PROXY=1` behind Nginx or a load balancer, and a strong `JWT_SECRET`.
2. Serve it over HTTPS: the dashboard login cookie is only sent over HTTPS in production. To try production mode on plain HTTP, set `COOKIE_SECURE=false`.
3. Keep `server/uploads` on permanent storage. Dashboard uploads are saved there.
4. Before pointing `www.myfityoga.com` here, plan for pages that are not in this project yet but are linked from it: `/privacy-policy`, and the `-p`, `-e`, `-s` privacy and refund pages.


## Program checkout

The three condition pages share a customer form and use saved MongoDB page records for checkout. A plan's numeric INR price and page-specific batch options are editable in the dashboard. Changing the display name or moving the card preserves its plan ID. Copying a card generates a fresh ID.

### Migrating existing pages

Deploy the new application before persisting the conversion. During a rolling deployment, older instances still need the legacy links. The updated storefront and editor convert existing records on read. An admin save persists the converted page. To migrate all three explicitly, preview with `node server/scripts/migrate-checkout.js`, review the list, then run `node server/scripts/migrate-checkout.js --apply` after cutover. The script updates only pricing for matching records and refuses to overwrite concurrent edits. Preserve the ED one-month price of ₹1,199. Avoid a seed reset.

### Payment routes and storage

| POST route | Responsibility |
|---|---|
| `/api/checkout/orders` | Validate the page, plan, customer and batch. Resolve the amount in paise from MongoDB, save the buyer and purchase intent, then create or recover the Razorpay order. The local order ID is the gateway receipt. |
| `/api/checkout/verify` | Verify the Checkout HMAC with the stored gateway order ID, fetch the payment, and compare its ID, order, amount, currency and capture status. |
| `/api/checkout/dismiss` | Record a provisional cancellation using the opaque purchase intent. A later confirmed capture takes precedence. |
| `/api/checkout/webhook` | Authenticate the raw JSON body, reconcile the payment, and acknowledge completed processing. |

`Buyer` holds normalized contact details. `CheckoutOrder` references the buyer and snapshots the program, chosen time, amount in paise and currency. `PaymentAttempt` records gateway payment IDs, methods and states per order. `WebhookDelivery` keeps fingerprints of completed deliveries for 30 days. Unique indexes and conditional updates preserve a captured payment across retries. The checkout request requires a saved CMS page and a working database. Order notes contain `customer_name`, `customer_email`, `customer_phone`, `customer_state`, `class_time`, `page`, `plan` and `source` (website).

### Test Mode setup and acceptance

1. Configure `RAZORPAY_KEY_ID` with the Test Mode key ID, `RAZORPAY_KEY_SECRET` with its matching secret, and `RAZORPAY_WEBHOOK_SECRET` with a separate webhook signing secret in the server environment. Restart the server. Use a staging database with the three saved CMS pages.
2. In the Razorpay Test Mode Dashboard, register the staging HTTPS origin followed by `/api/checkout/webhook`. Use that same webhook secret. Select `payment.authorized`, `payment.captured`, `payment.failed` and `order.paid`. The production endpoint for the canonical site is `https://www.myfityoga.com/api/checkout/webhook`. Check the account capture settings. Authorized payments remain pending.
3. Select a plan on each page using a test buyer. Compare the form price and batches with the saved page. Submit the form and verify the gateway order's amount, receipt and notes in Test Mode.
4. Exercise a successful payment, a failed attempt, dismissal and retry. Verify the local order has the expected buyer, amount and class time. A captured payment must produce one paid order and one captured attempt for its payment ID.
5. Close the browser before returning from a payment and confirm the signed webhook updates the database. Replay a delivery and confirm the same records persist. Check Dashboard delivery results for HTTP 204. Change a staging CMS price and repeat checkout to verify the new amount.
6. Automated integration tests use a simulated gateway and a dedicated disposable MongoDB. Run `npm run build`, set `TEST_MONGODB_URI` to a disposable test database, then run `npm test`. The test suite drops that database. Never point it at the CMS database.

[Razorpay Orders API](https://razorpay.com/docs/api/orders/create/) · [Standard Checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/) · [Webhook validation and testing](https://razorpay.com/docs/webhooks/validate-test/)
# Browser push notifications

1. Run `npx --no-install web-push generate-vapid-keys` and set `PUSH_PUBLIC_KEY` and `PUSH_PRIVATE_KEY` in the server environment. Set `PUSH_SUBJECT` to a contact URI such as `mailto:team@example.com`. Keep the key pair stable across deployments because subscriptions are tied to the public key.
2. Use HTTPS in production. Localhost works for development. Eligible visitors see a slide-in invitation. **Allow notifications** opens the browser permission dialog, and **Not now** hides the invitation for the current tab session. The footer bell toggles notifications. If a visitor later grants permission in their browser settings, MyFitYoga tries to subscribe them when they return. On iOS or iPadOS 16.4 or later, add MyFitYoga to the Home Screen and open it from that icon before subscribing.
3. Open **Notifications** in the dashboard to send immediately, schedule a one-time broadcast, or repeat it daily. A daily schedule keeps the selected local time in the browser's time zone at creation. Use **Edit** to change a pending notification or **Stop repeating** to end future sends. The history reports messages accepted by push providers, expired subscriptions and send failures.
4. **Send now** starts the first delivery batch immediately, including for an existing queued notification. Use **Continue sending** to process another batch manually. A long-running Node server polls MongoDB every five seconds for scheduled sends and remaining batches. For serverless hosting, configure a recurring scheduler to call `GET /api/cron/push` with `Authorization: Bearer <CRON_SECRET>`. Each invocation processes up to 25 subscriptions.
