# Installation

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- MongoDB Atlas database or local MongoDB
- Optional accounts for Google OAuth, Gemini, Cloudinary, Razorpay, Firebase, Twilio, WhatsApp, and SMTP

## Clone and Install

```bash
git clone <repository-url>
cd AI_Personal_Assistant
npm install
cp .env.example .env.local
```

Fill `.env.local` using [Environment Variables](./ENVIRONMENT_VARIABLES.md).

## Run Locally

```bash
npm run dev
```

Open `http://localhost:3000`.

## Validate

```bash
npm run lint
npm run build
```

## Common Errors

- `MONGODB_URI is not configured`: add a valid MongoDB URI to `.env.local`.
- OAuth callback mismatch: add `http://localhost:3000/api/auth/callback/google` in Google Cloud Console.
- Razorpay verification failed: confirm `RAZORPAY_KEY_SECRET` and webhook secret match the active Razorpay mode.
- AI unavailable: set `GEMINI_API_KEY` or `GOOGLE_GEMINI_API_KEY`.
- Notifications not sent: configure the matching provider variables; optional providers fail gracefully when missing.

