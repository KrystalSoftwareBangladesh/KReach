# Frontend architecture

Planned design; the app shell exists, the rest arrives with its phase. Update it
in the same PR as any change.

## Layout

```text
app/
  assets/css/             # colour tokens
  layouts/  pages/
  components/ui/          # button, table, pagination, modal, inputs, toast
  components/app/         # navigation and shell parts
  components/campaign/    # shared by both channels
  components/contact/
  components/template/
  composables/            # useApiClient, use*Service, usePermissions, useBrand
  stores/                 # auth, brand
  types/  utils/
tests/
```

## Channel configuration

One object per channel describes what differs: fields (subject, sender type),
editor (plain text or HTML), counters (SMS parts), address label and
validation. Shared pages and components read it. Add a branch to the
configuration, not a copy of a screen.

## API access

- `useApiClient` alone handles base URL, tokens, refresh and errors.
- It maps the API error shape `{success, message, errors}` so field messages
  appear under their fields and `message` appears as a general error.
- Brand-owned services build paths from the current brand.
- Endpoints end with a trailing slash.

## Lists and dialogs

- Shared table and numbered pagination; search is debounced.
- Search, filters, page and open dialog live in the URL, so back and reload
  work.
- Pickers load more on scroll or search; never assume one page holds all rows.

## Live data

Poll while a campaign is `SCHEDULED` or `SENDING`, and stop when it is final or
the page is hidden.

## States

Every screen handles loading, empty, error and no permission. Navigation shows
an entry when the user has any permission inside it.

## Accessibility

Labelled controls, keyboard-usable dialogs, `aria-label` on icon buttons.
