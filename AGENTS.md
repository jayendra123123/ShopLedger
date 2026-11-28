# Stack
- Node.js CommonJS application using Express 4 and body-parser.
- Browser UI is static HTML, CSS, and JavaScript in `public/`.
- Application records are read from and written to `data/db.json` by `lib/store.js`.

# Module map
- `routes/products.js` — product listing and active coupons.
- `routes/orders.js` — order listing, creation, retrieval, and cancellation.
- `routes/customers.js` — customer directory and Khata settlements.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export.
- `lib/coupons.js` — coupon normalization, validation, discount calculation, and listing.
- `lib/dates.js` — current date, normalized date keys, and fiscal year.
- `lib/inventory.js` — product lookup, sellable stock, checks, stock changes, and summary.
- `lib/invoice.js` — invoice figures and printable HTML rendering.
- `lib/ledger.js` — customer balances, Khata charges/reversals, and settlements.
- `lib/orders.js` — order creation, lookup, cancellation, and filtered listing.
- `lib/pricing.js` — subtotal, discount delegation, and checkout totals.
- `lib/reports.js` — dashboard summary and GST reconciliation.
- `lib/store.js` — JSON database read/write and audit log updates.
- `lib/tax.js` — GST rate resolution and CGST/SGST split.

# Commands
- Start the app: `npm start` (runs `node server.js`).
- Run tests: `node --test` (Node.js built-in test runner).

# Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

# Current ticket
- Invoice total and GST breakdown do not match what the customer was billed.
- Allowed files: `lib/invoice.js`; `lib/tax.js` only if truly needed.
