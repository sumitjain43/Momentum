# Payment Setup

Momentum supports Razorpay today and includes a future-ready Stripe service.

## Razorpay

1. Create a Razorpay account.
2. Switch to Test Mode.
3. Copy `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
4. Create monthly/yearly subscription plans.
5. Set `RAZORPAY_MONTHLY_PLAN_ID` and `RAZORPAY_YEARLY_PLAN_ID`.
6. Add webhook endpoint `<app-url>/api/webhooks/razorpay`.
7. Subscribe to payment and subscription events.
8. Copy the webhook secret to `RAZORPAY_WEBHOOK_SECRET`.

Use test cards before live mode. For production, replace keys with live keys, update webhook URL, confirm legal/tax settings, and run a small live transaction.

## Stripe Future Integration

`services/payments/stripe.service.js` is reserved for Stripe checkout, billing portal, webhooks, and subscription sync.

