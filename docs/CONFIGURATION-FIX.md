# Travel enquiry configuration

## Local diagnosis and setup

The consultation form posts a contact enquiry to `/api/enquiries`. The origin guard returned HTTP 503 before reading the body because `APP_ORIGIN` was unset. The next guard also requires `DB_PATH`. Both settings were absent in the local checkout. Configuration failures are now logged on the server. The browser retains the form for retry.

For local development, add these settings to the ignored `.env.local` at the project root, preserving existing credentials and database paths.

```dotenv
APP_ORIGIN=http://localhost:3000
DB_PATH=./data/holidaysyatri.sqlite
WHATSAPP_ENABLED=false
```

Restart Next after changing settings. Run `npm run config:check -- --origin=http://localhost:3000`. In development only, the API also accepts the equivalent 127.0.0.1 origin on the same port when the Host header matches it. In production set the exact public HTTPS origin and a persistent writable database path. Never deploy local settings as production secrets.

## Submission and notifications

SQLite commits the enquiry, its ten-minute duplicate key and the notification outbox before the API attempts delivery. An identical retry returns the previous reference. The modal requires an HTTP success, `saved: true` and a valid contact reference. The customer WhatsApp link drafts only a reference or help request on click. The customer presses Send.

The local configuration has WhatsApp disabled and lacks all five required Meta settings below. The recipient defaults to 918803200035 and the language defaults to en_US. Consultations use `hy_contact_enquiry_v1` and long messages also use `hy_enquiry_details_v1`. After configuring the sender, templates and webhook, set `WHATSAPP_ENABLED=true` for a controlled test. Confirm a delivered webhook before relying on delivery. Review outstanding notifications before running a queue drain.

## Required variables
APP_ORIGIN: exact browser origin, without trailing slash. DB_PATH: persistent writable database path (preserve existing path on upgrade). ADMIN_EMAIL and ADMIN_PASSWORD_HASH: required only for admin login. See setup script for first setup; do not overwrite existing credentials.

Meta requirements: business portfolio, WhatsApp Business Account, registered API sender (distinct from admin recipient for this flow), system user token with WhatsApp messaging permission, approved templates with correct language and admin recipient permission/opt-in. Set WHATSAPP_GRAPH_VERSION to a supported Graph version, WHATSAPP_PHONE_NUMBER_ID to sender ID (not phone number), WHATSAPP_ACCESS_TOKEN to token, WHATSAPP_APP_SECRET to Meta app secret, WHATSAPP_VERIFY_TOKEN to a private random webhook verification token, WHATSAPP_ADMIN_RECIPIENT=918803200035, WHATSAPP_TEMPLATE_LANGUAGE=en_US (must match template approvals). Leave WHATSAPP_ENABLED=false until setup and test complete. Configure webhook /api/whatsapp/webhook with HTTPS and subscribe to messages status events. See existing WHATSAPP-SETUP.md for full guide and WHATSAPP-TEMPLATES.txt for template bodies. No live credentials supplied or verified. No actual notification sent during tests.
