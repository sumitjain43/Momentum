# Momentum Setup Guide

This guide takes a developer from clone to a working local Momentum instance.

## Install

```bash
npm install
cp .env.example .env.local
```

## Minimum Local Environment

```env
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/momentum
MONGODB_DB=momentum
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=replace-with-openssl-rand-base64-32
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

Optional integrations are documented in `docs/ENVIRONMENT_VARIABLES.md`.

## Provider Setup

- Google OAuth: create a Google Cloud OAuth client and add `http://localhost:3000/api/auth/callback/google` plus the production callback URL.
- MongoDB Atlas: create a cluster, database user, and network rule; add the connection string to `MONGODB_URI`.
- Gemini: create an API key in Google AI Studio and set `GEMINI_API_KEY`.
- Cloudinary: copy cloud name, API key, and secret from Cloudinary.
- Firebase: create a Firebase project and web app; copy public config and push server key.
- Twilio SMS: copy Account SID/Auth Token and configure a sender number.
- WhatsApp Cloud API: create a Meta app, add WhatsApp, copy token and phone number ID.
- SMTP: configure a transactional sender with SPF, DKIM, and DMARC.
- Razorpay: create test keys, subscription plan IDs, and webhook endpoint `/api/webhooks/razorpay`.
- Stripe: reserve Stripe variables for the future service.

## Run

```bash
npm run dev
```

Open `http://localhost:3000`.

## Build and Start

```bash
npm run lint
npm run build
npm run start
```

## Deploy

Deploy to Vercel or Docker. Configure all production environment variables in the host, update OAuth callback URLs, update payment webhook URLs, point `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL` at the production domain, then verify auth, dashboard, tasks, habits, goals, AI, payments, notifications, billing, admin, SEO, light/dark themes, and responsive views.

## Package Inventory

- `next`, `react`, `react-dom`: app framework and UI runtime.
- `next-auth`, `@auth/mongodb-adapter`, `bcryptjs`: authentication and password hashing.
- `mongoose`: MongoDB data modeling.
- `axios`, `@tanstack/react-query`, `zustand`: client data fetching and state.
- `zod`, `@hookform/resolvers`, `react-hook-form`: validation and forms.
- `tailwindcss`, `tailwind-merge`, `class-variance-authority`, `clsx`: styling utilities.
- `@radix-ui/*`: accessible UI primitives.
- `lucide-react`: icons.
- `framer-motion`, `three`: animation and 3D landing visuals.
- `@fullcalendar/*`: calendar UI.
- `recharts`: analytics charts.
- `nodemailer`, `firebase`, `node-cron`: notifications and scheduling.
- Dev packages: ESLint, Next ESLint config, PostCSS, Autoprefixer, Playwright.

## Troubleshooting

- Auth fails: verify `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, and OAuth callback URLs.
- Database fails: verify URI, database user, password encoding, and Atlas network access.
- Build fails: run `npm run lint`, fix import/runtime errors, and ensure env defaults are valid.
- Payments fail: verify matching Razorpay test/live keys and webhook secret.
- AI fails: verify Gemini key and quota.
- Notifications fail: verify provider credentials and regional sending requirements.

