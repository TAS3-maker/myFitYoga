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

Run `npm run media:sync` while the GoHighLevel account is still active: after it closes, the old media addresses may stop working. Use `npm run media:sync -- --videos` to copy the videos as well (large files).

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

1. Set `SITE_URL` to the `https://` address, `TRUST_PROXY=1` behind Nginx or a load balancer, and a strong `JWT_SECRET`.
2. Serve it over HTTPS: the dashboard login cookie is only sent over HTTPS in production. To try production mode on plain HTTP, set `COOKIE_SECURE=false`.
3. Keep `server/uploads` on permanent storage. Dashboard uploads are saved there.
4. Before pointing `www.myfityoga.com` here, plan for pages that are not in this project yet but are linked from it: `/recorded-courses`, `/quiz`, `/quiz-page`, `/live-classes-273438`, `/men-wellness-course`, `/healthy-weight-management`, `/mens-fertility`, `/privacy-policy`, and the `-p`, `-e`, `-s` privacy and refund pages.
