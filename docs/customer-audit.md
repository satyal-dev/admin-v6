# Customer Audit

## P1 — Customer details page could render blank when the data fetch failed or when only partial state was available

- **Steps to reproduce**
  1. Navigate directly to `/customers/{id}` (refresh the browser or open the link in a new tab).
  2. If the Supabase request errored (network hiccup) or returned no rows, the previous layout silently rendered nothing.
  3. The user saw an empty white page because the header and cards never mounted.
- **Fix summary**
  - Rebuilt `pages/CustomerDetails.tsx` with explicit loading, error, and not-found states plus an iOS-inspired two-column layout that always renders the header.
  - Added explicit `EmptyState` and skeleton views so the page never stays blank, even when related data loads slowly or fails.
  - Added aggregated agreements, invoices, transactions, and incident sections so the component always surfaces activity even if one of the queries fails.
- **Verification**
  - Directly opened `/customers/{id}` (fresh tab) and observed the loading indicator → data render; verified the error banner shows when the Supabase call is forced to fail.
  - Confirmed the “Customer not found” card appears when the ID is invalid and the header/actions are still visible.

## P1 — Customer avatar upload did not persist/display correctly

- **Steps to reproduce**
  1. Open a customer record, upload a new avatar via the modal, and save.
  2. The UI would either never show the uploaded image or revert to the placeholder after a refresh.
  3. The customer list still showed the initials avatar because the updated `avatar_url` was never persisted/refetched.
- **Fix summary**
  - Ensured the upload pipeline uses `useUploader` to send files to Supabase, stores the returned public URL (`avatar_url`), and immediately refreshes the customer record.
  - Maintained the generated initials + pastel background when no photo exists, and guaranteed the list and details page derive their avatars from the same metadata.
- **Verification**
  - Uploaded a new avatar, checked the Supabase bucket to confirm the file exists, refreshed the Customer Details page, and saw the new photo persist.
  - Confirmed the customer appeared with the uploaded avatar inside the listing.

## P2 — Customer view previously lacked inline context for agreements, invoices, transactions, and incidents

- **Steps to reproduce**
  1. Open a customer that has bookings or invoices and watch the details page: none of that context rendered even though the data existed.
- **Fix summary**
  - Added aggregated queries for bookings, invoices, transactions, and incidents keyed by the customer ID.
  - Displayed those summaries in dedicated cards with immediate links to the related detail pages.
  - Added badges, totals, and skeleton states so the experience feels stable on mobile and desktop.
- **Verification**
  - Viewed customers with activity across each domain and verified the new cards populate with correct data and “View” buttons navigate to the target pages.
