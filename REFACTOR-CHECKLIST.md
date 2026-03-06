# Phone Bill Splitter – IA Refactor Checklist

## What changed

### Routes (react-router-dom)
- **/** → redirects to `/review`
- **/review** – Review home (default landing)
- **/bills/:billId** – Month Review (single bill)
- **/unpaid** – Outstanding balances by member
- **/history** – All months, filterable by status
- **/settings** – Member management (name, phone, Venmo handle)

### Removed top-level destinations
- Upload (replaced by “Upload bill” button + dialog on Review)
- Monthly Bills (replaced by Review + History)
- Debt (replaced by Outstanding)
- Metrics (removed/hidden)
- Members (moved into Settings)

### New components
- **AppShell** – Top nav: Review, Outstanding, History, Settings; back button on bill detail
- **UploadBillDialog** – Modal on Review for PDF upload + line mapping; on save, navigates to `/bills/:id`
- **ReviewPage** – Groups bills by status (Needs review / Ready to send / Completed); primary “Upload bill” CTA
- **MonthReviewPage** – Month detail: header + status, “Who owes what” (mark paid, Open Venmo, Copy link), split breakdown, “Approve & generate requests”, “Mark bill paid”
- **UnpaidPage** – Table: Member | Total owed | Paid | Outstanding | Unpaid months; expand row to see months + “Open bill”
- **HistoryPage** – All months table with status filter; row click → Month Review
- **SettingsPage** – Member roster: name, phone, Venmo handle; Save / Reset defaults

### New / updated data
- **BillRecord.status** (optional): `pending_review` | `approved` | `paid`. New bills get `pending_review`. Legacy bills migrated on load (all splits paid → `paid`, else `pending_review`).
- **BillSplit**: optional **markedPaidAt**, **markedPaidBy** (set when toggling “Mark paid”).
- **Member**: optional **venmoHandle** (e.g. `@username`) for Venmo request links.
- **Storage**: bills key `phone_bill_splitter_bills_v2`; on first load, reads v1 if v2 empty, migrates status, saves to v2.

### Logic unchanged
- PDF parsing (`attParser`), split calculation (`calculateSplit`, `billBuilder`), analytics (`groupBillsByMonth`, `getMemberDebtSummaries`) and stored bill shape (except optional `status` and split `markedPaidAt`/`markedPaidBy`) are unchanged.

---

## How to test the happy path

1. **Upload PDF**  
   Go to Review → “Upload bill” → choose PDF → map lines → “Save & review”.  
   You should be routed to **Month Review** for that bill.

2. **Approve & generate requests**  
   On Month Review, click “Approve & generate requests”.  
   Status should become “Ready to send”; “Who owes what” shows Open Venmo / Copy link (if Venmo handle is set in Settings) and “Copy all links”.

3. **Open Venmo / copy text**  
   Use “Open Venmo” or “Copy link” per member; or “Copy all links”.  
   Venmo URLs should have amount and note prefilled.

4. **Mark paid**  
   Use “Mark member paid” (switch) per member, or “Mark bill paid” for the whole month.  
   When all members are paid, bill status becomes “Paid”.

5. **Verify Unpaid totals**  
   Go to **Outstanding**.  
   Total outstanding and per-member balances should reflect only unpaid splits; expanding a member shows unpaid months and “Open bill” to Month Review.

---

## Optional manual checks

- **History**: Filter by status (All / Needs review / Ready to send / Paid); open a row and confirm it goes to Month Review.
- **Settings**: Edit name, phone, Venmo handle; Save. Confirm Venmo links on Month Review use the new handle.
- **Back / nav**: From Month Review, “Back to Review” returns to `/review`. Tabs switch between Review, Outstanding, History, Settings.

---

## How to test (Upload → Month Review, overage, Venmo)

1. **Upload and route**  
   Review → “Upload bill” → choose a PDF. If all lines auto-match, you see a short summary and “Upload”. Click **Upload** → you are taken to **Month Review** for that bill (no mapping step).  
   If any line is unassigned or duplicated, you see a “Needs mapping” banner and the mapping table; fix assignments, then click **Upload** → same route to Month Review.

2. **Month Review – Bill summary**  
   On Month Review, the top card shows: Bill total, Billing period, Included data allowance (GB), Total data used (GB), Overage GB, Overage rate, Overage total, and Special charges total (if any). Confirm values match the bill.

3. **Month Review – Overage detail**  
   The “Overage detail” section shows: Included vs Used vs Overage (plan numbers) and a table: Member | Data used (GB) | Overage responsibility (GB) | Overage $ | Notes. Overage $ and allocation should match “Who owes what” overage portion (same calculation).

4. **Venmo and mark paid**  
   In “Who owes what”, for members with a Venmo handle (set in Settings): “Open Venmo” and “Copy link” appear. For members without: “Missing Venmo” chip links to Settings. Use “Copy all links” when approved. Toggle “Paid” per member or “Mark bill paid” for the month; confirm status and Outstanding update.
