# HolidaysYatri by V Cabs — search launch review

**Local implementation only.** The public site still serves the previous release. No DNS changes, paid campaigns, billing changes, Search Console submissions or Business Profile edits were made.

## What was blocking discovery

- The live robots file returned HTTP 200 but disallowed the entire site. The home page, Manali destination and Mountain Escape also served noindex and nofollow. The previous defaults required an explicit opt-in that was missing from production.
- The previous sitemap contained 44 URLs including six generic destination details. The live Manali package landing URL returned 404. The old destination pages linked to filtered search results, without a full package comparison in their own HTML.
- Five additional itineraries sat behind the package browser’s expansion control. Each now has a direct, server-rendered link from its destination.
- An unknown top-level path returned a 200 error page. Moving the loading boundary into packages allows unknown sections to return 404 before streaming.
- Social previews used the logo for every package. Destination and itinerary pages now use their own package photos. The home page uses Organization markup without an unverified office address or ratings.

## Search and Ads landing map

Use these paths on https://www.holidaysyatri.in after deployment. Each row can serve as its own ad group. These are keyword suggestions based on actual itineraries. No search volume or bid estimates were measured.

| Landing page | Primary query | Additional search or ad terms | Customer decision |
|---|---|---|---|
| /packages/manali | Manali tour package | Manali 4 day package, Solang Valley tour, Manali package from Volvo parking | Three nights or four with Vashisht |
| /packages/shimla | Shimla tour package | Shimla weekend package, Shimla trip from railway station, Shimla Ridge itinerary | Two nights or three with Jakhu Temple |
| /packages/kasol | Kasol tour package | Kasol 2 night stay, Parvati Valley trip, Kasol hotel and cab quote | Quote for river access, stay and onward transport |
| /packages/dalhousie | Dalhousie tour package | Dalhousie Khajjiar package, Khajjiar 3 day trip, Dalhousie Kalatop itinerary | Meadow visit or longer forest itinerary |
| /packages/srinagar | Srinagar tour package | Srinagar package with airport pickup, Dal Lake shikara package, Srinagar Mughal gardens tour | Three or five nights and which plan includes a boat ride |
| /packages/manikaran-sahib | Manikaran Sahib trip | Gurudwara Manikaran Sahib visit, Manikaran overnight trip | Coordinate prayer time, pickup and return journey |

Start with specific phrase or exact-match searches if advertising is approved later. Review search terms for irrelevant intent such as jobs and wallpapers. Keep destination ads linked to the same useful organic page. Do not advertise supplier-unconfirmed rates, guarantees or availability. Never present a WhatsApp click as a completed booking.

## Implementation and checks

- Six canonical landing pages replace the six former destination URLs in the sitemap. The old links return 308 and preserve stay gallery fragments. Filtered package searches canonicalize to /packages. All 11 itinerary URLs remain unchanged.
- Destination introductions, customer questions and itinerary comparisons use the existing catalogue, FAQs, travel conditions and day plans. The questions are editorial adaptations, not quotations from verified customer interviews. Validate priorities with real enquiry trends. Only Shimla, Manali and Kasol have destination-specific hotel galleries. The other three use existing package photography. Category examples do not promise a particular hotel.
- Landing pages include visible breadcrumbs and BreadcrumbList and ItemList data. Itinerary pages include BreadcrumbList data. No fabricated reviews, aggregate ratings or binding offers. The price figures remain indicative. Kasol and Manikaran Sahib retain their proposed status.
- Vercel production is indexable by default. ALLOW_INDEXING=false is a kill switch. Previews remain blocked. Admin, enquiry history, tracking and the empty blog use noindex and are outside the sitemap. Crawlers can read their noindex tags. API paths are disallowed. Access controls remain separate from robots rules.
- The production build, TypeScript and 58 tests passed. The local production crawl validated all 44 sitemap entries, unique titles and descriptions, H1 counts, canonicals, Open Graph fields, breadcrumbs, package price output, incoming package links, six legacy redirects and three invalid URLs. Nine distinct package social images returned image responses.
- Chrome tested each destination at 320, 390, 768 and 1366 pixels. No horizontal overflow or page errors were detected. At 390 and 1366 pixels the first package on each page was customized, its WhatsApp link checked and its quote dialog opened. All three hotel galleries opened and advanced. No real message was sent.
- Responsive image sizes and eager priority on the leading package photo support faster rendering. No field performance improvement is claimed. Check Search Console Core Web Vitals and mobile PageSpeed Insights after rollout.
- The first-party action log uses the marker [travel-action] with whatsapp_click or enquiry_saved and an allowlisted page path or other. Search Vercel Runtime Logs for that marker. The click endpoint returned 204, and an isolated failed, successful and duplicate submission produced exactly one saved event. No message body, contact data, session ID or query string is added to these events. DNT and Global Privacy Control requests are skipped. Logs have provider retention limits, may include bots, and are not a historical attribution dashboard.

## Release and verification

1. After approval, deploy to the existing production project. Confirm VERCEL_ENV is production and ALLOW_INDEXING is not false. Check that https://www.holidaysyatri.in/robots.txt allows public pages and that https://www.holidaysyatri.in/sitemap.xml resolves.
2. Run `node --experimental-strip-types scripts/check-seo.mjs https://www.holidaysyatri.in` against the new release. This is a read-only check. Locally, build and start with ALLOW_INDEXING=true, then use the same command with your local origin. Test mobile quote selection again. Verify apex-to-www redirection, the canonical domain, public images, live indexing directives and the old gallery links.
3. In [Google Search Console](https://search.google.com/search-console), choose Add property → Domain. Enter holidaysyatri.in without a protocol. If not already verified, copy Google's verification TXT record. At GoDaddy select the domain → DNS → Add New Record → TXT. Use @ for the root and paste the Google value. Keep existing records. Save, then return to Search Console and select Verify. Leave the TXT record in place. [Ownership verification](https://support.google.com/webmasters/answer/9008080)
4. Under Sitemaps submit https://www.holidaysyatri.in/sitemap.xml. Inspect each of the six full URLs in URL Inspection, select Test Live URL, and request indexing after confirming crawlability. Monitor Page indexing, Google-selected canonical, search queries, impressions, clicks and click-through rate by page. Sitemap submission and a successful live test do not confirm indexing. [Sitemaps report](https://support.google.com/webmasters/answer/7451001)
5. Review Google Business Profile eligibility before creating or claiming a listing. The business must meet customers in person during its stated hours. An online-only operation is ineligible. Use the real-world name HolidaysYatri by V Cabs if it matches signage and customer materials, +91 8803200035, https://www.holidaysyatri.in/ and avtarshinh@gmail.com as the business contact. Choose a category matching the primary service. If customers are served at their locations, hide the address and list only directly served cities or postal areas. Confirm operating hours and actual pickup coverage with the owner. Holiday destinations are not automatically service areas. [Eligibility](https://support.google.com/business/answer/13763036) · [Service areas](https://support.google.com/business/answer/9157481)
