# Design Reference Notes: Stripe Merchant Dashboard (Matt Ström-Awn)

**Source:** [mattstromawn.com/projects/stripe-dashboard](https://mattstromawn.com/projects/stripe-dashboard/)

---

## Overview

Case study on modernizing Stripe's merchant dashboard: 1.4M+ users, $4B+ revenue. Focus on design system migration, responsiveness, theming, and accessibility.

---

## Design System Principles

### Theming Architecture
- **Design tokens** — All components use tokens for colors, spacing, typography
- **Extensible theming** — Enables light, dark, and custom themes (e.g., "darker mode" for overlays)
- **Embedded Components** — Themed components can be embedded in third-party apps, matching their brand

### Migration Approach
- Templates and AI-powered migration pathways for engineering teams
- Coordinated migration across dozens of teams over two years
- Goal: preserve information architecture and common pattern recognition during migration

---

## Responsiveness

### Key Insight
> "Complex design patterns like tables, filter controls, and modal dialogs had to be adapted to small screens in a way that preserved information architecture and common pattern recognition."

### Implications for Bill Splitter
- **Tables:** "Who owes what," Outstanding table, History table — must adapt to mobile
- **Filter controls:** Status filters (All / Needs review / Ready to send / Paid)
- **Modal dialogs:** Upload bill dialog, member edit
- **Principle:** Meet users where they are — don't just shrink desktop; redesign for each breakpoint

---

## Theming (Light & Dark)

### Dark Mode
- Stripe optimized for light mode first; dark mode was added later
- Focus: "aesthetically pleasing, accessible, and intuitive in all contexts"
- Developer segment drove demand — fintech power users often prefer dark

### Design Token Approach
- Color tokens generated from **WCAG color contrast algorithm**
- Ensures accessibility regardless of theme
- Enables automatic generation of accessible palettes

---

## Accessibility

### Practices
- **WCAG-based color tokens** — Automatic generation for contrast compliance
- **Global accessibility policy** — Organization-wide standards
- **Outcome:** $10M+ in new SaaS partnerships with accessibility-focused customers (within 3 months)

### Takeaways
- Accessibility is a differentiator, not an afterthought
- Color contrast, focus states, and input modes matter for financial data
- Money amounts must remain legible in all themes

---

## Metrics & Outcomes

- **Mobile visits:** Grew sharply after responsive views
- **Experience quality:** Support volume ↓, task success ↑, session length improved
- **Business impact:** New product lines (Embedded Components), new partnerships

---

## Relevance to Design Goals

| Goal | Stripe Insight |
|------|----------------|
| **Clarity of money amounts** | Must work in light and dark; typography and contrast are critical |
| **Clear next action** | Themed CTAs; primary actions stand out in any theme |
| **Readable breakdown of charges** | Tables adapted for mobile — consider card-style rows on small screens |
| **Lightweight, friendly UI** | Responsive = appropriate density per screen size |
| **Upload → Review → Send flow** | Preserve IA and pattern recognition across breakpoints |

---

## Notes (Do Not Copy)

- Design for **any screen size** — not just desktop + mobile
- Consider dark mode if target users include power users / developers
- Tables: explore card-style or stacked layouts on mobile instead of horizontal scroll
- Accessibility: use design tokens for colors; test contrast for money amounts
