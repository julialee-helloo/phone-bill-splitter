# Design Reference Notes: Notion Personal Finance Templates

**Source:** [Notion Personal Finance Templates](https://www.notion.com/templates/category/personal-finance)

---

## Overview

Notion's personal finance template category: budget planners, expense trackers, trading journals, investment logs, savings goals. Designed for "managing money smarter" and "financial stability and growth."

---

## Template Categories (Content Patterns)

- **Budgets** — 1,234 templates
- **Investing** — 450 templates
- **Net Worth** — 51 templates
- **Expense Tracker** — 325 templates
- **Taxes** — 31 templates
- **Debt Tracking** — 41 templates

### Relevance to Bill Splitter
- **Expense Tracker** — Closest to bill splitting; emphasizes itemized breakdowns
- **Debt Tracking** — Overlap with "Outstanding" / who owes what
- **Budgets** — Period-based views (monthly) similar to bill-by-month structure

---

## Composable Approach (from FAQs)

> "Build your system from modular parts that can be reconfigured as needs change. Your project management tool, built by you, for you."

### Design Implication
- **Modular sections** — Upload, Review, Send can be distinct blocks
- **Reconfigurable views** — Filter by status, by member, by month
- **Linked data** — Bills ↔ Members ↔ Splits; changes propagate

---

## Template Structure Patterns

- **Linked databases** — Keep related data connected (bills, members, splits)
- **Multiple views** — Board (Kanban), timeline, table, calendar
- **Filterable** — Status, date range, assignee (member)

### For Bill Splitter
- Status as filter: Needs review / Ready to send / Paid
- Month as primary grouping
- Member as secondary dimension (Outstanding view)

---

## Relevance to Design Goals

| Goal | Notion Insight |
|------|----------------|
| **Minimal navigation** | Composable = fewer top-level nav items; content drives structure |
| **Clean financial breakdown** | Expense trackers and debt tracking emphasize clear line items |
| **Workflow clarity** | Templates structure flows (e.g., budget → track → review) |
| **Upload → Review → Send** | Similar to template workflows: input → organize → act |

---

## Notes (Do Not Copy)

- Personal finance templates prioritize **clarity of line items** and **period-based organization**
- Composable = design sections that can be rearranged or hidden
- Consider filter-first navigation (status, month) over deep hierarchy
