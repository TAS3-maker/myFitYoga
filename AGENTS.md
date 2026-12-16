# MYFIT YOGA

## Structure and stack

This npm workspaces monorepo has two JavaScript packages. `client/` uses React 19, Vite 8 and Tailwind CSS 4. `server/` uses Node.js and Express 5. Each workspace declares its dependencies and uses Oxlint.

## Landing page

`client/src/App.jsx` checks the pathname and explicitly renders the sections for `/premature-ejaculation`. A trailing slash is accepted. Other paths render the `App` placeholder.

1. Announcement bar, header, hero
2. Watch How the Program Works
3. Choose Your Plan, then Start without risk
4. Class Timings
5. Yoga Benefits for Men's Sexual Wellness
6. Real Experiences. Real Progress.
7. Instagram Videos
8. What Our Members Say

`App.jsx` also renders a fixed trial ticker at the bottom of the viewport.

## Content and component conventions

- Keep section copy, offers, reviews, external links and remote media URLs in `client/src/data/landing.js`. Video sources, posters and benefit icons use the original hosted assets. The header logo and responsive hero images are imported from `client/src/assets/`.
- Preserve stable offer IDs. Store original and discounted prices as integer paise in `originalPaise` and `pricePaise`. The hero CTA and ticker derive the trial price from the same offer as the trial card.
- Section components in `client/src/components/` receive data through props. Keep section-specific cards alongside their section. Reuse `Pricing` for both offer groups and `ActionButton` for shared CTAs. Contact, booking and enrollment actions currently call a placeholder handler.
- Use responsive Tailwind utilities and the theme tokens in `client/src/index.css`. Keep files focused, prefer existing dependencies and platform APIs, and add abstractions only for a concrete use case.

## Server and commands

`server/index.js` exposes only `GET /api/health`, returning `{"status":"ok"}`. It listens on `PORT` or 3000. The frontend reads local data. CMS, authentication, MongoDB/Mongoose persistence and Razorpay checkout are pending.

Run from the repository root:

- `npm run dev` starts Vite and the Express watcher together.
- `npm run build` runs the Vite production build in `client/`.
- `npm run lint` runs Oxlint in both workspaces.

## Remaining sections and verification

The remaining GHL reference sections after member reviews are Frequently Asked Questions, the “Ready to Reclaim Your Confidence?” closing offer, and the contact and policy footer.

Browser verification is incomplete for remote video playback, full-page visual fidelity across breakpoints, and the mobile review carousel and “Read more” dialog. The server startup was observed, but a successful HTTP response from the health endpoint is still unverified.
