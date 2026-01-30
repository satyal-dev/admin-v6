# UI Redesign Audit

## Routes / Pages Checklist
- [ ] Dashboard
- [ ] Vehicles (list / create / edit / details / media manager)
- [ ] Customers (list / create / edit / details / avatar)
- [ ] Bookings / Agreements (create / issue / details / review / PDF)
- [ ] Invoices (create / list / details / PDF)
- [ ] Transactions (list / details / manual payment / receipt)
- [ ] Incident Reports (portal + admin create + details + media)
- [ ] Notifications (dropdown + list)
- [ ] Settings
- [ ] Auth (sign-in / sign-up / forgot / verify)
- [ ] Global Search & Autocomplete
- [ ] Uploads & Media Lightboxes
- [ ] Date/DateRange Pickers

## Current Issues Observed (to validate on pass-through)
- CSS framework was previously removed; restored Tailwind base so styles render again.
- Need consistent typography scale, spacing, and icon sizing across all pages.
- Over-reliance on borders; cards need calmer surfaces and tighter hierarchy.
- Missing loading/empty/error states in several lists and detail pages.
- Dropdowns and overlays must stay in portals with safe z-index.
- Buttons, badges, and inputs vary in size/weight between pages.

## Planned Remediations
1) Re-standardize primitives (PageContainer, PageHeader, Card, Button, Input, Badge, Table, Empty/Loading/Error states) and apply everywhere.
2) Sidebar/header alignment and spacing pass; ensure consistent focus/hover rings.
3) Replace heavy borders with subtle surfaces; align typography to iOS-inspired scale.
4) Normalize icon usage via `AppIcon` (lucide-react), consistent size/stroke.
5) Sweep overlays (autocomplete, pickers, modals) for clipping and focus.
6) Add or fix loading/empty/error states and mobile list fallbacks for tables.
7) Verify mobile responsiveness and prefers-reduced-motion.

## Verification Plan
- Run `npm run build` (and lint if available) after changes.
- Manual smoke across all routes for layout, focus, overlays, uploads, date pickers, PDFs.
