# Design System

## 1. Audit (before the refactor)

### Repeated UI pieces

| Item | Occurrences | Files | Decision |
|---|---|---|---|
| Card | 20 | 9 | One `Card` component |
| Page heading | 14 | 12 | One `PageHeader` component |
| Gradient button | 9 | 8 | One `Button` component with variants |
| Skeleton (loading) | 8 | 8 | One `Skeleton` component |
| Modal | 6 | 4 | One `Modal` component |
| Input box | 6 | 6 | `InputField`, `SelectField` and `Textarea` components |
| Status badge | 5 | 5 | One `Badge` component |

### Colors in use

- Brand: `brand` (indigo), `violet`
- Gradient accents: `fuchsia`, `pink`, `orange`
- Status: `amber` (pending), `emerald` (confirmed), `sky` (completed), `rose` (cancelled)
- Service categories: `emerald`, `rose`, `sky`, `fuchsia`
- Neutral: `slate` (text, borders, backgrounds)
- Form errors: `red`

### Font sizes in use

- Sizes: `text-xs`, `text-sm`, `text-base`, `text-lg`, `text-xl`, `text-2xl`, `text-3xl`
- Custom size outside the Tailwind scale: `text-[11px]`
- Weights: `font-medium`, `font-semibold`, `font-bold`, `font-extrabold`
- `text-[11px]` was used 6 times in 3 files. Replaced with `text-xs`.

### Inconsistencies

- Two different reds were used for danger and errors: `rose` (75 uses in 11 files) and `red` (17 uses in 6 files). Decision: use one `danger` color, based on `rose`.
- Gradients had no single rule. The sidebar, the banner and the buttons each used a different one.
- The same long modal code was repeated in 6 places.
- A custom font size (`text-[11px]`) was used outside the Tailwind scale, in 3 files.

## 2. Design tokens

All color tokens are defined in `frontend/src/index.css`.

### 2.1 Colors

Rule: colors are named by their purpose, not by their hue.

| Token | Based on | Used for |
|---|---|---|
| `primary` | indigo | main actions, links, focus rings, active menu item |
| `secondary` | violet | second color of the main gradient |
| `accent` | fuchsia and pink | highlight gradient on call-to-action buttons |
| `success` | emerald | confirmed status, success messages |
| `warning` | amber | pending status, cautions |
| `info` | sky | completed status, information |
| `danger` | rose | cancel, delete, error messages |
| `slate` (unchanged) | slate | text, borders, backgrounds |

Each color comes in these shades:

| Shade | Used for |
|---|---|
| `50` | soft background (for example a badge background) |
| `100` | soft ring or light hover background |
| `200` | soft border |
| `500` | main color |
| `600` | hover state |
| `700` | text on top of a soft background |
| `900` | very dark shade (only `primary`, used by the sidebar gradient) |

### 2.2 Status colors

| Appointment status | Token |
|---|---|
| Pending | `warning` |
| Confirmed | `success` |
| Completed | `info` |
| Cancelled | `danger` |

### 2.3 Typography

Font family: **Plus Jakarta Sans** (fallback: system sans-serif).

Rule: use only the sizes and weights below. No custom sizes such as `text-[11px]`.

| Role | Size | Tailwind classes | Used for |
|---|---|---|---|
| Page title | 24px | `text-2xl font-extrabold tracking-tight` | one per page |
| Stat number | 24px | `text-2xl font-extrabold leading-none` | big numbers on dashboards |
| Dialog title | 18px | `text-lg font-bold` | modal headings |
| Section title | 16px | `text-base font-bold` | card and section headings |
| Body | 14px | `text-sm` | most text |
| Label | 14px | `text-sm font-medium` | form labels, small headings |
| Muted text | 14px | `text-sm text-slate-500` | descriptions under titles |
| Caption | 12px | `text-xs font-semibold` | badges, helper text, small notes |

Font weights:

| Weight | Class | Used for |
|---|---|---|
| 500 | `font-medium` | labels, menu items |
| 600 | `font-semibold` | badges, buttons |
| 700 | `font-bold` | titles |
| 800 | `font-extrabold` | page titles, big numbers |

### 2.4 Border radius

| Element | Class | Notes |
|---|---|---|
| Input, select, textarea | `rounded-xl` | |
| Button (normal) | `rounded-xl` | |
| Button (small, inside lists) | `rounded-lg` | Confirm, Cancel, Edit |
| Time slot button | `rounded-lg` | |
| Card | `rounded-2xl` | |
| Modal | `rounded-3xl` | |
| Badge, tab chip, avatar | `rounded-full` | |

### 2.5 Shadows

| Element | Class | Notes |
|---|---|---|
| Card | `shadow-sm` | |
| Card on hover | `shadow-md` | only if the card is interactive |
| Primary button | `shadow-lg` + colored glow | for example `shadow-primary-600/25` |
| Modal | `shadow-2xl` | |

### 2.6 Gradients

Rule: only the four gradients below are allowed. Do not write a new gradient inside a page.

| Token | Colors | Used for |
|---|---|---|
| `gradient-primary` | primary-600 to secondary-600 | selected states: active tab, active menu item, selected date or time slot, step numbers, logo |
| `gradient-accent` | primary, purple, pink, orange (slides on hover) | the main call-to-action button on a screen (Create Account, Add Service, Book Appointment) |
| `gradient-hero` | primary-600, secondary-600, accent-500 | the welcome banner at the top of the Overview pages |
| `gradient-sidebar` | primary-900 to slate-950 | the dark sidebar background |

Status colors can also be used as a soft gradient on stat icons (for example `success`, `warning`, `info`, `accent`), but only on those small icons.

Soft page backgrounds (not a brand gradient):

| Where | Classes |
|---|---|
| Login, Signup, OTP page | `from-slate-50 via-primary-50 to-secondary-50` |
| Dashboard content area | `from-slate-50 to-primary-50/50` |

### 2.7 Avatars

Avatars (the round circle with initials) use only the three colors below, so they always match the app theme.

| Token | Gradient | Classes |
|---|---|---|
| `avatar-1` | primary to secondary | `from-primary-500 to-secondary-500` |
| `avatar-2` | secondary to accent | `from-secondary-500 to-accent-500` |
| `avatar-3` | accent to pink | `from-accent-500 to-pink-500` |

Rules:

- The color is picked from the person's name (a simple hash), so the same person always gets the same color everywhere.
- Never use status colors (`success`, `warning`, `info`, `danger`) for avatars.
- Avatar text is always white, `font-bold`, and uses `text-xs` or `text-sm`.
- The sidebar user card uses the same three colors.

### 2.8 Spacing

Rule: use Tailwind's 4px scale (`1` = 4px, `2` = 8px, `3` = 12px, `4` = 16px, `5` = 20px, `6` = 24px). Prefer the values below. No custom values such as `p-[18px]`.

| Where | Classes | Notes |
|---|---|---|
| Page container | `mx-auto max-w-5xl` | `max-w-3xl` for narrow pages (My Schedule) |
| Gap between page blocks | `mt-4` | banner, stat cards, sections |
| Gap after page header or tabs | `mt-5` | before the list starts |
| Gap between list items | `space-y-3` | |
| Gap between cards in a grid | `gap-4` | |
| Card padding (large) | `p-5` | form cards, chart cards |
| Card padding (list row) | `p-4` | appointment and service rows |
| Card header | `px-6 py-4` | title row with a bottom border |
| Modal padding | `p-6` | |
| Form fields | `space-y-1` | each field already reserves space for its error text |
| Two columns in a form | `gap-x-4` | |
| Icon to text | `gap-2` or `gap-3` | |

### 2.9 Sizes (heights)

| Element | Height |
|---|---|
| Input, select, primary button | `h-11` |
| Small button, search box in toolbar | `h-10` |
| Icon button | `h-9 w-9` |
| Time slot button | `h-9` |
| Avatar (list) | `h-10 w-10` or `h-11 w-11` |
| Stat icon | `h-12 w-12` |

### 2.10 Service category colors

Categories never use `danger` or `warning`, because those colors signal a problem.

| Category | Token |
|---|---|
| General | `success` |
| Specialist | `primary` |
| Dental | `info` |
| Women & Child | `accent` |

The colors are defined in `categoryMeta` in `frontend/src/data/services.js`.

## 3. Components

All components live in `frontend/src/components/ui/`.

### Card

The white box used for lists, forms and stats. Classes: `rounded-2xl border border-slate-200/70 bg-white shadow-sm`.

| Prop | Values | Default | Notes |
|---|---|---|---|
| `padding` | `none`, `sm`, `md` | `md` | `sm` = `p-4` for list rows, `md` = `p-5` for large cards |
| `interactive` | `true`, `false` | `false` | adds a hover shadow |
| `as` | any tag | `div` | for example `li` or `section` |
| `className` | string | | extra classes such as `mt-4` |

### Badge

A small colored label.

| Prop | Values | Default |
|---|---|---|
| `variant` | `primary`, `success`, `warning`, `info`, `danger` | `primary` |
| `dot` | `true`, `false` | `false` |

### StatusBadge

A `Badge` that picks its color from an appointment status (see section 2.2).

| Prop | Values |
|---|---|
| `status` | `pending`, `confirmed`, `completed`, `cancelled` |

### Skeleton

A pulsing placeholder shown while data loads.

| Prop | Values | Default | Notes |
|---|---|---|---|
| `variant` | `card`, `block` | `card` | `card` = white box with border (list rows), `block` = soft grey (slots, charts) |
| `as` | any tag | `div` | use `li` inside a `ul` |
| `className` | string | | set the height, for example `h-20` |

### Modal

The outer shell of every popup: dark overlay, white box, close on overlay click and Escape.

| Prop | Values | Default | Notes |
|---|---|---|---|
| `onClose` | function | required | called on overlay click and Escape |
| `size` | `sm`, `lg` | `sm` | `sm` for confirm dialogs, `lg` for forms |
| `locked` | `true`, `false` | `false` | set `true` while saving so it cannot be closed |
| `className` | string | | for example `text-center` |

### PageHeader

The page title with an optional subtitle. Anything passed as children (a search box, a button) sits on the right.

| Prop | Values |
|---|---|
| `title` | text |
| `subtitle` | text (optional) |
| `children` | right-side actions (optional) |

### Tabs

Filter chips. The active chip uses `gradient-primary`.

| Prop | Values | Notes |
|---|---|---|
| `items` | array of strings | chip names |
| `active` | string | the selected chip |
| `onChange` | function | gets the clicked chip name |
| `getCount` | function (optional) | shows a count badge on each chip |

### Avatar

A round circle with initials. The color comes from the name (see section 2.7).

| Prop | Values | Default |
|---|---|---|
| `name` | text | required |
| `size` | `sm` (40px), `md` (44px) | `md` |

### SearchInput

A search box with a magnifier icon. `onChange` receives the text itself, not the event.

| Prop | Values | Default |
|---|---|---|
| `value` | string | required |
| `onChange` | function (gets the text) | required |
| `placeholder` | string | `Search...` |
| `className` | string | |

### Textarea

A multi-line text field with a label and a reserved space for the error message. It looks and behaves like `InputField`.

| Prop | Values | Default |
|---|---|---|
| `label` | text | required |
| `name` | string | required |
| `value`, `onChange` | controlled value and handler | required |
| `error` | text | |
| `placeholder` | text | |
| `rows` | number | `3` |

### Button

All clickable actions. Use `type="button"` for buttons that are not meant to submit a form.

| Prop | Values | Default | Notes |
|---|---|---|---|
| `variant` | `primary`, `secondary`, `danger`, `danger-outline`, `success`, `info` | `primary` | `primary` is the gradient call-to-action |
| `size` | `md` (44px), `sm` | `md` | `sm` is for buttons inside list rows |
| `fullWidth` | `true`, `false` | `false` | |
| `isLoading`, `loadingText` | boolean, text | | shows a spinner and the text |
| `as` | `button`, `Link` | `button` | `<Button as={Link} to="/...">` for navigation |
| `type` | `submit`, `button` | `submit` | |

| Variant | Used for |
|---|---|
| `primary` | the main action on a screen |
| `secondary` | cancel, keep, edit, secondary actions |
| `danger` | confirming a destructive action (Yes, delete) |
| `danger-outline` | starting a destructive action inside a list (Cancel, Delete) |
| `success` | Confirm |
| `info` | Complete |

### IconButton

A square button with only an icon. Used for row actions in lists (confirm, complete, cancel, edit, delete). The `label` shows as a tooltip on hover and focus, and is read by screen readers. Main actions on a screen (Login, Add Service, Save, Book Appointment) keep their text and use `Button`.

| Prop | Values | Default |
|---|---|---|
| `icon` | a Lucide icon from `actionIcons` | required |
| `label` | text (tooltip and accessible name) | required |
| `variant` | `neutral`, `success`, `info`, `danger` | `neutral` |
| `isLoading` | `true`, `false` | `false` (shows a spinner) |
| `disabled` | `true`, `false` | `false` |

| Action | Icon | Variant |
|---|---|---|
| Confirm | `check` | `success` |
| Complete | `checkCircle` | `info` |
| Cancel | `xCircle` | `danger` |
| Edit | `edit` | `neutral` |
| Delete | `trash` | `danger` |
| Manage services | `list` | `neutral` |

Icons come from `lucide-react` and are listed in `frontend/src/components/ui/icons.js`.

### InputField

A text field with a label and a reserved space for the error message. A password field gets a Show/Hide toggle.

| Prop | Values |
|---|---|
| `label`, `name`, `value`, `onChange` | required |
| `type` | `text` (default), `email`, `tel`, `password`, `number` |
| `error`, `placeholder`, `autoComplete` | optional |

### SelectField

A dropdown with a label. Options are passed as children.

| Prop | Values | Default |
|---|---|---|
| `label`, `name`, `value`, `onChange` | required | |
| `disabled` | `true`, `false` | `false` |
| `size` | `md` (44px), `sm` (40px) | `md` |
| `hideLabel` | `true`, `false` | `false` (label stays available to screen readers) |
| `className` | string | |

### Navigation (`DashboardLayout`)

The dashboard uses a sticky horizontal top navigation bar (`h-16`) with pill links on desktop (`lg+`) and a collapsible dropdown menu on smaller screens, keeping the user pill, role label, and quick-book CTA accessible at the top.

## 4. Audit result (before and after)

| Item | Before | After |
|---|---|---|
| Card style repeated | 20 in 9 files | 2 in 2 |
| Page heading style | 14 in 12 files | 8 in 7 |
| Gradient button style | 9 in 8 files | 2 in 1 |
| Skeleton style | 8 in 8 files | 1 in 1 |
| Modal shell | 6 in 4 files | 1 in 1 |
| Input focus style | 6 in 6 files | 5 in 4 |
| Status badge style | 5 in 5 files | 0 |
| `rose` (second red) | 75 in 11 files | 0 |

## 5. New theme (branch `new-theme`)

Source: **Medical Teal & Slate** healthcare palette with a top-navbar dashboard shell, full landing page, card-grid management screens, and soft (neumorphic) split-screen login, signup, and OTP pages.

### 5.1 Source palette

| Name | Hex | Role |
|---|---|---|
| Deep Pine Teal | `#0f3533` | darkest color, auth headings and gradient accents |
| Clinical Teal | `#0f766e` | main brand color |
| Ocean Slate | `#2c5e70` | secondary, gradient pairs and muted elements |
| Aqua Mint | `#0891b2` / `#2dd4bf` | accent, highlights and borders |
| Cool Mist | `#edf2f4` | page and neumorphic card background |

### 5.2 Token mapping

| Token | Source color | Used for |
|---|---|---|
| `primary` | Clinical Teal (`#0f766e`) | main actions, focus rings, links, active nav pills |
| `secondary` | Ocean Slate (`#2c5e70`) | second color in gradients, muted elements |
| `accent` | Aqua Mint (`#0891b2`, `#2dd4bf`, `#cbe0dd`) | highlights, borders, and call-to-action glows |
| `surface` | Cool Mist (`#edf2f4`) | page and card background on auth and dashboard surfaces |
| `success`, `warning`, `info`, `danger` | emerald, amber, sky, rose | semantic status colors (`success` added to `index.css`) |

### 5.3 Rules

- Keep body text in `slate-800` / `primary-900` for high contrast on `surface-100` and white cards.
- `secondary-300` (`#6b8794`) is for muted placeholders on `surface-100`, not for primary body text.
- Soft (neumorphic) shadows (`shadow-soft*`) are used on the login, signup and OTP pages only.