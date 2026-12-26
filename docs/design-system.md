# Design system

A compact, neutral admin interface. Light and dark themes. Use semantic tokens
only; no hex values or palette classes in components.

## Colour tokens

HSL channels, defined as CSS variables and mapped in the Tailwind config.

| Token | Light | Dark |
|---|---|---|
| `background` | `216 60% 98%` | `222 47% 11%` |
| `foreground` | `220 43% 11%` | `210 40% 96%` |
| `card` | `0 0% 100%` | `217 33% 17%` |
| `primary` | `213 83% 45%` | `199 89% 60%` |
| `primary-foreground` | `0 0% 100%` | `222 47% 11%` |
| `primary-hover` | `213 79% 38%` | `199 89% 50%` |
| `primary-soft` | `214 100% 96%` | `199 89% 15%` |
| `secondary` | `215 35% 94%` | `217 33% 22%` |
| `secondary-foreground` | `216 33% 21%` | `210 40% 96%` |
| `muted` | `213 32% 95%` | `217 33% 15%` |
| `muted-foreground` | `221 13% 42%` | `215 20% 70%` |
| `destructive` | `0 72% 47%` | `0 91% 71%` |
| `success` | `142 76% 27%` | `142 69% 58%` |
| `warning` | `32 92% 33%` | `43 96% 56%` |
| `info` | `199 89% 32%` | `199 89% 60%` |
| `destructive`, `success`, `warning`, `info` `-foreground` | `0 0% 100%` | `222 47% 11%` |
| `border` (dividers, cards) | `214 32% 91%` | `217 25% 24%` |
| `input` (control border) | `215 16% 52%` | `215 20% 55%` |
| `input-background` | `0 0% 100%` | `217 33% 15%` |
| `ring` | `213 83% 45%` | `199 89% 60%` |

### Contrast (computed, WCAG 2.1)

| Pair | Light | Dark |
|---|---|---|
| `foreground` on `background` | 16.9 | 16.3 |
| `muted-foreground` on `muted` | 5.1 | 7.2 |
| `primary-foreground` on `primary` | 5.3 | 8.2 |
| Status colour on `card` (lowest) | 5.3 | 5.4 |
| Status badge text on its 10% tint (lowest) | 4.6 | 4.7 |
| `input` border on `card` (needs 3) | 4.0 | 4.1 |

Recheck these when a token changes.

## Brand accent

`--brand-accent` comes from the brand's `accent_color`, falling back to
`primary`. It marks identity only: a dot or bar in the brand switcher and the
top edge of the sidebar. Never use it for text, buttons, links or status, and
never rely on it alone to tell brands apart; always show the brand name.

## Type

System sans-serif stack.

| Use | Classes |
|---|---|
| Page title | `text-xl font-semibold` |
| Dialog or card title | `text-base font-semibold` |
| Body and table cells | `text-sm` |
| Labels, help, metadata | `text-xs font-medium` |

Nothing below `text-xs`. Numbers in tables use `tabular-nums`.

## Spacing and shape

- Tailwind scale only. Page padding `p-4 lg:p-6`; section gap `gap-4`; card
  `p-4`; filter bar `px-3.5 py-2.5`.
- Radius: controls `rounded-lg`, cards, tables and dialogs `rounded-xl`,
  badges `rounded-full`.
- Borders define structure; `shadow-sm` at most, except dialogs and menus.

## Layout

- Sidebar `w-64`, collapsed `w-20`, drawer on small screens. Top bar `h-16`
  with brand switcher, theme toggle and user menu.
- One header row per page: breadcrumb and title left, actions right.
- Wide tables scroll inside their own container.

## Components

| Component | Rules |
|---|---|
| Button | `primary`, `secondary`, `outline`, `ghost`, `destructive`; `h-9`, small `h-8`. One primary per view. Busy state disables and shows progress |
| Icon button | Secondary row actions only; needs `aria-label` and `title` |
| Input, select | `h-9`, `border-input`, visible `ring` on focus, label above, error below |
| Table | Shared table with loading skeleton and empty state; actions in the last column |
| Pagination | "Showing X–Y of Z" left, pages right; size 10, 25, 50, 100 |
| Filter bar | Search first, then filters; wraps on small screens |
| Dialog | Title, scrollable body, footer with Cancel then confirm. Traps focus, closes on Escape; asks before discarding changes |
| Confirm | Required for send, schedule, cancel campaign and delete; states the recipient count when known |
| Contact status | Words, never colour alone: "Can message" (`success`), "No permission" (`warning`), "Do not message" (`destructive`), "No address" (`muted`) |
| Toast | Result of an action only. Anything the user must act on stays on the page |

## Status badges

One mapping, shared by every screen. Always show the word.

| Status | Token |
|---|---|
| Campaign `DRAFT`, message `WAITING` | `muted` |
| Campaign `SCHEDULED`, message `QUEUED` | `info` |
| `SENDING` | `primary` |
| Campaign `COMPLETED`, message `SENT` | `success` |
| Message `SKIPPED` | `warning` |
| Message `FAILED` | `destructive` |
| `CANCELLED` | `muted`, struck icon |
| Stalled (warning beside status) | `warning` |

## Screen states

| State | Shows |
|---|---|
| Loading | Skeleton of the final layout |
| Empty | What is missing and the next action |
| No results | Current filters and "Clear filters" |
| Error | Message from the API and "Retry" |
| No permission | Which access is needed; no blank page |

## Icons and motion

`@lucide/vue`, `h-4 w-4` in controls. Transitions up to 200 ms; respect
`prefers-reduced-motion`.

## Accessibility

WCAG AA. Everything works by keyboard, focus is visible, colour is never the
only signal, errors are linked to their fields.
