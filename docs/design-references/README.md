# Design Reference Notes

Notes from design references for the Phone Bill Splitter app. **Do not copy UI exactly** — use these to guide decisions.

---

## Design Goals

- **Upload → Review → Send Venmo** flow
- Minimal navigation
- Clean financial breakdown
- Playful but modern fintech feel

## Priorities

1. Clarity of money amounts
2. Clear next action
3. Readable breakdown of charges
4. Lightweight, friendly UI

## Influences

Splitwise, Ramp, Venmo, Rocket Money, Stripe Dashboard

---

## Reference Files

| File | Source | Focus |
|------|--------|-------|
| [01-terra-design-system.md](./01-terra-design-system.md) | [Terra (VTS)](https://terra.vts.com/) | Design system structure, CTA colors, components |
| [02-stripe-dashboard-mattstromawn.md](./02-stripe-dashboard-mattstromawn.md) | [Matt Ström-Awn](https://mattstromawn.com/projects/stripe-dashboard/) | Responsiveness, theming, accessibility |
| [03-notion-personal-finance.md](./03-notion-personal-finance.md) | [Notion Templates](https://www.notion.com/templates/category/personal-finance) | Composable structure, finance template patterns |
| [04-screenshot-references.md](./04-screenshot-references.md) | Cactus Practice, Furever, Highlight, Rainbow, etc. | Visual hierarchy, cards, tables, color, typography |
| [05-common-threads.md](./05-common-threads.md) | Synthesis across all references | Shared principles, patterns, practices |

---

## Quick Reference: Patterns to Apply

- **Visual hierarchy:** Large bold for amounts, right-align money
- **Card layout:** Rounded corners, icon + label + value + action
- **Data tables:** Clear headers, status badges, right-aligned amounts
- **Workflow clarity:** Timeline/progress, status filters, primary CTA visible
- **Fintech aesthetic:** One accent color, semantic status colors, ample white space
