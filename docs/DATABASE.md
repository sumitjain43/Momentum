# Database

Momentum uses MongoDB through Mongoose models in `models/`.

## Collections

- `users`: identity, profile, roles, auth metadata, preferences.
- `tasks`: user tasks, priorities, statuses, due dates, recurring metadata.
- `subtasks`: child checklist records for tasks.
- `habits`: habit definitions, cadence, goals, reminders.
- `habitlogs`: habit completion records.
- `goals`: goal records, progress, categories, target dates.
- `goalmilestones`: milestones linked to goals.
- `calendarevents`: events and scheduling data.
- `achievements`: earned progress achievements.
- `badges`: badge definitions or awarded badges.
- `activitylogs`: audit and productivity activity timeline.
- `analytics`: aggregate metrics and dashboard data.
- `aiusageevents`: AI calls, feature usage, model metadata.
- `aimodels`: AI model configuration metadata.
- `categories`: task, goal, and habit grouping.
- `settings`: user settings and notification preferences.
- `notificationhistories`: sent or queued notification records.
- `payments`: Razorpay payment and order records.
- `paymenthistories`: payment event history.
- `subscriptions`: active subscription state.
- `subscriptionhistories`: subscription lifecycle events.
- `invoices`: invoice records.
- `plans`: plan metadata.
- `coupons`: promo and discount configuration.
- `referrals`: invite and referral state.
- `searchhistories`: search telemetry and history.
- `feedback`: user feedback submissions.
- `featureflags`: admin-managed rollout flags.
- `exportrequests`: account data export requests.

## Relationships and Indexes

Most records are user-scoped with a `userId` reference. Tasks may have subtasks; goals may have milestones; habits have logs; subscriptions link to payments and invoices; AI records link to users. Prioritize indexes on `{ userId: 1, createdAt: -1 }`, `{ userId: 1, status: 1 }`, `{ userId: 1, dueDate: 1 }`, `{ userId: 1, date: -1 }`, unique user email, and provider payment/subscription IDs.

