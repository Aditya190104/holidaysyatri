# V Cabs — frontend prototype

Open `index.html` in Chrome, Edge or Firefox. No dependencies or internet access required. For local development, open this folder in VS Code and run Live Server or `python -m http.server 8000`.

## Implemented
- Responsive homepage and navigation
- Cab, hotel and tour enquiry tabs with date validation
- Three illustrative fleet listings, hotel concepts and destinations
- Quote enquiry modal with input validation
- Browser-local demo enquiry history and deletion
- Original inline SVG travel and vehicle illustrations

## Demo limitations
This is not a live reservation system. Listings, prices and hotel names are examples. No booking is confirmed, no enquiry is transmitted, and no payment is taken. Use dummy contact information: demo enquiries are stored in localStorage in the current browser. Do not use this storage for real customer information.

## Before production
Confirm client branding, actual cab fleet and rates, hotel inventory and partnerships, tour packages, contact details and policies. Connect forms to a secure backend and database, implement authenticated admin controls, secure hosting/HTTPS, privacy and deletion workflows, spam protection, server-side validation, notifications and booking status management. Add payment gateway only if required by client; verify payment via server-side webhooks. Replace sample illustrations/listings with licensed client-approved content. Register and configure the domain and test all flows on real devices.
