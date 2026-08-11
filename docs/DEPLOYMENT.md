# Deployment

## Recommended Stack

- Vercel for the Next.js app
- MongoDB Atlas for database
- Cloudinary for uploaded media
- Google AI Studio for Gemini
- Razorpay for payments
- Firebase Cloud Messaging for push
- Twilio and WhatsApp Cloud API for messaging
- A transactional SMTP provider for email

## Vercel

1. Import the repository in Vercel.
2. Set framework preset to Next.js.
3. Add every required production environment variable.
4. Deploy from the main branch.
5. Set `NEXT_PUBLIC_APP_URL` and `NEXTAUTH_URL` to the production domain.

## Provider Setup

- MongoDB Atlas: create a cluster, database user, and network access rule; set `MONGODB_URI`.
- Cloudinary: create a cloud, copy cloud name, API key, and secret.
- Gemini: create a key in Google AI Studio.
- Razorpay: create keys, plan IDs, and webhook endpoint `<app-url>/api/webhooks/razorpay`.
- Firebase: create a web app and configure push credentials.
- Twilio: configure Account SID, auth token, and sender number.
- WhatsApp Cloud API: configure Meta app token and phone number ID.
- SMTP: configure sender authentication with SPF, DKIM, and DMARC.

## Domain Setup

Add the custom domain in Vercel, configure DNS, then update OAuth callbacks, Razorpay webhook URL, email links, `NEXTAUTH_URL`, and `NEXT_PUBLIC_APP_URL`.

## Production Verification

Run `npm run lint` and `npm run build`. Verify landing, pricing, auth, dashboard, tasks, habits, goals, AI, billing, invoices, webhooks, notifications, admin, sitemap, robots, dark mode, light mode, and responsive views.

