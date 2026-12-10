# v0.4.1 — enquiry configuration fix

## Root cause verified before edits
`src/lib/server/http.ts` origin guard threw HTTP 503 with exact screenshot text when APP_ORIGIN was unset. Reproduced with original handler and an unset environment. The request failed before database access and notification processing. Actual laptop env file is not available; DB_PATH may also be missing. WhatsApp defaults to disabled in .env.example and setup. Neither the example nor blank credentials activate WhatsApp.

## Changes
- Specific missing APP_ORIGIN and DB_PATH errors; origin mismatch remains forbidden.
- Explicit `saved:true` after transaction succeeds, with notification result independently guarded, including duplicate responses.
- EnquiryContact checks saved flag and reference format, and labels notification states independently; no change to styling, logo, form layout, admin auth, database schema or notification transport.
- `npm run config:check -- --origin=http://127.0.0.1:3000` loads environment with Next's own loader, reports only presence/format, not values. No automatic changes, sends or credential activation.
- Regression tests on missing configuration, wrong origin, three category submissions with WhatsApp disabled, deduplication, Meta rejection, timeout and forced failed insert. Existing tests retained.

## Required variables
APP_ORIGIN: exact browser origin, without trailing slash. DB_PATH: persistent writable database path (preserve existing path on upgrade). ADMIN_EMAIL and ADMIN_PASSWORD_HASH: required only for admin login. See setup script for first setup; do not overwrite existing credentials.

Meta requirements: business portfolio, WhatsApp Business Account, registered API sender (distinct from admin recipient for this flow), system user token with WhatsApp messaging permission, approved templates with correct language and admin recipient permission/opt-in. Set WHATSAPP_GRAPH_VERSION to a supported Graph version, WHATSAPP_PHONE_NUMBER_ID to sender ID (not phone number), WHATSAPP_ACCESS_TOKEN to token, WHATSAPP_APP_SECRET to Meta app secret, WHATSAPP_VERIFY_TOKEN to a private random webhook verification token, WHATSAPP_ADMIN_RECIPIENT=918803200035, WHATSAPP_TEMPLATE_LANGUAGE=en_US (must match template approvals). Leave WHATSAPP_ENABLED=false until setup and test complete. Configure webhook /api/whatsapp/webhook with HTTPS and subscribe to messages status events. See existing WHATSAPP-SETUP.md for full guide and WHATSAPP-TEMPLATES.txt for template bodies. No live credentials supplied or verified. No actual notification sent during tests.

## Verification and limitations
35/35 Node tests passed, exercising exact Request/Response handlers and SQLite. No live Next build or browser interaction verified; dependencies are not installed in authoring environment. Config checker requires installed Next dependencies. Actual customer laptop config and Meta delivery are unverified. Full production build and real delivery remain pending. Do not submit production customer data before launch checks.
