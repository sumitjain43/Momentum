# Notification Setup

Momentum has adapters in `services/notifications`.

## Email

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, optional `SMTP_SECURE`, and `EMAIL_FROM`. Use a production sender domain with SPF, DKIM, and DMARC.

## SMS

Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_PHONE_NUMBER`. Configure a Twilio sender and comply with regional rules.

## WhatsApp

Set `WHATSAPP_ACCESS_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` from Meta Developer Console. Configure approved templates for outbound messages.

## Firebase Push

Set `FIREBASE_SERVER_KEY` for server push and the public Firebase config variables for browser registration.

## Browser Notifications

Browser notifications require user permission. Store preferences in settings and record delivery attempts in notification history.

