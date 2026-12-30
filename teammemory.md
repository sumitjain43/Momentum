# Team Memory — Momentum

> Living project notes for future development sessions. Update this file after meaningful architecture, feature, configuration, or workflow changes.

## Project snapshot

- Product: **Momentum**, an AI-powered productivity SaaS.
- Stack: Next.js 16 App Router, React 19, JavaScript, Tailwind CSS, Mongoose/MongoDB, NextAuth beta, Gemini AI.
- Package manager: npm (`package-lock.json` is present).
- Current review date: 2026-12-20.

## Main capabilities

- Authentication: credentials login/register/reset password and optional Google OAuth.
- Productivity: tasks, subtasks, habits/habit logs, goals/milestones, calendar, dashboard, analytics, search, activity logs.
- AI: chat, coach, planner/scheduler, suggestions, reminders, reflections, briefings, timeline, voice parsing, scores/reports/reviews, privacy export/clear, and second-brain memories.
- Monetization: plans, trial, Razorpay checkout/subscriptions/webhooks, payment history, invoices, cancellation; Stripe service exists for future support.
- Communication: email, SMS, WhatsApp, push, and browser notifications with notification history.
- Admin: users, subscriptions, coupons, feedback, dashboard, and feature flags.
- Supporting features: referrals, badges/achievements, profile image upload, settings, feedback, data export.

## Architecture

```text
Browser -> app page/API route -> lib middleware/helpers -> services -> Mongoose models -> MongoDB
```

- `app/`: App Router pages and API route handlers.
- `features/`: feature-level page implementations and forms.
- `components/`: reusable UI, layout, providers, landing, and subscription components.
- `services/`: domain logic and integrations (AI, payments, notifications, storage, admin, productivity).
- `models/`: MongoDB/Mongoose schemas.
- `lib/`: DB connection, API helpers/responses, validation, errors, logging, and guards.
- `auth.js`: NextAuth configuration; dashboard routes are protected through the auth callback/proxy flow.
- `prompt/`: product/AI prompt materials.
- `docs/`: setup, deployment, database, AI, payments, notifications, API, architecture, and roadmap documentation.

## Important conventions

- Keep business logic in `services/`; keep route handlers thin.
- Reuse schemas from `lib/validation/api-schemas.js` and shared response/error helpers.
- Use the `@/` import alias configured by `jsconfig.json`.
- Database access goes through `lib/db.js`; it uses a cached Mongoose connection and requires `MONGODB_URI`.
- Never commit `.env.local` or secrets. `.env*.local` and `.env` are ignored.
- Before high-volume launch, add/verify user/date/status indexes and move scheduled work to a queue/cron worker as documented.

## Local workflow

```bash
npm install
cp .env.example .env.local
npm run dev
```

Production checks:

```bash
npm run lint
npm run build
```

Required integrations are documented in `docs/ENVIRONMENT_VARIABLES.md`, `docs/AI_SETUP.md`, `docs/PAYMENT_SETUP.md`, and `docs/NOTIFICATION_SETUP.md`.

## Current repository state

- The working tree already contains user modifications in dashboard pages, profile upload route, prompt files, and `tmp-test-upload.mjs`.
- These existing changes were preserved and not modified during this review.
- `teammemory.md` is newly added as the shared project memory file.
- No automated checks were run during this review; run `npm run lint` and `npm run build` before merging or deploying.
- 2026-12-20: Added `/task`, `/goal`, `/habit`, `/calendar`, `/analytics`, and `/badges` to both the auth protected-prefix list and proxy matcher. This keeps all dashboard feature routes consistently guarded.
- 2026-12-20: Verification passed: `npm run lint` and `npm run build`.
- 2026-12-20: Fixed dashboard streak calculation: it now uses persisted per-habit current/longest streaks instead of incorrectly counting all completed habit logs.
- 2026-12-20: Added unauthenticated `GET /api/health` for deployment/load-balancer checks. It returns service status, version, and UTC timestamp without touching the database.
- 2026-12-20: AppShell now has a working `Ctrl/Cmd+K` quick navigation palette, keyboard Escape close behavior, filtered page search, and a functional mobile slide-out navigation drawer. Previously the search field and mobile menu button were visual-only.
- 2026-12-20: Verification passed again: `npm run lint` and `npm run build`.
- 2026-12-20: Refreshed visual system: cooler premium SaaS palette, improved light/dark contrast, larger modern radii, subtle fixed background gradients, visible focus states, and consistent legacy orange accent mapping to brand primary. App shell now uses a softer translucent header and background.
- 2026-12-20: Verification passed after UI refresh: `npm run lint` and `npm run build`.
- 2026-12-20: Added the first product differentiator, `MomentumCompass`: a dashboard route that turns the user's existing task, habit, goal, and streak data into three concrete daily steps (move first, keep rhythm, stay connected). It is intentionally data-backed and links directly to the relevant workflow.
- 2026-12-20: Upgraded the marketing landing page with the Momentum Compass product story, sharper SaaS positioning, honest AI messaging, stronger CTA flow, and removed the non-functional newsletter form.
- 2026-12-20: Added landing-page scroll reveal animations via IntersectionObserver, reduced-motion support, 3D-style hover depth for feature cards, and retained the existing interactive Three.js AI orbit scene. Verification passed: `npm run lint` and `npm run build`.
- 2026-12-20: Reworked the landing hero after visual review: removed the distracting orbit scene from the primary conversion area, tightened typography/spacing, and replaced it with a polished product-dashboard preview showing the actual Momentum Compass value proposition. Three.js remains available as a supporting visual component rather than dominating the first impression.
- 2026-12-20: Added a cohesive landing motion system: scroll progress bar, cursor-following ambient glow, animated grid/glow background, reduced-motion support, and an infinite product-value marquee. Verification passed: `npm run lint` and `npm run build`.
- 2026-12-20: Added staggered scroll-reveal behavior to feature and benefit cards, plus 3D depth hover treatment. Cards now enter sequentially as the user scrolls instead of appearing as a flat grid. Lint passed; the preceding full build also passed.
- 2026-12-20: Converted the landing feature showcase into a sticky card stack: one large card stays anchored while scrolling and the next card replaces it, avoiding the old flat 4-column catalog feel. Verification passed: `npm run lint` and `npm run build`.

## Next-session checklist

1. Read this file before making changes.
2. Inspect `git status` and preserve unrelated user work.
3. Confirm relevant environment variables before testing integrations.
4. Run focused checks, then `npm run lint`/`npm run build` for broad validation.
5. Append important decisions, new conventions, known issues, and verification results here.

## Known roadmap direction

The documented v2 ideas include mobile/desktop apps, shared goals/habits and team workspace, browser extension, additional AI assistants, multilingual support, offline sync, and deeper analytics/observability. See `docs/ROADMAP.md` for the source list.
