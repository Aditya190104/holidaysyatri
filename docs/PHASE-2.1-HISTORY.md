# HolidaysYatri.in by V Cabs — Phase 2

Homepage visual transformation built on the existing Phase 1 Next.js App Router, React, TypeScript and CSS project. No backend or new dependencies. Original Phase 1 folder remains separate; original standalone prototype remains in `legacy/`. All 16 previous section routes and all nine previous detail slugs are retained. Added five tour detail pages, new catalogue entries and `/photo-credits`.

## Start in Windows / VS Code
Extract the ZIP. Open the **HolidaysYatri-Phase-2** folder containing `package.json`, not the ZIP itself. Open Terminal > New Terminal and run:

```powershell
node -v
npm.cmd install
npm.cmd run photos:download
npm.cmd run dev -- --hostname 127.0.0.1 --port 3000
```

Use Node 22 or later (supported LTS recommended). Run each command separately. The photo command is optional if the browser can load the Pexels CDN; it downloads the selected JPEGs and writes a local asset manifest. Requires internet access to Pexels. Failed downloads remain remote and display a graceful unavailable state if browser loading also fails. Keep the dev terminal open. Wait for the Next.js Ready output, then open the exact Local URL printed in the terminal (normally http://127.0.0.1:3000). If port 3000 is occupied use `npm.cmd run dev -- --hostname 127.0.0.1 --port 3001` and open http://127.0.0.1:3001. If the browser refuses connection, inspect the terminal's startup output rather than repeatedly refreshing.

Verification commands:

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
```

## Changes
- `public/assets/approved-logo.png`: original user-supplied 1778×601 PNG, copied byte-for-byte. Navbar and footer use exactly the same file, with proportional sizing only. No logo recreation, colour changes, cropping or typography changes. Favicon intentionally deferred because no standalone approved icon asset was supplied.
- `src/app/page.tsx`, `globals.css`: editorial homepage, hero, booking widget, fleet, hotels, destinations, tours, value proposition, process, route ideas, testimonials empty state, FAQs and trip CTA. Green/cream/gold design; navy/gold logo stays original.
- `src/components/Navbar.tsx`, `Footer.tsx`, `Hero.tsx`, `ui.tsx`: updated existing shared components; sticky header, active navigation, accessible mobile menu, image cards and responsive footer.
- `src/components/Photo.tsx`, `Reveal.tsx`: new photo component (responsive remote widths, lazy loading, local asset support, fallback), and IntersectionObserver-based lightweight CSS reveals. No animation package. Reduced-motion CSS included.
- `src/components/BookingWidget.tsx`, `src/lib/types.ts`: expanded hotel and tour fields, preserved conditional cab return date, keyboard tabs, in-memory drafts, validation, demo review and local reference history; save progress and success states. Fixed fictional contact details retained deliberately until secure backend is implemented. Do not enter real personal details into journey fields.
- `src/lib/catalogue.ts`, `pages.ts`, `photos.json`, `local-photos.json`: updated catalogue, destination and package concepts, source URLs, alt descriptions and local asset mapping. Five fleet categories, five hotel styles on the homepage (six including preserved coastal stay on catalogue page), six destinations, five tour styles. All prices, availability, room amenities, capacities and partner names remain unpublished or pending.
- `src/app/[section]/page.tsx`, `src/app/[section]/[slug]/page.tsx`, `layout.tsx`, `loading.tsx`: preserved dynamic routing, upgraded catalogue/related details, added photo credits and rebranded metadata. Search indexing remains disabled for preview.
- `scripts/download-photos.mjs`: optional JPEG downloader (no dependencies). `package.json`: version 0.2.0 and photo download command. `tests/catalogue.test.mjs`: four catalogue/route/manifest/asset tests in addition to five original booking tests.

## Photography
23 photo manifest entries (22 distinct source photographs, one reused), all selected from Pexels free stock photo listings. See `src/lib/photos.json` and the website's `/photo-credits` for exact source pages. Pexels licence: https://www.pexels.com/license/ . Check final usage and any third-party rights before publication. Stock photos are inspiration, not claims of real business partners, customers, cars or amenities. The Tempo Traveller example shows a generic passenger van rather than a verified Tempo Traveller. Some tour and hotel inspiration images are not photographs of Indian properties or tours. Replace these with client-approved originals before launch where appropriate.

**Important:** Remote CDN DNS and npm registry access were blocked in this development environment. No JPEGs could be downloaded into the delivered ZIP, no Next/React dependencies could be installed here, and there is no verified lockfile. The only new bundled image is the approved PNG. Run the photo download command locally before final review; no broken-image-free claim is made. Original vector assets remain on disk for preservation but are no longer referenced by the new React catalogue or homepage.

## Verification performed
- Nine Node tests passed on Node 22.16.0 (five original booking utilities and four new catalogue/asset checks).
- All 18 TS/TSX source files passed TypeScript transpilation syntax checks. This is not full framework-aware typechecking.
- SHA-256 of the copied logo matches the uploaded original exactly: `e15eaf594c9c2a3b284858fdc71db6cb32ee225174282a5860028ecc26768188`.
- Static route catalogue and previous slugs checked. Git diff whitespace check passed.
- `npm run build` and `npm run dev` attempted, both blocked by `next: not found` (dependencies unavailable due to registry DNS).
- Responsive CSS uses breakpoints at 1150, 800 and 540px; actual browser layout, image loading, console, keyboard navigation and form interaction testing remains unverified.

## Local acceptance checklist before client presentation
- Verify exact approved logo appears in header and footer at all widths.
- Test 320, 390, 768, 1024 and 1440 px widths; ensure no horizontal overflow, navigation menu, booking grid, card cropping and modal work.
- Test every CTA, all previous public routes, new detail pages, image loading and no console errors. Verify browser reduced-motion settings.
- Try one-way, round trip, local and outstation fields; test hotel check-out after check-in; try tour duration and preference fields; ensure tab drafts retained and demo history can be cleared.
- Confirm no actual enquiry is sent. Confirm build and typecheck pass with locally resolved dependencies. Lock and review dependency versions.

## Pending for production
Client-approved actual fleet specifications and photographs, property/room details, approved pricing/route coverage, tour inclusions/durations, real testimonials, business contacts, legal content, favicon and secure backend. No real bookings, admin, payments or availability integrations. Preserve preview disclaimers and no-index until the production release is approved.

Original Phase 1 `history.bundle` is retained for history recovery; it does not include the Phase 2 changes. The ZIP contains updated working source files. No need to clone the bundle to run them.

## Phase 2.1 — Modern UI refresh

Inspired by the supplied video: white surfaces, golden action buttons, editorial headings, a side-by-side hero and booking panel, and a yellow benefits strip. The palette is adapted to the approved navy/gold brand. No video frames, competitor assets, testimonials or statistics are copied. The approved logo PNG is unchanged, as are the booking logic, routes and storage behavior.

Changes: `src/app/page.tsx`, `src/app/globals.css`, `src/components/Hero.tsx`, `src/components/Photo.tsx`, `package.json`, `README.md`. The responsive layout stacks at 860px, form fields become single-column at 540px, and reduced-motion preferences disable transitions and animations. Cards elevate and zoom photos on hover; navigation, buttons, tabs, inputs, routes and FAQs have their own transitions. The reveal animation no longer holds a transform after completion.

Validation: nine existing automated tests passed; all source TS/TSX files transpiled without syntax diagnostics; logo and booking widget byte comparisons passed. A full Next.js build and browser testing remain unverified because dependencies are absent and the npm registry cannot resolve in this environment. The existing photography manifest and download command are retained; remote CDN DNS also failed, so no new local photographs are claimed. The original Phase 2 project is preserved.

Windows PowerShell: from the extracted folder containing package.json run `npm.cmd install`, `npm.cmd run photos:download`, then `npm.cmd run dev -- --hostname 127.0.0.1 --port 3000`. Open the Local URL printed by the server only after startup succeeds. Stop an older running development server first with Ctrl+C in its terminal.

## Phase 2.1 — Premium homepage refinement (revision 0.2.2)

This revision is based on `HolidaysYatri-Phase-2-Modern.zip`. The approved navy/gold identity, full original PNG logo, split hero, all routes, existing footer and all homepage markup from Destinations onward are retained. No new sections or packages were added. Shared component changes also apply wherever those components are reused.

Modified files:
- `src/app/page.tsx`: three distinct decorative service line icons; enable balanced grids only for the five fleet and five hotel cards.
- `src/app/globals.css`: warm cream information strip, larger proportional navbar logo, responsive menu, aligned hero columns, refined fields, equal-height 16:10 cards, centered desktop 3+2, tablet 2+2+1, mobile single column, button alignment, staggered reveal and reduced-motion behavior.
- `src/components/Navbar.tsx`: close mobile menu on outside click, route change and desktop breakpoint; Escape behavior retained.
- `src/components/ui.tsx`: optional `balanced` grid variant; other listing grids preserved.
- `src/components/BookingWidget.tsx`, `src/lib/booking.ts`: shared validation for all three modules, conditional return date, required locations, time format, whole-number party/room/duration ranges, meaningful errors; independent drafts and local demo-only history preserved.
- `src/components/Photo.tsx`, `src/lib/photos.json`: 1200px card image references and responsive widths, updated stock mountain resort and representative passenger van references. Other images retained. No JPEG downloads were possible here. The exact logo is unchanged.
- `src/components/Reveal.tsx`: staggered reveals on service cards and balanced grids.
- `tests/trip-validation.test.mjs`: four new validation tests.
- `package.json`: revision 0.2.2 only, no new dependencies.
- `README.md`: scope, testing and limitations.

Photo sources newly referenced: https://www.pexels.com/photo/scenic-view-of-a-resort-in-the-mountains-13081039/ and https://www.pexels.com/photo/white-passenger-van-parked-outside-office-building-35831379/ . Pexels licence: https://www.pexels.com/license/ . The van is not a verified Tempo Traveller; all vehicle/hotel pictures are illustrative. No actual photo composition or loading verification was possible. Run the existing downloader on a network-enabled machine.

Verification: 13 Node utility/catalogue tests passed; 18 TS/TSX files transpiled without syntax diagnostics; SHA-256 of logo matches original; lower homepage markup and footer file are unchanged. A separate static HTML snapshot rendered from the source JSX (with a minimal renderer, initial component state, and photo failure placeholders, NOT React/Next hydration) was opened in Chromium. At 1440, 1280, 1024, 768, 390 and 320 CSS pixels there was no document-level horizontal overflow; both balanced grids had equal card heights and centered 3+2 at desktop, 2+2+1 at tablet, single column at mobile. Initial markup for each booking tab was rendered. Screenshots distributed separately show static fallback layouts, not a live Next.js application. `npm run dev` and `npm run build` were attempted but failed with `next: not found`; npm registry DNS and photo CDN DNS unavailable. Live navigation, mobile menu, tab switching, form submission, console errors, typecheck/build and actual photo rendering remain pending on a machine with installed dependencies. No production readiness claim.
