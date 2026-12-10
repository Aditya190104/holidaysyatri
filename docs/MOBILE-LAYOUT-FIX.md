# Mobile layout correction

Base: HolidaysYatri-Updated.zip (premium About release). Only src/app/globals.css is modified among source files.

The legacy mobile padding was 14px left / 64px right. The new CSS overrides that asymmetry with 16px on both sides at widths up to 600px and equal responsive padding up to 860px. The fixed global contact rail uses top:50% and translateY(-50%) on these viewport widths; desktop position remains unchanged. Buttons are 44px on small phones and use the existing links and icons. The menu temporarily hides the rail while open so navigation remains usable; native modal dialogs take precedence. Floating buttons can cover a small strip of scrolling content, but no permanent width is reserved for them.

Tests: 35 existing Node tests pass. 27 isolated Chromium layout checks using representative homepage and booking markup with actual project CSS across 9 viewport sizes and all 3 booking layouts passed (no horizontal overflow, unchanged fixed rail coordinates after scroll, centered rail and equal padding on mobile/tablet, correct link targets). These are not end-to-end Next.js/browser tests; dependencies and live deployment were not verified. No actual call or WhatsApp message was sent.

To apply to your Git repo, replace src/app/globals.css with the supplied updated CSS (if based on this release) and commit only that file. Preserve your existing local .env files and database. Verify the Vercel deployment on an actual phone after push.
