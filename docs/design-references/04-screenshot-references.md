# Design Reference Notes: Screenshot References

**Sources:** Cactus Practice, Stripe-like dashboards, Furever, Highlight, Rainbow, Rocket Money, mobile fintech apps

---

## Reference 1: Cactus Practice (Dark Theme Dashboard)

### Layout & Structure
- **Top nav:** Brand left, main nav center-left (Home, Payments, Balances, Customers, Products, Reports, Connect, More)
- **Global search** center, utility actions right (Create, help, settings, Developers, Test mode)
- **Main content:** Product table + nested detail panels (Overview, Logs, Event destinations, Shell, Inspector)
- **Right sidebar:** Contextual details, primary/secondary actions, tabs, recent events

### Visual Hierarchy
- Large bold "Products" title
- Primary actions: purple "+ Add product", "Send test events"
- Active nav/tabs: purple highlight
- Status: green checkmarks (success), red X (failure)

### Color
- **Background:** Deep charcoal (#1E1E1E)
- **Accent:** Purple for CTAs, active states, graph lines
- **Status:** Green (success), red (failure)
- **Text:** White/light gray on dark

### Data Table
- Columns: Name, Price, Created, Updated, actions
- Prices: "$972.46 USD", "$597.57 USD/month" — clear formatting
- Icons precede names for status

### Takeaways
- **Clarity of money amounts:** Right-align, include currency, bold
- **Clear next action:** Purple solid buttons for primary actions
- **Workflow clarity:** Tabs + sub-tabs + status indicators (error rate, success/fail)
- **Card layout:** Panels with subtle dark-gray separation

---

## Reference 2: Cactus Practice / Stripe (Responsive — Desktop, Tablet, Mobile)

### Desktop
- Left sidebar: Home, Payments, Balances, Customers, More + Pinned/Recent
- Main: "Today", "Your overview" cards; line graphs (Gross volume, Net volume)
- Key metrics: Large "$12,198.72", "$19,257.51"

### Tablet
- Sidebar collapsed or hamburger
- Notification: "3 new payments have not been reviewed" (light blue, pill badge)
- Invoices table: amount, date, entity, actions (Draft, Open)

### Mobile
- Hamburger, branding, icons (notifications, search, +)
- **Primary CTAs:** "Request money" (purple), "Move money" (white/gray border)
- Condensed data, single-day focus
- Line graph adapted to narrow width

### Takeaways
- **Responsive:** Simplify nav, stack cards, prioritize 1–2 CTAs on mobile
- **Notification pattern:** Badge + message for "needs review" — maps to bill status
- **Clear next action:** Primary CTA prominent at top on mobile

---

## Reference 3: Furever (Light Theme, Pet Fintech)

### Layout
- Left sidebar: Home, Pets, Payments, Payouts, My account
- Main: Summary cards (Month-to-date, Customers) + Recent payments table

### Visual Hierarchy
- **Primary metrics:** Large "$13.3k", "424" in summary cards
- **Active nav:** Light green bg, darker green icon/text
- **Amount column:** Right-aligned, bold, with currency (USD, EUR, SGD)

### Color
- **Brand:** Vibrant green (logo, active nav, Paid badge, graphs)
- **Neutral:** White cards, light gray backgrounds
- **Playful:** Faint pastel paw prints in background
- **Status:** Green (Paid), gray (Disputed)

### Data Table
- Headers: Date, Status, From, Amount
- Status badges: "Paid" (green), "Disputed" (gray)
- Pagination: "Viewing 1-10 of 19", Previous/Next

### Takeaways
- **Playful but modern:** Brand personality (paw prints) + clean data
- **Clarity of money amounts:** Right-align, bold, currency codes
- **Readable breakdown:** Status badges, clear columns
- **Lightweight UI:** White space, simple icons

---

## Reference 4: Payouts Detail (Light Theme)

### Layout
- Breadcrumb: "Payouts"
- Main amount: "$41.60 USD" large, bold
- Status: Green "Paid" badge
- Sections: Account details, Summary, Timeline, Transactions

### Summary Table
- Two-column: Count, Gross
- Rows: Charges, Refunds, Adjustments, Fees

### Timeline
- Vertical line with circular nodes: expected → in transit → initiated
- Strong **workflow clarity** pattern

### Transactions List
- Type, description, date, gross amount
- Clean list format for "readable breakdown of charges"

### Takeaways
- **Timeline for status:** Use for bill flow (Uploaded → Reviewing → Approved → Sent)
- **Summary table:** Compact 2-col for totals
- **Expandable sections:** Arrow for Account details

---

## Reference 5: Mobile — Rocket Money / Similar (Dashboard, Transaction Detail, Recurring)

### Dashboard
- **Header:** Pink/red gradient, date, settings, notifications (badge)
- **UPCOMING:** Cards for Adobe, HOPE FOR P..., Netflix — icon, name, amount, due date
- **RECENT TRANSACTIONS:** "Category Review" card (red outline, CTA)
- Transaction list: icon, description, date/status, amount (green for income)

### Transaction Detail Sheet
- **Amount:** Large "$14.94" on teal background
- **Category:** Pill with icon + dropdown
- **Actions:** Rename, Is Recurring?, Is Tax Deductible?, Ignore
- **Split** option — relevant for bill splitting

### Recurring View
- "Nothing due soon" card with illustration
- Calendar with highlighted dates
- "COMING LATER" list: merchant, "in 8 days", amount, menu

### Takeaways
- **Card layout:** Rounded corners, icon + name + amount + meta
- **Clear next action:** "Category Review" card, "Split" in transaction
- **Playful:** Illustrations, friendly copy ("You can relax")
- **Upcoming vs Recent:** Separate sections for different time horizons

---

## Reference 6: Rainbow (Crypto Buy Flow)

### Layout
- **YOU PAY / YOU GET:** Large input cards, bold amounts ("45", "0.0220")
- **Exchange rate:** "1 ETH ≈ 1823.69 USD" between sections
- **Fee breakdown:** "45 USD is all you pay, fees included" + itemized (Ramp fee, Network fee, Total)
- **CTA:** "PROCEED • TOTAL $45.00" — full-width green button

### Fee Breakdown Design
- Summary statement at top
- Label left, amount right
- "as low as" in lighter/smaller font for variable fees
- Info icon for details

### Takeaways
- **Clarity of money amounts:** Very large numerals for primary amounts
- **Readable breakdown of charges:** Label-value pairs, right-aligned amounts
- **Clear next action:** Total on button; no ambiguity
- **Transparency:** "fees included" messaging reduces anxiety

---

## Reference 7: Highlight (Mobile Fintech)

### Dashboard
- **Header:** Pink-red gradient, logo, date, settings, notifications
- **Hero:** "$262" current spending, green "Below avg/month", "View Spending" CTA
- **Accounts:** Checking, Card Balance, Net Cash, Savings, Investments — icon, name, balance, action

### Recurring
- "Upcoming" / "All" tabs
- "You do not have any recurring charges within the next 7 days" card
- Calendar with highlighted dates
- List: Spotify, Amazon Prime, Chase — icon, "in X days", amount

### Credit Card Detail
- "Coming up in 25 days for $300"
- Bar chart: monthly spending
- Recent charges list with dates, descriptions, amounts

### Takeaways
- **Visual hierarchy:** Large $ for key metric, smaller for context
- **Card layout:** Rounded, distinct sections
- **Empty state:** Friendly message when nothing due
- **Data viz:** Bar chart for spending over time

---

## Reference 8: Crypto App (Rainbow / Similar — Onboarding + Asset List)

### Onboarding
- Headline: "The future of money is here"
- Primary CTA: Solid blue "Sign up"
- Secondary: "Google G", "Sign in" (outlined)
- Action grid: Buy, Send, Receive, Deposit, Card, Earn, Wallet, Recurring buys

### Asset List
- Search + "Tradable | All Assets" tabs
- Rows: icon, name, ticker, value (bold), % change (green/red + arrow)
- Right-aligned amounts, currency (S$90,646.92)

### Takeaways
- **Clear next action:** Primary CTA dominant
- **Data table:** Icon, name, value, status — scannable
- **Status colors:** Green (positive), red (negative)
- **Minimal nav:** Focus on content

---

## Reference 9: Banking App (Spend View)

### Layout
- **Top:** "Spend" pill, 3 dots
- **Balance:** "$8,458.62" very large, bold
- **Subtext:** "+$24.56 interest and cash back" (green)
- **Quick actions:** Transfer money, Interac e-Transfer, Pay a bill — icon + label
- **Cards:** Credit card (VISA ..8054, $2,235.09), Spending (..7485, ..1197, $8,458.62)

### Takeaways
- **Clarity of money amounts:** Hero balance, card balances right-aligned
- **Clear next action:** 3 primary actions in row
- **Card layout:** Subtle shadow, rounded corners
- **Lightweight:** White, ample padding

---

## Cross-Reference Summary

### Visual Hierarchy
- Large bold for primary amounts ($, totals)
- Medium-bold for section titles
- Regular for body, smaller for meta (dates, labels)
- Right-align money; left-align labels

### Card Layout
- Rounded corners (8–16px typical)
- Subtle shadow or border for separation
- Icon + label + value + action pattern
- Generous padding (16–24px)

### Data Table Design
- Clear column headers
- Right-align amounts; left-align text
- Status badges (Paid, Disputed, Pending)
- Row separation: lines or padding
- Pagination when needed

### Workflow Clarity
- Timeline/progress for multi-step flows
- Status filters (All, Needs review, Paid)
- Primary CTA always visible
- Notification badges for "needs attention"

### Consumer Fintech Aesthetic
- **Playful:** Gradients, illustrations, friendly copy, brand mascots
- **Modern:** Sans-serif, clean lines, ample white space
- **Color:** 1 primary accent (purple, green, blue, pink-red), semantic status colors

### Priorities Mapping
1. **Clarity of money amounts** — Large, bold, right-aligned, currency
2. **Clear next action** — Solid primary button, distinct from secondary
3. **Readable breakdown of charges** — Label-value pairs, itemized lists
4. **Lightweight, friendly UI** — White space, rounded corners, approachable copy
