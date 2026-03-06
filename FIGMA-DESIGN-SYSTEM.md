# Figma Design System Rules — Phone Bill Splitter

## Stack

- **Framework**: React 19 + TypeScript + Vite
- **UI Library**: MUI v7 (`@mui/material`, `@mui/icons-material`)
- **Styling**: MUI `sx` prop + MUI theme overrides (no CSS Modules, no Styled Components, no Tailwind)
- **Routing**: React Router v7

---

## 1. Design Tokens

All tokens live in `src/theme/designTokens.ts` and are imported by the MUI theme (`src/theme/theme.ts`).

### Colors (`src/theme/designTokens.ts`)

```ts
import { colors } from './theme/designTokens';

// Core surfaces
colors.surface          // '#FFFFFF'
colors.surfaceSubtle    // '#FFFFFF'
colors.surfaceMuted     // '#F6F7F8'
colors.border           // '#E5E7EB'
colors.borderSubtle     // '#F3F4F6'

// Text hierarchy
colors.textPrimary      // '#1A1A1A'
colors.textSecondary    // '#6B7280'
colors.textMuted        // '#9CA3AF'

// Accent (coral)
colors.accent           // '#FF6B6B'
colors.accentHover      // '#E85A5A'
colors.accentMuted      // 'rgba(255, 107, 107, 0.12)'

// Semantic
colors.success          // '#22C55E'
colors.successMuted     // '#F0FDF4'
colors.warning          // '#FCD34D'
colors.warningMuted     // '#FFFBEB'
colors.error            // '#DC2626'
colors.errorMuted       // 'rgba(220, 38, 38, 0.08)'
colors.info             // '#6366F1'
colors.infoMuted        // '#F0F5FF'

// Status badge pills
colors.badgeUnpaidBg    // '#FFFBEB'   text: '#B45309'
colors.badgePartialBg   // '#F0F5FF'   text: '#6366F1'
colors.badgePaidBg      // '#F0FDF4'   text: '#22C55E'
```

**In MUI `sx` prop**, reference palette aliases instead of raw hex:
```tsx
color: 'text.primary'       // colors.textPrimary
color: 'text.secondary'     // colors.textSecondary
color: 'text.disabled'      // colors.textMuted
bgcolor: 'background.paper' // colors.surface
bgcolor: 'background.default' // colors.surfaceSubtle
color: 'primary.main'       // colors.accent (#FF6B6B)
color: 'success.main'       // colors.success
borderColor: 'divider'      // colors.border
```

### Spacing (`src/theme/designTokens.ts`)

MUI theme spacing base = `8px`. Use MUI multipliers in `sx`:

| Token | px  | MUI `sx` |
|-------|-----|----------|
| 1     | 4   | `0.5`    |
| 2     | 8   | `1`      |
| 3     | 12  | `1.5`    |
| 4     | 16  | `2`      |
| 5     | 20  | `2.5`    |
| 6     | 24  | `3`      |
| 8     | 32  | `4`      |
| 10    | 40  | `5`      |
| 12    | 48  | `6`      |
| 16    | 64  | `8`      |

### Border Radius

```ts
import { radius } from './theme/designTokens';
// radius.sm = 12, radius.md = 16, radius.lg = 20
// radius.railActive = 18 (segmented control pill)
// radius.avatar = 20
```

In `sx`: `borderRadius: 1.5` = 12px, `borderRadius: 2` = 16px, `borderRadius: 2.5` = 20px (MUI shape.borderRadius = 12).

### Typography

Two font families:
- **Bricolage Grotesque** — display, titles, amounts, metric values (loaded via Google Fonts in `index.html`)
- **DM Sans** — body, labels, captions, data values

```ts
// Token roles
typography.pageTitle    // Bricolage 32px/700
typography.metricValue  // Bricolage 32px/800
typography.sectionTitle // Bricolage 18px/700
typography.amount       // Bricolage 24px/700
typography.subtitle     // DM Sans 14px/400
typography.body         // DM Sans 15px/400
typography.bodyMedium   // DM Sans 15px/600
typography.label        // DM Sans 13px/500
typography.tableHeader  // DM Sans 12px/600
typography.dataValue    // DM Sans 15px/500
typography.amountSmall  // DM Sans 15px/600
```

MUI variant mapping:
- `h4` → metricValue (Bricolage 32/800)
- `h5` → sectionTitle (Bricolage 18/700)
- `h6` → DM Sans 18/600
- `subtitle1` → subtitle (DM Sans 14/400)
- `body1` → body (DM Sans 15/400)
- `body2` → DM Sans 15/400 / textSecondary
- `caption` → label (DM Sans 13/500 / textMuted)

---

## 2. Component Library

### Primitive UI Components (`src/ui/`)

All primitives are exported from `src/ui/index.ts`:

```ts
import { PageHeader, SummaryCard, DataCard, StatusBadge, DataRow, PaymentActionIcons } from '@/ui';
```

#### `PageHeader`
```tsx
<PageHeader
  title="Outstanding Bills"
  subtitle="2 unpaid bills"
  action={<Button>Upload</Button>}
/>
// Stack row on sm+, column on xs. Title: Bricolage 32/700, Subtitle: DM Sans 15/400
```

#### `SummaryCard`
```tsx
<SummaryCard primary="$84.50" primaryLabel="Total outstanding" variant="default" />
<SummaryCard primary="All caught up" variant="success" />
// Card: surfaceMuted bg, no shadow, no border, radius=lg (20px)
// Primary: Bricolage 32/800, Label: DM Sans 14/400
```

#### `DataCard`
```tsx
<DataCard title="Bill Breakdown">
  {/* children */}
</DataCard>
// Card: surfaceMuted bg, no border, radius=lg, padding=24
// Title: Bricolage 18/700
```

#### `StatusBadge`
```tsx
<StatusBadge status="unpaid" />       // amber pill
<StatusBadge status="partially_paid" /> // indigo pill
<StatusBadge status="paid" />           // green pill
// DM Sans 12/600, borderRadius=12, px=12, py=4
```

#### `DataRow`
```tsx
<DataRow label="Data Used" value="4.2 GB" />
<DataRow label="Total" value="$28.50" primary />
// Label: DM Sans 13/500 / textSecondary
// Value default: DM Sans 15/500 / textPrimary
// Value primary: Bricolage 20/700 / textPrimary
```

### Layout Components (`src/components/`)

#### `AppShell`
- Sticky `AppBar` with app title + Tabs navigation
- `Container maxWidth="md"` with `py: 5, px: { xs: 2, sm: 3 }`
- Bottom tab bar: Home, Outstanding, Paid, Settings
- Icons: `@mui/icons-material` (Outlined variant)

---

## 3. Styling Approach

- **All styles via MUI `sx` prop** — no separate CSS files beyond `src/index.css` (only sets `margin: 0; min-height: 100%`).
- **No CSS Modules, no Styled Components, no Tailwind.**
- **MUI theme overrides** in `src/theme/theme.ts` handle global defaults for MuiCard, MuiButton, MuiChip, MuiDialog, MuiTable, MuiToggleButton, etc.
- Always use theme palette aliases (`text.primary`, `primary.main`) in `sx` rather than hardcoded hex values, except when using `colors.*` tokens from `designTokens.ts` directly.

### Card pattern
```tsx
<Card variant="outlined" sx={{ borderRadius: 2, border: 'none' }}>
  <CardContent sx={{ py: 3, px: 3, '&:last-child': { pb: 3 } }}>
    {/* content */}
  </CardContent>
</Card>
```

### Button pattern
```tsx
// Primary CTA
<Button variant="contained" color="primary">Action</Button>
// Subtle
<Button variant="outlined">Cancel</Button>
// Ghost
<Button variant="text">Skip</Button>
// All buttons: no elevation, no text-transform, rounded (radius.lg = 20px), fontWeight 600
```

### Badge/chip pattern
```tsx
<Chip label="Paid" color="success" size="small" />
<Chip label="Unpaid" color="warning" size="small" />
// Filled bg, no border, borderRadius=12, 12px/600
```

---

## 4. Icons

- Source: `@mui/icons-material`
- Convention: **Outlined** variants preferred (e.g. `HomeOutlinedIcon`, `ReceiptLongOutlinedIcon`)
- Size in nav: `fontSize: 20`
- Size in actions/buttons: `fontSize: 18`

```tsx
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
```

---

## 5. Responsive Design

- Mobile-first (`xs` breakpoint = 390px target, `sm` = 600px)
- Max content width: `Container maxWidth="md"` (900px)
- Responsive `Stack` directions: `direction={{ xs: 'column', sm: 'row' }}`
- Responsive padding: `px: { xs: 2, sm: 3 }`

---

## 6. Project Structure

```
src/
  theme/
    designTokens.ts   # Raw token values (colors, spacing, radius, typography)
    theme.ts          # MUI theme (maps tokens → MUI palette + component overrides)
  ui/                 # Shared primitive components
    PageHeader.tsx
    SummaryCard.tsx
    DataCard.tsx
    StatusBadge.tsx
    DataRow.tsx
    PaymentActionIcons.tsx
    SegmentedFilter.tsx
    StatusDot.tsx
    index.ts          # Re-exports all ui primitives
  components/         # App-level layout components
    AppShell.tsx
    LineMappingDialog.tsx
  pages/              # Route-level page components
    HomePage.tsx
    BillDetailPage.tsx
    OutstandingPage.tsx
    PaidPage.tsx
    PaidPage.tsx
    SettingsPage.tsx
    UploadPage.tsx
    MembersPage.tsx
    MetricsPage.tsx
    AccumulatedDebtPage.tsx
    MonthlyBillsPage.tsx
  context/
    AppState.tsx      # Global state provider (bills, members)
  services/           # Business logic (parsing, calculation, storage)
  types/
    billing.ts        # All TypeScript interfaces (Member, BillRecord, BillSplit, etc.)
  data/
    defaultMembers.ts
```

---

## 7. When Implementing Figma Designs

1. **Map Figma colors → `colors.*` tokens** from `designTokens.ts`, or use MUI palette aliases in `sx`.
2. **Map Figma text styles → typography tokens** — Bricolage Grotesque = display/metric/title roles; DM Sans = body/label/data roles.
3. **Use existing UI primitives** (`PageHeader`, `DataCard`, `SummaryCard`, `StatusBadge`, `DataRow`) before building new components.
4. **Spacing**: convert px values to MUI `sx` multiples (divide by 8) or match against `spacing` token map.
5. **Icons**: find nearest `@mui/icons-material` Outlined icon; don't add icon SVGs as separate files.
6. **No new CSS files** — use `sx` prop exclusively.
7. **Chips/badges**: use `<Chip>` with `color="success|warning|primary|default"` to match semantic badge tokens.
8. **Cards**: always `border: 'none'`, `bgcolor: 'background.paper'` or `surfaceMuted`, `borderRadius: 2` (16px) or `2.5` (20px), no box shadow.
