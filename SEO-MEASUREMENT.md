# HolidaysYatri monthly search and enquiry scorecard

## Baseline before release

The available Google Search Console session required sign-in. Prior screenshots show property verification, sitemap submission and a successful live eligibility test for Manali. None supplies current performance or indexing totals. A public sitemap crawl cannot replace that data.

| Metric or segment | Baseline | Current month | Prior month | Change | Decision |
|---|---|---|---|---|---|
| Web clicks, impressions, CTR, average position | Unavailable | | | | |
| Brand queries, same four metrics | Unavailable | | | | |
| Ludhiana queries, same four metrics | Unavailable | | | | Monitor only |
| Destination queries, same four metrics | Unavailable | | | | Split by destination |
| Indexed and non-indexed URLs, all and submitted | Unavailable | | | | Record reasons |
| Public sitemap URLs passing technical checks | 52/52 | | | | |
| Mobile LCP, INP, CLS at p75 | Unavailable | | | | |
| Saved web enquiries, qualified leads, confirmed trips | Unavailable | | | | Group by service |
| WhatsApp outbound clicks and verified conversations | Unavailable | | | | Count separately |

Use a dash for missing data. Never interpret unavailable as zero. Add a dated copy each month. Record market, device, period, release date and data source. Use complete calendar months for ongoing comparison and the last 28 complete days versus the preceding 28 days for release checks. Add year-over-year comparisons when available to account for seasonality.

1. Sign into [Search Console](https://search.google.com/search-console) using the verified owner account. Choose the holidaysyatri.in domain property. A direct export is enough. Alternatively connect GSC Wizard with access to this property after reviewing its permissions and any terms. Never share credentials or tokens.
2. Open Performance → Search results → Web. Select the date comparison, enable clicks, impressions, CTR and average position. Record unfiltered totals, then India and mobile splits. Export Queries and Pages as CSV or Sheets. For each group apply New → Query → Custom regex separately.
   - Brand — `(?i)holidays?[ .-]*yatri`
   - City demand — `(?i)ludhiana|ludhiyana` and review the actual service requested.
   - Destinations — `(?i)manali|shimla|simla|kasol|dalhousie|khajjiar|srinagar|manikaran|himachal|kashmir`
3. Compare queries with the landing map. Groups overlap, and anonymised queries may be missing. Use Google's aggregate position and clicks divided by impressions for CTR. Avoid averaging row averages. [Performance definitions](https://support.google.com/webmasters/answer/17011364) and [export instructions](https://support.google.com/webmasters/answer/12919797).
4. Indexing → Pages → All known pages, then All submitted pages. Export counts and reasons separately. Inspect the homepage, /cab-services, /hotels, /packages and all six destination URLs for current Google index status, last crawl and Google-selected canonical. Use the indexed view before testing live. Check Sitemaps for last read and errors. Preserve the DNS verification record. [Google discovery checks](https://support.google.com/webmasters/answer/10264824/).
5. Experience → Core Web Vitals. Record mobile and desktop groups separately. If traffic is insufficient, mark field data pending. [Good field thresholds](https://web.dev/articles/vitals) at the 75th percentile are LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1. Use lab runs to diagnose issues only.
6. Review saved enquiries with the team, removing duplicates and recording service, qualified status and booking outcome. Existing page-level events cannot identify all organic or paid conversions. Never treat a WhatsApp click as a sent message or a lead. Do not send names, phone numbers or message content to analytics.
7. Prioritise pages with rising impressions and weak CTR, unexpected landing pages, excluded canonical URLs and journeys with qualified leads. Log one change per page, owner and next review date. Recheck after 28 days and account for seasonality.

## Separate Google Ads proposal — inactive

No campaign, billing, ad tag or purchase was enabled. Use Search only for an initial experiment. Begin with exact and phrase match, limit locations to confirmed customer markets, and review search terms weekly.

| Campaign | Suggested ad groups and intent | Landing page | Gate |
|---|---|---|---|
| Local taxis | cab in Ludhiana, Ludhiana cab booking, taxi service in Ludhiana, airport taxi Ludhiana | Proposed /cab-service-ludhiana | Hold until local fulfilment and page approval |
| Outstation | outstation cab quote, one-way taxi, Chandigarh to Ludhiana taxi | /cab-services for verified routes only | Hold each unverified direction |
| Himachal | Himachal tour packages, Himachal holiday itinerary, weekend mountain trips | /packages | Exclude unconfirmed origin-inclusive searches |
| Destinations | One ad group per Manali, Shimla, Kasol, Dalhousie with Khajjiar, Srinagar, Manikaran Sahib | Matching /packages/{destination} page from the query map | Clearly identify proposed itineraries and request quotes |

Start negatives include jobs, driver vacancy, salary, employment, free download, wallpaper, used car sale and driving lessons. Exclude self-drive, tickets only and unverified pickup cities where irrelevant. Keep cab-only terms out of package groups and brand queries separate from acquisition. Avoid broad exclusions that block valid travel enquiries.

| Illustrative total average daily budget | Monthly planning amount at 30.4 days |
|---|---|
| ₹0 organic only | ₹0 |
| ₹300 one destination pilot | ₹9,120 |
| ₹600 two validated groups | ₹18,240 |
| ₹1,000 expanded test | ₹30,400 |

These are optional media scenarios before applicable taxes or other charges, not estimates of demand or guaranteed results. Daily spend can vary. [Google budget explanation](https://support.google.com/google-ads/answer/6385083). No verified local CPC forecast was available. In an authorized, configured account use [Keyword Planner](https://support.google.com/google-ads/answer/7337243) → Get search volume and forecasts. Set Google Search, dates, actual markets and languages. Export average monthly searches, competition, low/high top-of-page bid ranges, forecast cost and clicks. Forecast average CPC = forecast cost / forecast clicks. Bid ranges are not actual CPC. If setup requires billing, stop and use free Search Console data for organic priorities.

Before spending, verify consent, conversion deduplication and source attribution. Count a successful database save once per opaque enquiry reference. Keep WhatsApp and phone clicks secondary. Import only qualified outcomes with appropriate consent. Compare cost per qualified lead with expected contribution per booking × qualified lead-to-booking rate. Pause when tracking fails or traffic comes from unsupported markets. All paid work requires separate approval.
