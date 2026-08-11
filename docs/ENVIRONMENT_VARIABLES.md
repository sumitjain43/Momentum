# Environment Variables

Use `.env.example` as the source template.

| Variable | Purpose | Where to obtain | Cost | Example |
| --- | --- | --- | --- | --- |
| `MONGODB_URI` | MongoDB connection | MongoDB Atlas | Free tier available | `mongodb+srv://user:pass@cluster.mongodb.net/momentum` |
| `MONGODB_DB` | Database name | Choose a name | Free | `momentum` |
| `NEXTAUTH_URL` | Auth callback base URL | Your app URL | Free | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Session encryption secret | Generate with OpenSSL | Free | `openssl rand -base64 32` |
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
| `ALLOW_TEST_SUBSCRIPTION_ACTIVATION` | Non-production subscription testing | Internal flag | Free | `false` |
| `CRON_SECRET` | Protect scheduled endpoints | Generate securely | Free | random string |

