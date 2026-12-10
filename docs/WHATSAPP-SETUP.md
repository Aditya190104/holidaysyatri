# HolidaysYatri — WhatsApp notification setup (v0.4.0)

## What this release does

Existing Next.js forms post to `/api/enquiries`; validated Cab, Hotel, Tour and Contact enquiries are stored in SQLite with a category-prefixed, cryptographically random reference and an ISO timestamp. A persistent `whatsapp_outbox` row per message part is committed in the same transaction. The server calls the official Meta Graph API, never the customer's WhatsApp app. No unofficial automation library is used. Existing booking statuses, routes, approved logo, floating contact buttons and styles are preserved. Existing `HY-...` IDs continue working; new IDs are `HY-CAB-...`, `HY-HOTEL-...`, `HY-TOUR-...` and `HY-CONTACT-...`.

All actual submissions are addressed to the single approved recipient **+91 8803200035** (international digits `918803200035`). A customer cannot override the recipient. The new preferences are optional and the validated details of the relevant form only are used. The message includes an India-time timestamp, reference and optional details only when supplied; whitespace is normalized for template parameters, while original validated text remains in SQLite. To respect a conservative 1024-character rendered-body limit, long details continue in separately numbered approved template messages, never silently truncate. Each part is separately tracked. `Additional details: None supplied` is a neutral fallback if there are no optional values.

**This code is not yet a live or Meta-approved integration.** Real sending is disabled by default. No real message was sent during development. Meta must approve the templates and the sender must be provisioned. Review the applicable WhatsApp Business Messaging Policy, data protection obligations, template category, account limits and billing before activation. Admin must opt in to receive internal alerts and authorize use of the submitted customer information; customer consent includes this transmission. Meta can reject internal-use templates; do not bypass review or use unofficial automation if rejected. Retain the admin dashboard as the fallback.

## 1. Update an existing installation safely

1. Stop the old Next.js server with Ctrl+C. Back up the complete old project, especially `.env.local` and `data/` (including any WAL/SHM files if present; ideally use a consistent offline SQLite backup).
2. Extract this ZIP into a separate directory and open `HolidaysYatri-WhatsApp` in VS Code. Copy the old `.env.local` and `data/` into the new project if already configured. If `DB_PATH` is absolute, preserve that path and use the same persistent database. Do not run setup again over an existing admin configuration. New tables are created automatically; no old records are deleted. Historical enquiries do not automatically send alerts.
3. Check Node.js `node -v` (22.16.0 or a newer supported LTS; built-in SQLite and type stripping were tested with 22.16.0).
4. `npm.cmd install`
5. If first installation only: `npm.cmd run setup -- YOUR_ADMIN_EMAIL` (save the generated password privately). For existing installs, append only the new WhatsApp settings below to `.env.local`. Never commit or share that file.
6. If needed, `npm.cmd run photos:download` for the existing website's stock-photo assets. This release does not change photo assets or design.
7. `npm.cmd test`; `npm.cmd run typecheck`; `npm.cmd run build`. The latter two need installed project dependencies.

## 2. Configure Meta Business / Cloud API

- Open [Meta for Developers](https://developers.facebook.com/) and [Meta Business Suite](https://business.facebook.com/). Create or select your business portfolio, create a Meta app with WhatsApp Business Platform/Cloud API access and associate its WhatsApp Business Account (WABA). Complete business verification, app permissions/review, phone registration and billing as required by your account.
- **Use a Cloud API sender number different from +91 8803200035.** The latter is the receiving admin WhatsApp number, not the API sender. For sandbox testing, the Meta-provided test sender is suitable after adding and verifying the admin recipient in the test recipient list. Production requires an eligible registered sender and active account. Do not migrate/deregister an existing business WhatsApp number without evaluating consequences.
- In WhatsApp API Setup, copy the sender **Phone Number ID**, not its actual phone number; copy a supported Graph API version from the dashboard. A WABA ID is needed to manage templates, not for the runtime send endpoint.
- Generate a system user access token for the app and assign the WABA assets/appropriate permissions. Grant `whatsapp_business_messaging` for sending; `whatsapp_business_management` is needed if managing templates via API. Use a non-expiring token option if available, otherwise rotate before expiry. Tokens can still be revoked. Do not use a temporary test token in production.
- Retrieve the Meta App Secret from app settings. Generate a different random webhook verify token locally: `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Never send either in chat or commit them.
- Add/verify the admin recipient in the test list as needed; document the admin opt-in. Confirm Meta's allowed use and billing for business-initiated alerts. No customer phone number is used as a WhatsApp destination in this integration.

## 3. Submit exact templates for Meta approval

In WhatsApp Manager → Message Templates → Create Template, use **body-only** templates, English (US) `en_US`, positional variables. Submit the following template names and bodies exactly as printed by `npm.cmd run whatsapp:templates` or found in `docs/WHATSAPP-TEMPLATES.txt`. No separate header/footer/buttons or named variables; these would change the API payload. Supply the example values in `docs/WHATSAPP-TEMPLATE-EXAMPLES.json` when requested; they are fictitious test examples, never use real customer information in the approval examples.

| Name | Use |
| --- | --- |
| `hy_cab_enquiry_v1` | 🚗 Cab |
| `hy_hotel_enquiry_v1` | 🏨 Hotel |
| `hy_tour_enquiry_v1` | 🏔️ Tour |
| `hy_contact_enquiry_v1` | Contact page |
| `hy_enquiry_details_v1` | Additional details for long enquiries |

Request the category appropriate to the non-promotional operational use (utility if Meta allows it). Meta decides category and approval; approval is not guaranteed, and template restrictions/fees can change. If rejected or modified by Meta, update the corresponding builder, exact template body, template name and test expectations before enabling. Because the administrator may not have messaged the sender within the previous 24 hours, always use approved templates. Never fall back to unsolicited free-form messages. The colour backgrounds in the provided reference are illustrative; WhatsApp itself controls the chat bubble UI.

## 4. Configure environment

Append the following to existing `.env.local`; set real values privately. Keep disabled until setup is complete:

```env
WHATSAPP_ENABLED=false
WHATSAPP_ADMIN_RECIPIENT=918803200035
WHATSAPP_GRAPH_VERSION=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_APP_SECRET=
WHATSAPP_VERIFY_TOKEN=
WHATSAPP_TEMPLATE_LANGUAGE=en_US
```

`WHATSAPP_ADMIN_RECIPIENT` is checked against the approved number. Values are read on the server only, never use `NEXT_PUBLIC_` prefixes. `APP_ORIGIN` must match the exact browser origin; for local use `http://127.0.0.1:3000`, for the intended production domain `https://www.holidaysyatri.in` once DNS/HTTPS are configured. Use an absolute persistent `DB_PATH` on the production server. Protect the database, backups, token, logs and admin account. For host-based environment injection rather than `.env.local`, invoke the drain script directly with the same environment using Node.

## 5. Configure real delivery status webhooks

Deploy to a reachable HTTPS server (or use an approved secure test tunnel). Register callback URL `https://www.holidaysyatri.in/api/whatsapp/webhook` only when that domain is live. Use your private verify token. Subscribe the app/WABA to the `messages` webhook field. The GET endpoint verifies the challenge; POST verifies `X-Hub-Signature-256` using the Meta App Secret, enforces a bounded body, verifies sender metadata and expected recipient, and associates events with the stored provider message ID or signed opaque callback data. Validate real webhook payloads using your configured account before launch.

`accepted` means the API returned a message ID, **not delivery**. `sent`, `delivered`, `read`, `failed` are derived from verified callbacks; `unknown` denotes a timeout/ambiguous outcome, `not_configured` means credentials or enablement are missing, `queued` means not yet attempted. Admin displays per-part status and error code. A delayed or failed notification never changes enquiry or booking status. The customer sees an enquiry reference, not a fake booking confirmation. If the alert fails immediately, they are told the record was saved but alert delivery was unsuccessful/unconfirmed. Tracking can surface later failures.

## 6. Enable and test safely

After approval, sender/recipient verification, webhook configuration and privacy/billing review, set `WHATSAPP_ENABLED=true` and restart. Start locally with:

```powershell
npm.cmd run dev -- --hostname 127.0.0.1 --port 3000
```

Open http://127.0.0.1:3000 and http://127.0.0.1:3000/admin. Use the business's authorized test contact details. Submit one Cab, one Hotel and one Tour test enquiry with different dates/preferences. Confirm each generates its own reference, appears in the dashboard, and reaches +91 8803200035 with the exact category heading. Check the webhook transitions to Delivered/Read. Also test a repeated submission, one with no optional values, a long message (continuation), failed template/configuration, and contact page. Do not use actual customer data in test examples. Confirm desktop/mobile forms and existing call/WhatsApp buttons. Fix any build/browser/runtime errors before going public.

## 7. Recovery and operational requirements

- Requests use the existing origin/consent/honeypot controls plus global and normalized-phone rate limits. Identical validated submissions within 10 minutes reuse the original reference and do not resend; intentional identical new enquiries need to wait until the deduplication window ends. Add host/WAF CAPTCHA and abuse monitoring for production; phone input alone is not verified identity. Restrict admin access and implement retention, backups, monitoring and incident response.
- The synchronous initial send is bounded by 8 seconds per part. A long enquiry can require several calls. Do not auto-retry an unknown send, since Meta may have received it. Verify its provider logs and contact the customer manually if needed. A signed webhook can resolve unknown sends via the callback reference. Definitively rejected requests with no provider message ID can be retried using the authorized admin button; provider-confirmed failed deliveries require manual review. Rate-limit responses should be retried only after the applicable Meta cooldown. There is no guarantee of exactly-once external delivery.
- Run `npm.cmd run whatsapp:drain` from the project root on a host scheduler (e.g. every minute, no overlapping runs) using the same database. This processes queued or previously unconfigured new alerts in bounded batches, and marks stale in-flight sends unknown rather than blindly retrying. **Review queued data before enabling the drain; it can send pending alerts created while configuration was disabled.** Do not use a nonpersistent serverless filesystem for SQLite. The host scheduler is not installed by this ZIP. Review failures/unknowns daily. Keep one application server with persistent disk; for multi-server hosting, use a shared relational database and dedicated durable worker.
- APIs: existing `/api/enquiries`, `/api/track`, `/api/admin/enquiries`; new `/api/whatsapp/webhook` (GET/POST) and `/api/admin/whatsapp/retry` (authenticated POST).
- Meta access tokens, webhook secret and real approval/delivery cannot be supplied or verified by this project. Full live build/browser checks are pending; 32 automated tests pass with isolated transport, real SQLite and HTTP handler tests; no actual API messages were sent.

Official references: [Meta WhatsApp Business Platform](https://developers.facebook.com/documentation/business-messaging/whatsapp/overview/), [Meta Cloud API official Postman collection](https://www.postman.com/meta/whatsapp-business-platform/documentation/wlk6lh4/whatsapp-cloud-api), [Meta webhooks](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/), [WhatsApp Business Messaging Policy](https://business.whatsapp.com/policy).
