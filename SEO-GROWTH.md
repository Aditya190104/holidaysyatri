# HolidaysYatri by V Cabs — organic search review

Local review for https://www.holidaysyatri.in/ • Production reference d2f54c1 • No release authorized

## Decision

Improve discovery and enquiry quality for the existing catalogue first. Use completed, qualified enquiries as the business outcome. Search visibility is a leading indicator. Keep every Ludhiana service, local advertisement and Business Profile claim on hold pending evidence.

## Live audit before changes

- All 52 [sitemap](https://www.holidaysyatri.in/sitemap.xml) URLs returned HTTP 200. All had one H1, unique titles and descriptions, self-referencing canonicals, Open Graph fields and no detected noindex. The [robots file](https://www.holidaysyatri.in/robots.txt) allowed public pages. All sitemap paths had at least one internal link in the crawl. This does not establish Google indexing.
- All six destination redirects passed permanent redirect checks. Invalid page, package and destination samples returned 404. Admin, tracking, demo enquiries and blogs were outside the sitemap and marked noindex. All 17 package and destination pages had breadcrumb data. The remaining service and category pages lacked equivalent navigation.
- The crawl found 250 image occurrences, all with alt attributes. Five had empty text. Existing package thumbnails accompany named links and can remain decorative. The homepage used a deprecated image priority prop. The office address and a Ludhiana service area are unverified. The existing Organization and WebSite identity already carry the brand, name variants, website, logo and public phone. Keep the current identity and avoid a speculative LocalBusiness node.
- The cab page relied heavily on the form. Hotel pages offered little advice on total cost, and different vehicle, hotel and custom tour pages repeated instructions. Generic landing titles missed trip length and type. The package catalogue and custom itinerary pages serve distinct purposes. Keep both and differentiate their links and copy. Khajjiar is part of Dalhousie. Avoid a competing duplicate.
- The homepage, package guides, prices, package detail links, WhatsApp links and existing icon checks passed the live audit. This is a snapshot of public responses, without access to Google's selected canonicals or crawl logs.

## Local implementation and query map

No new URL required. Preserve the brand-first homepage title and canonical. Refine the description and hero, use the current Next image preload API, prioritize lead detail photos, add navigation and structured breadcrumbs, and add Service markup tied to the existing organization on both enquiry hubs. New FAQs, linked planning tips and destination arrival advice distinguish related pages. Destination titles use the actual night counts from the catalogue.

| Existing path | Search intent and target terms | Customer decision |
|---|---|---|
| / | HolidaysYatri, Holidays Yatri, HolidaysYatri.in, Holidays Yatri official website | Identify the business and choose a service |
| /cab-services | cab booking, one-way taxi, airport transfer, outstation cab | Specify stops, luggage, timing and fare components |
| /routes and /fleet | taxi route quote, sedan or SUV hire with driver, family cab | Check a route and request a suitable category |
| /hotels and /trip-planner | hotel booking with cab service, hotel meal plans | Compare room and meal charges and request transport |
| /packages | Himachal tour packages, Kashmir holiday packages | Compare dates, durations and price per person |
| /tour-packages and /tour-packages/weekend | custom tours, weekend getaways | Request a tailored itinerary |
| /packages/manali | Manali tour package, Solang Valley itinerary, Manali Volvo parking pickup | 3 or 4 nights |
| /packages/shimla | Shimla tour package, Shimla railway station pickup, Ridge weekend trip | 2 or 3 nights |
| /packages/dalhousie | Dalhousie tour package with Khajjiar, Kalatop trip | 2 or 4 nights |
| /packages/srinagar | Srinagar tour package, airport pickup, Dal Lake shikara itinerary | 3 or 5 nights |
| /packages/kasol | Kasol tour package, two-night Parvati Valley trip | Proposed 2 nights, confirm pickup |
| /packages/manikaran-sahib | Manikaran Sahib tour, overnight gurdwara visit | Proposed 1 night, confirm transfers |

### Release checks

- Local production build generated 67 static pages including routes outside the sitemap. TypeScript, 69 automated tests, diff checks and the expanded 52-URL SEO audit passed. Parsed 40 valid breadcrumb endpoints and two Service nodes. These are local structural checks, not Google rich-result approvals.
- Isolated Chrome tested 13 paths at 390 and 1440 pixels including all six destination hubs. No horizontal overflow. Service FAQs opened, WhatsApp targets were present and each destination linked to the cab form. The test blocked external browser requests and submitted no live leads.
- The seasonal banner previously arrived after the initial render. The page now delivers it with the first layout, refreshes the cache hourly and retains the client expiry check. A short package loading placeholder also allowed the footer to jump into view. Reserving one viewport during loading fixed this in repeat tests.
- Initial mobile layout-shift sums were 0.134 for home and intermittently 0.608 for Manali. Both measured 0.000 in the final sequence. Local mobile LCP samples were 1,776 ms for home, 260 ms for cab services, 144 ms for hotels and 564 ms for Manali on the first visit of that sequence. This is an unthrottled local diagnostic with short observation windows. Google PageSpeed returned HTTP 429. Actual 28-day field metrics and INP remain unknown.
- No DNS, deployment, campaign, account, admin, pricing or database changes. The local build included pre-existing uncommitted package filter work, which should be reviewed separately before any release. After approval, verify the exact release branch, live sitemap and redirects, sample URLs in Search Console, and compare traffic and qualified enquiries using [the monthly scorecard](SEO-MEASUREMENT.md).

### Search research

These are examples found in public web results, without location-controlled Google positions, CPCs or keyword volumes. Separate observed wording from the catalogue-based targets above.

| Search | Competitor evidence | Opportunity |
|---|---|---|
| Cab in Ludhiana | [Punjabi Cab](https://punjabicab.com/taxi-from-ludhiana-to-chandigarh-airport/) targets a specific airport, direction and one-way journey. | Verify each direction separately. Explain meeting point, wait time and exclusions before offering a quote. |
| Taxi Service in Ludhiana | [Gaba Travelers](https://gabatravelers.com/ludhiana-taxi-service/) links routes and fares with calls and WhatsApp. [Punjabi Cab](https://punjabicab.com/taxi-service-in-ludhiana/) groups airport and city uses. | A single verified city page can serve taxi and cab synonyms. Add a sample fare only with dates and verified terms. |
| Tour packages from Ludhiana | [Jot Tour and Travels](https://www.jottourandtravel.com/tour.php) combines destination cards, sightseeing and booking links. | Separate travel to the start from the package itself. Verify origin, return and journey time before advertising departures. |
| Manali tour package | [ShubhTTC](https://www.shubhttc.com/india-tour-packages/manali-tour-packages) surfaces nights, multi-stop combinations, hotel and Volvo bus choices. | Clarify where a bus ticket ends and a local transfer starts. Compare 3 and 4 nights with actual stops. |
| Shimla tour package | [Thomas Cook](https://www.thomascook.in/holidays/india-tour-packages/shimla-tour-packages) discusses meals, sightseeing, station transfers and fees. | Distinguish the two stays by train arrival and available sightseeing time. |

Observed modifiers worth validating in Search Console include one-way airport taxi, outstation fares, Volvo bus package, railway station transfer and packages with hotel. Avoid advertising included bus tickets or fares without documentation. For earned links, ask contracted hotels to reference a useful transfer guide if they genuinely recommend it. Offer original, dated pickup maps and accessible route notes to travel writers and relevant visitor organisations. Track referral enquiries. Avoid bought links, mass directory submissions and reciprocal schemes.

## Ludhiana release checklist for the owner

For each item supply status (yes, no or pending), responsible operator, dated evidence, exceptions and last verification date. Keep contracts and personal documents private.

1. Confirm the trading name, direct phone, monitored email, customer hours, after-hours arrangements, and who meets customers in person. Clarify direct fulfilment versus passing leads to an operator.
2. Confirm whether a staffed, signed customer office exists and whether visitors can attend during published hours. Otherwise record a private operating base only for eligibility checks. List exact pickup neighbourhoods, postcodes, excluded zones and service hours.
3. Confirm local hourly rides, one-way, return, airport, outstation, driver hire and self-drive separately. For each, list vehicle categories, actual passenger and baggage limits, advance notice, driver arrangements, applicable operator permissions and restrictions.
4. Confirm Chandigarh to Ludhiana and the reverse independently. Identify airports and terminals, railway pickup points, distances used for billing, waiting time, delay handling and return charges. A route suggestion is insufficient.
5. Document fare units, minimum kilometres or hours, dated sample quotes, extra distance/time, taxes, parking, tolls, night fees, deposits, payment, cancellations and refunds. Confirm who handles changes and disputes.
6. For hotels, confirm participating properties and permission to promote them, verified location, categories, room occupancy, meal options, nightly basis, taxes, check-in/out, photo rights, availability process and cancellation terms. Verify combined hotel and transfer fulfilment separately.
7. For tours, confirm actual departure and return points, schedules, transport to the published pickup, nights, exclusions, costs per traveller, minimum group and weekend feasibility. Existing destination starts stay unchanged.
8. Supply authorized real photos of the business, vehicles and staff with permission, existing Maps profile URL and ownership status. Keep illustrative fleet images out of business proof.

Only after confirmation, consider /cab-service-ludhiana for local cab and taxi variants. Avoid a duplicate /taxi-service-ludhiana. Reserve /car-rental-ludhiana and /hotel-booking-ludhiana for separate verified offerings. Hold all city hotel, weekend and Himachal departure queries in research only.

### Business Profile

Eligibility remains unverified. [Google eligibility](https://support.google.com/business/answer/13763036) requires in-person customer contact and excludes online-only and lead generation businesses. Check [representation rules](https://support.google.com/business/answer/3038177) before proceeding.

If eligible, sign in as the owner, search Maps for the exact name and phone, and claim or request access to an existing listing first. If none exists, open [Business Profile](https://business.google.com/add), enter the documented real-world name HolidaysYatri by V Cabs, and select the closest available primary category matching operations (Taxi service or Travel agency). Add secondary categories only for real work. A booking intermediary should avoid identifying itself as a hotel. Hide an address where visitors are not served. Add only confirmed service areas, hours, +91 8803200035 and https://www.holidaysyatri.in/. Complete the verification method Google offers. Add genuine photos and services. After completed trips invite every customer equally using the profile’s review link, with no incentives or screening. [Google review guidance](https://support.google.com/business/answer/3474122).
