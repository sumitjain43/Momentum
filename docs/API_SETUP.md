# API Setup

All APIs are implemented as Next.js route handlers under `app/api`.

## Auth

- `POST /api/auth/register`
- `GET|POST /api/auth/[...nextauth]`

## Productivity

- Tasks: `/api/tasks`, `/api/tasks/[id]`, `/api/productivity/tasks/[id]/action`
- Habits: `/api/habits`, `/api/habits/[id]`, `/api/productivity/habits/[id]/log`
- Goals: `/api/goals`, `/api/goals/[id]`
- Calendar: `/api/calendar`, `/api/calendar/[id]`
- Dashboard: `/api/productivity/dashboard`
- Search: `/api/search`, `/api/productivity/search`

## AI

AI endpoints live under `/api/ai/*` for chat, coach, memories, preferences, privacy, reflections, reminders, reviews, reports, scores, suggestions, timeline, automation, and voice parsing.

## Payments and Billing

- `/api/payments/checkout`
- `/api/payments/verify`
- `/api/payments/history`
- `/api/payments/subscription`
- `/api/subscriptions`
- `/api/subscriptions/trial`
- `/api/subscriptions/cancel`
- `/api/invoices`
- `/api/webhooks/razorpay`

## Admin and Notifications

Admin endpoints live under `/api/admin/*`. Notification history is available at `/api/notifications/history`; sending is handled by service adapters.

