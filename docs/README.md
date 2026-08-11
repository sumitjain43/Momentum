# Momentum Documentation

Momentum is a Next.js SaaS product for tasks, habits, goals, calendars, AI coaching, second-brain memory, reports, payments, billing, notifications, and admin operations.

## Features

- Authentication with credentials and optional Google OAuth through NextAuth.
- Dashboard for productivity metrics, activity, tasks, habits, goals, and recent progress.
- Task, habit, goal, calendar, timeline, search, reports, achievements, badges, and referrals APIs.
- AI Brain modules for chat, coaching, suggestions, memory, reflections, reminders, Future You, voice parsing, reviews, and score reports.
- Momentum Score, Life Score, focus score, and productivity score endpoints.
- Razorpay checkout, payment verification, subscriptions, invoices, billing success/failure pages, and webhook processing.
- Email, SMS, WhatsApp, Firebase push, browser notification history, settings, profile, support, feedback, and export flows.
- Admin dashboard APIs for users, subscriptions, feature flags, coupons, feedback, and platform metrics.
- SEO metadata, sitemap, robots, landing page, pricing page, responsive dashboard shell, and theme support.

## Tech Stack

- Next.js 16 App Router, React 19, JavaScript modules
- MongoDB and Mongoose
- NextAuth v5 beta and bcryptjs
- Tailwind CSS, Radix UI primitives, lucide-react, framer-motion
- TanStack Query, axios, Zustand
- Gemini API integration
- Razorpay with future Stripe service placeholder
- Nodemailer, Twilio REST calls, WhatsApp Cloud API, Firebase Cloud Messaging
- Cloudinary storage adapter
- ESLint, Playwright, Docker, GitHub Actions

## Folder Structure

```text
app/                 Routes, pages, API handlers, sitemap, robots
components/          Shared layout, providers, UI primitives, subscription widgets
features/            Feature pages for auth, tasks, habits, goals, billing, settings
lib/                 Database, API response helpers, validation, logging, guards
models/              Mongoose models and schema helpers
services/            Domain services for AI, payments, notifications, storage, admin
styles/              Global Tailwind CSS
config/              Navigation and app configuration
constants/           Shared product constants
docs/                Developer and launch documentation
```

## Screenshots

Add launch screenshots here before publishing: landing page, dashboard, tasks, habits, goals, AI Brain, billing, and admin dashboard.

## Commands

```bash
npm install
npm run dev
npm run lint
npm run build
npm run start
```

## Documentation Index

- [Installation](./INSTALLATION.md)
- [Deployment](./DEPLOYMENT.md)
- [Architecture](./ARCHITECTURE.md)
- [Database](./DATABASE.md)
- [AI Setup](./AI_SETUP.md)
- [Payment Setup](./PAYMENT_SETUP.md)
- [Notification Setup](./NOTIFICATION_SETUP.md)
- [API Setup](./API_SETUP.md)
- [Environment Variables](./ENVIRONMENT_VARIABLES.md)
- [Contributing](./CONTRIBUTING.md)
- [Changelog](./CHANGELOG.md)
- [Roadmap](./ROADMAP.md)
- [Final Report](./FINAL_REPORT.md)
