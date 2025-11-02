# Design Guidelines: Stablecoin Savings DeFi Platform

## Design Approach

**Hybrid Approach**: Material Design foundation with fintech-specific patterns inspired by Stripe Dashboard, Coinbase, and modern banking platforms. This combines systematic component structure with the trust-building visual language essential for financial applications.

**Core Principles**:
- Trust through clarity: Every number, every status must be instantly comprehensible
- Data-first hierarchy: Financial information takes visual priority
- Professional restraint: Sophisticated without being flashy
- Security confidence: Visual cues that reinforce platform safety

---

## Typography System

**Font Stack**: 
- Primary: 'Inter' (Google Fonts) - clean, highly legible for financial data
- Monospace: 'JetBrains Mono' (Google Fonts) - for wallet addresses, transaction hashes, and numerical data

**Type Scale**:
- Hero/Dashboard Headers: text-4xl font-semibold (36px)
- Section Headers: text-2xl font-semibold (24px)
- Card Titles: text-lg font-medium (18px)
- Body Text: text-base font-normal (16px)
- Financial Data (balances): text-3xl font-bold (30px)
- Small Labels/Captions: text-sm font-medium (14px)
- Wallet Addresses/Hashes: text-xs font-mono (12px)

---

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, 8, 12, 16
- Tight spacing: p-2, gap-2 (component internals)
- Standard spacing: p-4, gap-4 (card padding, form fields)
- Section spacing: p-6, p-8 (dashboard sections)
- Major spacing: p-12, p-16 (page-level margins)

**Grid Structure**:
- Dashboard: 12-column grid with responsive breakpoints
- Desktop: 3-column layout (sidebar navigation + main content + insights panel)
- Tablet: 2-column collapse (hide insights panel)
- Mobile: Single column stack

**Container Widths**:
- Maximum content width: max-w-7xl
- Card containers: max-w-md to max-w-2xl based on content
- Form fields: max-w-sm for inputs, max-w-md for full forms

---

## Component Library

### Navigation
**Sidebar Navigation** (Desktop):
- Fixed left sidebar, width: 240px (w-60)
- Logo/brand at top with padding p-6
- Navigation items with icon + label, p-4 spacing
- Active state: subtle border-l-4 accent indicator
- User profile/wallet connection at bottom

**Top Bar** (Mobile):
- Sticky header with hamburger menu
- Wallet connection button (prominent)
- Balance summary chip

### Dashboard Cards
**Metrics Cards**:
- Card structure: rounded-xl border shadow-sm p-6
- Stacked layout: label (text-sm) → value (text-3xl font-bold) → change indicator (text-sm with icon)
- Grid layout: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6
- Minimum height: min-h-32

**Balance Display Card**:
- Prominent total balance with currency symbol
- Secondary metrics: Available, Locked, Pending Yield
- "Refresh" icon button in header
- MetaMask connection status badge

### Forms
**Deposit/Withdraw Forms**:
- Two-column layout on desktop (form + transaction preview)
- Input fields with labels above, helper text below
- Amount input: Large text-2xl input with max button
- Wallet address: Read-only with copy button
- Network selector: Dropdown with chain icons
- Action buttons: Full-width on mobile, inline on desktop
- Transaction preview: Live calculation of fees, final amount

**Form Field Structure**:
- Label: text-sm font-medium mb-2
- Input: p-3 rounded-lg border focus:ring-2
- Helper text: text-xs mt-1
- Error state: border-red with icon and message

### Data Tables
**Transaction History Table**:
- Sticky header with sortable columns
- Columns: Date/Time | Type | Amount | Status | Transaction Hash
- Alternating row backgrounds for scannability
- Status badges: Completed (green), Pending (yellow), Failed (red)
- Pagination with rows per page selector
- Mobile: Card-based layout with stacked fields

**Table Styling**:
- Header: sticky top-0 bg-background font-semibold text-sm
- Rows: hover:bg-muted transition
- Cell padding: px-4 py-3
- Borders: border-b between rows

### Charts & Visualizations
**Yield Performance Chart**:
- Line chart showing balance growth over time
- Time range selector: 24H | 7D | 1M | 3M | 1Y | ALL
- Gradient fill under line for visual weight
- Tooltip on hover showing exact values
- Height: h-64 to h-80

**APY Display**:
- Large percentage in prominent position
- Small chart showing rate history
- Comparison to market rates (if available)

### Status Indicators
**Connection Status**:
- MetaMask: Green dot + "Connected" or Red dot + "Connect Wallet" button
- Network indicator: Chain name with icon badge
- Wallet address: Truncated format (0x1234...5678) with copy button

**Transaction Status Badges**:
- Completed: Rounded-full px-3 py-1 with checkmark icon
- Pending: Animated spinner icon
- Failed: X icon with error red treatment

### Buttons & Actions
**Primary Actions** (Deposit, Withdraw):
- Large size: px-8 py-3 text-base
- Rounded: rounded-lg
- Full-width on mobile, fixed width on desktop

**Secondary Actions**:
- Outlined style with border
- Standard size: px-4 py-2

**Wallet Connect Button**:
- Prominent placement in header
- Icon: MetaMask fox logo
- Connected state shows truncated address

### Modals & Overlays
**Transaction Confirmation Modal**:
- Centered overlay with backdrop blur
- Content: Transaction summary → Fee breakdown → Total
- Two-button layout: Cancel (secondary) | Confirm (primary)
- Success/Error state transitions within same modal

**Loading States**:
- Skeleton screens for dashboard cards during initial load
- Spinner overlays for transaction processing
- Progress indicators for multi-step processes

---

## Images

**Hero Section**: 
Include a sophisticated fintech hero image featuring abstract financial visualization - geometric shapes, network nodes, or flowing currency symbols in a modern, professional style. The image should convey trust, technology, and financial growth. Position: Full-width hero section, height: h-96, with gradient overlay for text readability.

**Dashboard Background** (Optional Subtle Pattern):
Very subtle geometric pattern or mesh gradient in the page background to add depth without distraction.

**Empty States**:
Illustrations for empty transaction history, no connected wallet, or zero balance states - simple line-art style icons.

---

## Unique Design Elements

**Real-Time Updates**:
- Subtle pulse animation on yield counter when updating
- Green flash on successful transaction
- Smooth number transitions using counter animations

**Security Visual Language**:
- Lock icons for secure sections
- Shield badges for audited contracts
- Verified checkmarks for connected wallets
- SSL/security indicators in footer

**Fintech-Specific Patterns**:
- Currency symbols always present and consistent
- Decimal precision displayed clearly (6-8 decimal places for crypto)
- Positive/negative changes with ▲/▼ icons and appropriate visual treatment
- Always show USD equivalent alongside crypto amounts

---

## Responsive Breakpoints

- Mobile: < 640px - Single column, full-width cards, stacked forms
- Tablet: 640px-1024px - Two columns, sidebar collapses to overlay
- Desktop: > 1024px - Three columns, full sidebar, side panels

---

## Accessibility

- All financial data with proper ARIA labels
- Keyboard navigation for all interactive elements
- Focus indicators with 2px ring
- Color never sole indicator (use icons + text for status)
- High contrast ratios for all text (WCAG AAA for financial data)
- Screen reader announcements for balance changes and transaction status