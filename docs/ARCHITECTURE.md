# Architecture

Momentum uses the Next.js App Router with feature-oriented UI modules and service-oriented backend modules.

## Request Flow

```text
Browser -> Next.js page/API route -> lib middleware/helpers -> service layer -> Mongoose model -> MongoDB
```

## Authentication Flow

```text
User -> /login or /register -> NextAuth credentials/Google provider -> MongoDB user -> session -> protected dashboard route
```

`auth.js` configures NextAuth. Dashboard routes live under `app/(dashboard)`.

## Feature Architecture

- `features/*` owns feature page implementations.
- `components/ui/*` owns reusable primitives.
- `services/*` owns domain logic and external integrations.
- `models/*` owns MongoDB schemas.
- `lib/*` owns database, API responses, validation, logging, and guards.

## AI Flow

```text
AI API route -> AI service -> memory/context services -> Gemini service -> AI usage/memory persistence -> response
```

## Payment Flow

```text
Pricing/Billing UI -> checkout API -> Razorpay order/subscription -> verify API/webhook -> Payment/Subscription/Invoice models
```

## Notification Flow

```text
App event/API -> notification service -> email/SMS/WhatsApp/push/browser provider -> NotificationHistory
```

## Scalability

Keep server logic in services, add user/date/status indexes before high-volume launch, move scheduled reminders to cron or queue workers, and add integration tests for auth, productivity CRUD, payments, and AI flows.

