# ServiceHub — UI/UX Design System & Experience Specifications

## 1. Brand Identity & Design Principles

ServiceHub delivers a **calm, refined, modern, and trustworthy** experience. The interface balances high utility for complex service booking operations with an inviting, premium aesthetic.

- **Brand Name**: ServiceHub
- **Tagline**: Everything You Need, Right at Your Door.
- **Design Philosophy**: Minimal, purposeful, and structured. No decorative fluff, no childish colors, no exaggerated cartoonish gradients.
- **Primary Color Palette**: **Light Pink + Pure White & Charcoal**
  - Primary Brand Rose: `#E11D48` (Tailwind Rose-600) / `#BE123C` (Rose-700 active)
  - Secondary Rose Accent: `#FB7185` (Rose-400)
  - Soft Pink Surfaces: `#FFF1F2` (Rose-50), `#FFE4E6` (Rose-100)
  - Neutral Backgrounds: `#FFFFFF` (Card/Header surface), `#F8FAFC` (Page canvas)
  - Text & Charcoal: `#0F172A` (Slate-900 primary text), `#475569` (Slate-600 secondary), `#94A3B8` (Slate-400 muted)
  - Borders: `#E2E8F0` (Default divider), `#FECDD3` (Rose-200 accent borders)
  - Semantic Status:
    - Success: `#059669` / `#ECFDF5`
    - Warning/Pending: `#D97706` / `#FFFBEB`
    - Danger/Cancelled: `#DC2626` / `#FEF2F2`
    - Info: `#2563EB` / `#EFF6FF`

---

## 2. Typography System

Powered by modern sans-serif typefaces (`Inter`, `system-ui`, `-apple-system`, `BlinkMacSystemFont`).

| Token | Size / Line-Height | Weight | Tracking | Usage |
|---|---|---|---|---|
| `font-display-2xl` | 40px / 48px | 800 (Bold) | -0.025em | Landing Hero Heading |
| `font-display-xl` | 32px / 40px | 700 (Bold) | -0.02em | Section Headings |
| `font-heading-lg` | 24px / 32px | 700 (Bold) | -0.015em | Page Headers, Modal Titles |
| `font-heading-md` | 20px / 28px | 600 (SemiBold) | -0.01em | Card Titles, Category Headers |
| `font-heading-sm` | 16px / 24px | 600 (SemiBold) | 0 | Group Labels, Table Headers |
| `font-body-md` | 14px / 20px | 400 (Regular) / 500 (Medium) | 0 | Default UI Body & Form Inputs |
| `font-body-sm` | 12px / 16px | 400 (Regular) / 500 (Medium) | +0.01em | Meta tags, timestamps, badges |
| `font-caption` | 11px / 14px | 500 (Medium) | +0.02em | Sub-text, helper notes |

---

## 3. Design Tokens (CSS Variables)

```css
:root {
  /* Brand */
  --sh-color-primary: #E11D48;
  --sh-color-primary-hover: #BE123C;
  --sh-color-primary-light: #FFF1F2;
  --sh-color-primary-border: #FECDD3;

  /* Neutrals */
  --sh-bg-canvas: #F8FAFC;
  --sh-bg-surface: #FFFFFF;
  --sh-bg-muted: #F1F5F9;
  
  /* Text */
  --sh-text-primary: #0F172A;
  --sh-text-secondary: #475569;
  --sh-text-muted: #94A3B8;
  --sh-text-inverse: #FFFFFF;

  /* Borders & Dividers */
  --sh-border-default: #E2E8F0;
  --sh-border-focus: #E11D48;

  /* Shadows */
  --sh-shadow-xs: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --sh-shadow-sm: 0 1px 3px 0 rgba(15, 23, 42, 0.08), 0 1px 2px -1px rgba(15, 23, 42, 0.08);
  --sh-shadow-md: 0 4px 6px -1px rgba(15, 23, 42, 0.07), 0 2px 4px -2px rgba(15, 23, 42, 0.07);
  --sh-shadow-lg: 0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.04);
  --sh-shadow-rose: 0 10px 25px -5px rgba(225, 29, 72, 0.15);

  /* Radii */
  --sh-radius-sm: 6px;
  --sh-radius-md: 8px;
  --sh-radius-lg: 12px;
  --sh-radius-xl: 16px;
  --sh-radius-full: 9999px;

  /* Transitions */
  --sh-transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --sh-transition-normal: 250ms cubic-bezier(0.4, 0, 0.2, 1);
}
```

---

## 4. Reusable Component Inventory

To prevent component duplication, all portals share a single atomic component library:

1. **Button**: Supports variants (`primary`, `secondary`, `outline`, `ghost`, `danger`), sizes (`sm`, `md`, `lg`), `isLoading` with spinner, `disabled`, `iconLeft`, `iconRight`.
2. **Input & FormField**: Accessible labels, helper text, inline validation error message, `prefixIcon`, `suffixIcon`, clear button.
3. **Select & SearchableDropdown**: Keyboard navigability, options filter, clearable value.
4. **Card**: Consistent surface styling with optional header, footer, interactive hover lift.
5. **Modal / Dialog**: Focus trap, ESC key close, backdrop blur, accessible ARIA attributes, responsive full-screen on mobile.
6. **Drawer**: Right-side sliding panel for booking filters and provider schedule management.
7. **Badge / StatusPill**: Color-coded states for Booking (`PENDING`, `ACCEPTED`, `ON_THE_WAY`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`) and Roles.
8. **Avatar**: Profile picture with fallback initials and online/verification indicator.
9. **DataTable & Pagination**: Sortable headers, empty states, loading skeletons, responsive cards on mobile.
10. **Tabs**: Segmented controls for switching views (e.g. Active vs Past Bookings).
11. **Toast**: Global non-intrusive notifications (`success`, `error`, `info`, `warning`) with auto-dismiss and pause on hover.
12. **Skeleton**: Shimmering placeholders matching real content layouts to prevent layout shifts.
13. **EmptyState**: Clear icon, title, description, and primary action CTA when no records exist.
14. **ErrorState**: Retry button and actionable resolution instructions for network or query failures.
15. **ConfirmDialog**: Destructive confirmation modal (e.g. canceling booking, deleting account).
16. **DatePicker & TimePicker**: Slot-based picker highlighting available vs booked slots.

---

## 5. Mandatory 12 Interactive Screen States

Every interactive view in Web and Mobile must handle:
1. **Initial loading**: Full page or skeleton container.
2. **Skeleton loading**: Inline content shape shimmer.
3. **Success / Active state**: Loaded records and primary view.
4. **Empty state**: Clean graphic/icon, friendly message, action to create or browse.
5. **Error state**: Server error or network crash message with a "Retry" button.
6. **Disabled state**: Visual opacity drop (0.6) and `pointer-events: none` when prerequisite not met.
7. **Validation error state**: Red-tinted inputs with clear field-level explanations.
8. **Permission denied (403)**: Clear explanation that the user role lacks privilege, with "Go to Home" button.
9. **Network failure**: Offline banner with auto-reconnect trigger.
10. **Retry state**: Immediate re-dispatch without full page reload.
11. **No results found**: For search and filter queries, with a "Reset Filters" action.
12. **Confirmation modal**: Explicit prompt for destructive or payment actions.

---

## 6. Accessibility & WCAG 2.2 AA Compliance

- **Color Contrast**: All text elements maintain at least 4.5:1 contrast against their backgrounds (Charcoal `#0F172A` on `#FFFFFF` is 16.1:1; Rose `#E11D48` on `#FFFFFF` is 4.6:1 for large text and buttons with bold text).
- **Keyboard Navigation**: All interactive elements (buttons, links, inputs, tabs, modals) have visible focus rings (`outline: 2px solid var(--sh-color-primary); outline-offset: 2px;`).
- **Screen Readers**: Interactive elements include `aria-label`, `aria-expanded`, `aria-controls`, and `role` attributes where required. Form inputs are programmatically coupled to error messages via `aria-describedby`.
