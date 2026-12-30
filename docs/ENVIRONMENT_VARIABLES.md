# Environment Variables

Use `.env.example` as the source template.

| Variable | Purpose | Where to obtain | Cost | Example |
| --- | --- | --- | --- | --- |
| `MONGODB_URI` | MongoDB connection | MongoDB Atlas | Free tier available | `mongodb+srv://user:pass@cluster.mongodb.net/momentum` |
| `MONGODB_DB` | Database name | Choose a name | Free | `momentum` |
| `NEXTAUTH_URL` | Auth callback base URL | Your app URL | Free | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Session encryption secret | Generate with OpenSSL | Free | `openssl rand -base64 32` |
| `ADMIN_EMAIL` | Email allowlist for the single admin account; requires an active account with the `admin` role and password login | Use the email on your existing account | Free | `admin@example.com` |
| `GOOGLE_CLIENT_ID` | Google OAuth client | Google Cloud Console | Free | OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth secret | Google Cloud Console | Free | OAuth secret |
| `GEMINI_API_KEY` | Gemini AI access | Google AI Studio | Free tier, paid scaling | API key |
| `GEMINI_MODEL` | Gemini model name | Google AI docs | Depends on model | `gemini-1.5-flash` |
| `CLOUDINARY_*` | Media upload/storage | Cloudinary console | Free tier, paid scaling | account values |
| `TWILIO_*` | SMS delivery | Twilio console | Paid after trial | account values |
| `WHATSAPP_*` | WhatsApp delivery | Meta Developer Console | Free/paid by conversation | token and phone number ID |
| `SMTP_*` | Email sending | SMTP provider | Free tier or paid | provider values |
| `FIREBASE_*` | Push notification client/server config | Firebase console | Free tier | project values |
| `RAZORPAY_*` | Checkout, subscriptions, webhooks | Razorpay dashboard | Transaction fees | key and plan values |
| `STRIPE_*` | Future Stripe support | Stripe dashboard | Transaction fees | key values |
| `NEXT_PUBLIC_APP_URL` | Public app URL for SEO and clients | Your deployed URL | Free | `https://momentum.example.com` |
| `NODE_ENV` | Runtime mode | Set by platform | Free | `development` |
| `MOMENTUM_NEXT_DIST_DIR` | Optional Next.js build output directory override; defaults to `.next` | Local development only | Free | `tmp/next-dev` |
| `MOMENTUM_LOCAL_AUTH_BYPASS` | Loopback-only preview of regular dashboard pages; does not bypass API or admin authorization | Local development only; requires `NODE_ENV=development` | Free | `true` |
| `ALLOW_TEST_SUBSCRIPTION_ACTIVATION` | Non-production subscription testing | Internal flag | Free | `false` |
| `CRON_SECRET` | Protect scheduled endpoints | Generate securely | Free | random string |

Set `ADMIN_EMAIL` in `.env.local` to the email address on your existing account. In MongoDB, ensure that account has `role: "admin"` and `accountStatus: "active"`. Sign in with that account's regular ID and password; admin access does not use a separate password or store one in environment variables. Restart the dev server after changing `.env.local`. Google sign-in is not accepted for admin access.

`MOMENTUM_NEXT_DIST_DIR` is optional and should point to a generated directory inside the repository. The current local development setup uses `.env.development.local` to place Turbopack output under ignored `tmp/next-dev`; normal builds keep using `.next` unless explicitly overridden. Never put credentials or customer data in this setting.

`MOMENTUM_LOCAL_AUTH_BYPASS=true` is only for local UI previews. It is honored only in development when the request host is `localhost`, `127.0.0.1`, or `::1`; admin routes and all API authorization checks remain protected. The `dev` script binds the server to `127.0.0.1`, preventing LAN access to the bypass. It does not create a user or make data-backed features functional. Do not copy this setting into production or a shared environment.

