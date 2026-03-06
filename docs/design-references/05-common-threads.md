# Common Threads Across Competitors

Synthesis of design principles, patterns, and practices that appeared across multiple references (Terra, Stripe, Notion, Cactus Practice, Furever, Highlight, Rainbow, Rocket Money, banking apps).

---

## 1. Money Amount Clarity (Universal)

**Seen in:** Cactus Practice, Furever, Payouts, Rainbow, Highlight, Banking app, Crypto app

| Principle | Implementation |
|-----------|----------------|
| **Size & weight** | Primary amounts: large, bold; secondary amounts: medium; meta (dates, labels): smaller |
| **Alignment** | Right-align all monetary values for scannability |
| **Currency** | Always include currency (USD, EUR, SGD) or symbol ($) |
| **Format** | Consistent: "$972.46 USD", "$13.3k", "$41.60 USD" |
| **Contrast** | Must remain legible in light and dark themes (Stripe) |

---

## 2. Primary CTA Dominance (Universal)

**Seen in:** Terra, Cactus Practice, Stripe, Furever, Rainbow, Rocket Money, Highlight, Crypto app, Banking app

| Principle | Implementation |
|-----------|----------------|
| **Visual distinction** | Solid fill for primary; outline or muted for secondary |
| **Semantic color** | One accent color for primary actions (purple, green, blue, pink-red) |
| **Placement** | Primary CTA visible without scrolling; at top on mobile |
| **Label clarity** | Action + outcome when relevant (e.g., "PROCEED • TOTAL $45.00") |
| **Single focus** | 1–2 primary CTAs per screen on mobile; avoid competing actions |

---

## 3. Card Layout (Universal)

**Seen in:** Cactus Practice, Furever, Rocket Money, Highlight, Banking app, Payouts

| Principle | Implementation |
|-----------|----------------|
| **Shape** | Rounded corners (8–16px typical) |
| **Separation** | Subtle shadow or border; distinct from background |
| **Structure** | Icon + label + value + (optional) action |
| **Spacing** | Generous padding (16–24px); ample margin between cards |
| **Density** | One primary idea per card; avoid cramming |

---

## 4. Data Table Design (Universal)

**Seen in:** Cactus Practice, Furever, Payouts, Rainbow, Crypto app, Stripe

| Principle | Implementation |
|-----------|----------------|
| **Headers** | Clear, distinct column headers |
| **Alignment** | Amounts right; text left |
| **Status** | Badges for state (Paid, Disputed, Pending, Needs review) |
| **Rows** | Separation via lines or padding; consistent row height |
| **Mobile** | Card-style or stacked rows instead of horizontal scroll (Stripe) |
| **Pagination** | When needed: "Viewing 1–10 of 19", Previous/Next |

---

## 5. Workflow Clarity (Universal)

**Seen in:** Cactus Practice, Stripe, Notion, Payouts, Rocket Money, Furever

| Principle | Implementation |
|-----------|----------------|
| **Progress** | Timeline or step indicators for multi-step flows (e.g., expected → in transit → initiated) |
| **Status filters** | Pills/tabs: All, Needs review, Ready to send, Paid |
| **Notification badges** | Count or badge for "needs attention" (e.g., "3 new payments have not been reviewed") |
| **Primary action visible** | CTA for next step always in view |
| **Preserve patterns** | Same mental model across breakpoints (Stripe) |

---

## 6. Readable Breakdown of Charges (Universal)

**Seen in:** Rainbow, Payouts, Furever, Cactus Practice, Notion

| Principle | Implementation |
|-----------|----------------|
| **Label-value pairs** | Label left, amount right; consistent alignment |
| **Summary first** | Top-line total or statement ("45 USD is all you pay, fees included") |
| **Itemized below** | Line items with clear labels (Ramp fee, Network fee, Total) |
| **Transparency** | No hidden costs; explicit totals before confirmation |
| **Variable amounts** | Use lighter/smaller font for "as low as" or estimates |

---

## 7. Consumer Fintech Aesthetic (Universal)

**Seen in:** Furever, Highlight, Rocket Money, Rainbow, Cactus Practice, Banking app

| Principle | Implementation |
|-----------|----------------|
| **One accent** | Single primary brand color (purple, green, blue, pink-red) |
| **Status colors** | Green = success/positive; red = failure/negative; gray = neutral |
| **Playful touches** | Gradients, illustrations, friendly copy, subtle brand elements (e.g., paw prints) |
| **Modern base** | Sans-serif, clean lines, ample white space |
| **Balance** | Professional data display + approachable personality |

---

## 8. Minimal Navigation (Universal)

**Seen in:** Notion, Cactus Practice, Furever, Stripe, Rocket Money, Banking app

| Principle | Implementation |
|-----------|----------------|
| **Few top-level items** | 4–6 main destinations (Review, Outstanding, History, Settings) |
| **Content-driven** | Structure follows workflow, not org chart |
| **Filter-first** | Status, month, member as filters over deep hierarchy |
| **Mobile** | Hamburger or bottom nav; collapse sidebar |
| **Composable** | Modular sections; avoid nested menus |

---

## 9. Responsive Adaptation (Stripe, Cactus, Rocket Money, Highlight)

| Principle | Implementation |
|-----------|----------------|
| **Adapt, don't shrink** | Redesign tables, filters, modals for each breakpoint |
| **Preserve IA** | Same information architecture; different layout |
| **Pattern recognition** | Users should recognize flows across devices |
| **Mobile priority** | 1–2 CTAs; stacked cards; condensed data |

---

## 10. Design System Foundation (Terra, Stripe)

| Principle | Implementation |
|-----------|----------------|
| **Foundation-first** | Typography, color, spacing before components |
| **Design tokens** | Colors, spacing, typography as tokens for consistency and theming |
| **Semantic roles** | Primary, secondary, destructive for actions |
| **Accessibility** | WCAG contrast; tokens support multiple themes |
| **Patterns over one-offs** | Document recurring solutions (e.g., financial breakdown) |

---

## 11. Empty States (Rocket Money, Highlight)

| Principle | Implementation |
|-----------|----------------|
| **Friendly copy** | "You can relax, you have nothing else due within the next 7 days" |
| **Illustrations** | Simple, on-brand imagery |
| **Reassurance** | Reduce anxiety; don't leave blank |
| **Next action** | Optional CTA when relevant |

---

## 12. Transparency & Trust (Rainbow, Payouts)

| Principle | Implementation |
|-----------|----------------|
| **Total before action** | Show final amount on CTA or immediately above |
| **No surprises** | "Fees included" or explicit fee breakdown |
| **Expandable detail** | Allow drill-down without cluttering default view |
| **Info icons** | For variable or complex items (e.g., network fee) |

---

## Summary: Principles That Showed Up Everywhere

1. **Money amounts** — Large, bold, right-aligned, with currency
2. **Primary CTA** — One clear next action, visually dominant
3. **Cards** — Rounded, padded, icon + label + value structure
4. **Tables** — Clear headers, right-aligned amounts, status badges
5. **Workflow** — Progress indicators, status filters, notification badges
6. **Breakdown** — Summary + itemized; label left, amount right
7. **Aesthetic** — One accent, semantic status colors, playful but professional
8. **Navigation** — Minimal, filter-first, content-driven
9. **Responsive** — Adapt patterns; preserve IA across breakpoints
10. **Transparency** — Totals visible; no hidden costs
