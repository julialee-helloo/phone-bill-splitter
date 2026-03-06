# Design System Overhaul — Summary

## Goal

Transform the app from a generic admin/dashboard look into a polished consumer-fintech workflow UI:
**Upload bill → Review split → Send requests → Track unpaid**

Target feel: modern, simple, light, slightly friendly, high trust, data-clear — not enterprise dashboard or telecom portal.

---

## Phase 1 — Design System

### 1) Color System

| Token | Value | Usage |
|-------|-------|-------|
| **Surfaces** | | |
| surface | `#ffffff` | Cards, dialogs |
| surfaceSubtle | `#f8fafc` | Page background |
| surfaceMuted | `#f1f5f9` | Filter backgrounds, hover |
| border | `#e2e8f0` | Card borders, dividers |
| **Text** | | |
| textPrimary | `#0f172a` | Headings, body |
| textSecondary | `#475569` | Labels, metadata |
| textMuted | `#94a3b8` | Captions |
| **Accent** | | |
| accent | `#4f46e5` | Primary actions, links |
| accentMuted | `#eef2ff` | Selected states |
| **Semantic** | | |
| success | `#059669` | Paid only |
| warning | `#b45309` | Outstanding, needs attention |
| error | `#dc2626` | Destructive only |

- One primary accent (indigo)
- Semantic colors used sparingly
- Removed loud orange pills and multi-color competition

### 2) Typography

- **Page title:** 24px, semibold (600)
- **Section title:** 18px, medium (500)
- **Card title:** 16px, medium
- **Body:** 15px, regular, line-height 1.5
- **Metadata:** 13px, secondary color
- **Amounts:** 20px for primary totals, 15px for secondary
- Fewer bold elements; totals prominent, metadata lighter

### 3) Spacing

- Scale: 4, 8, 12, 16, 24, 32, 40, 48, 64
- Card padding: 24px
- Page gutters: 16px (mobile), 24px (desktop)
- Max content width: `md` (960px)

### 4) Shape + Elevation

- Cards: 16px radius, 1px border, no shadow
- Buttons: 12px radius
- Chips: 8px radius
- Soft borders, no harsh outlines

### 5) Component Rules

- **Buttons:** Primary solid, secondary text/outlined; clear hierarchy
- **Status:** `StatusDot` — subtle dot + text, not loud chips
- **Filters:** `SegmentedFilter` — clean segmented control
- **Tables:** More padding, subtle dividers, right-aligned numeric columns
- **Icons:** 18–20px, supporting only

---

## Phase 2 — App Shell

- Cleaner top nav: white background, subtle bottom border
- Tighter layout: max-width `md`, consistent padding
- Tabs: full-width, minimal indicator
- Back button: text style, not outlined
- Notification badge: small, on Outstanding tab only when relevant

---

## Phase 3 — Screens Rebuilt

### Review

- `PageHeader` with title, subtitle, primary CTA (Upload bill)
- Outstanding banner: subtle amber background, no icon clutter
- `SegmentedFilter` for status (All, Ready to send, Needs review, Paid)
- Bill rows: `BillRow` — month, amount, `StatusDot`, metadata; delete on hover
- Empty state: centered, friendly copy

### Month Review

- Bill summary: prominent total (h4), `DataRow` grid for breakdown
- `StatusDot` + outstanding amount in header
- Who owes what: table with right-aligned amounts; Venmo as primary button, Copy as text
- Copy all links: primary CTA with total
- Delete: text button, not outlined
- Overage / Special sections: clear section titles, cleaner tables

### Outstanding

- `PageHeader` with subtitle
- Total outstanding: subtle warning card
- Table: member, amounts right-aligned; expand for unpaid months
- "Open bill" as inline text link, not chip
- Empty state: friendly reassurance

### History

- `PageHeader` with `SegmentedFilter` in action slot
- Table: month, total, outstanding, special, status, updated
- `StatusDot` instead of colored chips
- Removed "Open" button; row click navigates
- Cleaner row hierarchy

---

## Shared Components

| Component | Purpose |
|-----------|---------|
| `PageHeader` | Page title, optional subtitle, optional action (CTA or filter) |
| `SegmentedFilter` | Status filter pills with optional badge |
| `DataRow` | Label-value pair for breakdowns |
| `StatusDot` | Subtle status (dot + text) — paid, needs_review, ready, neutral |

---

## Theme / Token Changes

- **`src/theme/designTokens.ts`** — Color, spacing, radius, typography tokens
- **`src/theme/theme.ts`** — MUI theme with:
  - Palette overrides (primary indigo, semantic colors)
  - Card, Button, Chip, Table, Dialog, ToggleButton, etc.
  - Typography scale
  - Component-specific overrides

---

## Anti-Patterns Removed

- Random bright orange chips
- Multiple loud status pills per row
- Too many outlined controls
- Weak default MUI styling
- Inconsistent spacing
- Generic admin dashboard aesthetic
- Competing borders and boxes

---

## Files Changed

- **New:** `src/theme/designTokens.ts`, `src/theme/theme.ts`
- **New:** `src/ui/PageHeader.tsx`, `SegmentedFilter.tsx`, `DataRow.tsx`, `StatusDot.tsx`, `index.ts`
- **Updated:** `src/main.tsx` — use `appTheme`
- **Updated:** `src/components/AppShell.tsx` — rebuilt
- **Updated:** `src/pages/ReviewPage.tsx` — rebuilt
- **Updated:** `src/pages/MonthReviewPage.tsx` — rebuilt
- **Updated:** `src/pages/UnpaidPage.tsx` — rebuilt
- **Updated:** `src/pages/HistoryPage.tsx` — rebuilt
- **Updated:** `src/pages/SettingsPage.tsx` — PageHeader
- **Updated:** `src/components/UploadBillDialog.tsx` — SummaryItem styling
