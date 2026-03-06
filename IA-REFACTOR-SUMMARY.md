# IA + UX Refactor Summary

## Routes Changed

| Old | New |
|-----|-----|
| `/` → redirect to `/review` | `/` → redirect to `/home` |
| `/review` | **Removed** |
| `/unpaid` | `/outstanding` |
| `/history` | `/paid` |
| `/bills/:billId` (MonthReviewPage) | `/bills/:billId` (BillDetailPage) |
| `/settings` | `/settings` |

**New route structure:**
- `/home` — Upload-first home
- `/outstanding` — Unpaid + partially paid bills
- `/paid` — Fully paid bills
- `/settings` — Members (view/edit)
- `/bills/:billId` — Bill detail (canonical bill view)

## Shared Components Created

| Component | Purpose |
|-----------|---------|
| **PageHeader** | Title, optional subtitle, optional primary action (right-aligned) |
| **SummaryCard** | Key figures — large primary number, optional label, optional children |
| **DataCard** | Section wrapper for tables/lists — optional title, consistent padding |
| **StatusBadge** | Payment state only: `unpaid`, `partially_paid`, `paid` — restrained styling |

## Status Logic

**Status model (unchanged from analytics):**
- `unpaid` — No members marked paid, outstanding > 0
- `partially_paid` — Some members paid, outstanding > 0
- `paid` — All members paid OR outstanding == 0

**Usage:**
- **Outstanding page:** `getOutstandingBills()` — unpaid + partially_paid
- **Paid page:** `getPaidBills()` — paid only

**Analytics helpers added:**
- `getOutstandingBills(bills)` — for Outstanding tab
- `getPaidBills(bills)` — for Paid tab

## Removed

- Copy link, Copy all links, Copy everybody's Venmo
- "Review" as a top-level destination
- "History" (replaced by Paid)
- Loud global "outstanding across all months" banners (kept subtle on Home and Outstanding only)
- SegmentedFilter, StatusDot (replaced by StatusBadge)

## How to Test the New Flow

1. **Open app** → Lands on Home
2. **Upload a bill** → Click "Upload bill" or drag & drop PDF onto the hero zone
3. **After upload** → Navigates to `/bills/:id` (Bill Detail)
4. **Bill appears in Outstanding or Paid** → Based on payment state (unpaid/partially_paid → Outstanding; paid → Paid)
5. **Open Venmo** → Shown only for members with Venmo handles
6. **Members without Venmo** → Show "No Venmo" (links to Settings); can still be marked paid via toggle
7. **Fully paid bills** → Move to Paid tab
8. **Clicking a bill** → From Home, Outstanding, or Paid → Always opens `/bills/:id`

## Screen-by-Screen

### Home
- Upload hero (~40vh) with drag & drop + "Upload bill" button
- SummaryCard for total outstanding (when > 0)
- "Continue latest bill" card (when bills exist)
- Recent bills (max 3) with StatusBadge, outstanding amount, "Open bill" link

### Bill Detail
- PageHeader: billing period, Delete action
- SummaryCard: bill total, status badge, outstanding, breakdown (period, data, overage, special)
- DataCard "Who owes what": Member, Base, Special, Overage, Total, Paid toggle, Action (Open Venmo or "No Venmo")
- DataCard "Overage detail": Expandable when overage > 0
- DataCard "Special charges": Only when special charges exist
- "Mark bill paid" when not all paid

### Outstanding
- PageHeader
- SummaryCard for total outstanding (when > 0)
- DataCard "By member": table with expand to see unpaid months, "Open bill" per month

### Paid
- PageHeader
- DataCard "Paid bills": table, click row → bill detail

### Settings
- PageHeader with "Edit" action
- Default: view mode — DataCard with members table (read-only)
- Edit mode: form fields for name, phone, Venmo handle (optional); Save / Cancel
