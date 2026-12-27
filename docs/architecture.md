# Frontend architecture

Screens up to the dashboard exist; store sync and deployment are not built.
Update it in the same PR as any change.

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

## Session

The access token lives in the auth store (memory). A reload gets a new one from
the refresh cookie before the first protected page shows. A refresh token works
once, so all refreshes, sign-in and sign-out run under one browser lock. Only a
401 or 403 from refresh ends the session; an outage does not. Signing in or out
reloads other tabs. Pages are protected unless they set `public: true`.

## Current brand

`stores/brand.ts` holds the brands of the signed-in account and empties when the
account changes. Wrap a brand-owned page in `BrandGate`: it handles loading,
failure, no brand and no permission, and rebuilds its content on a switch.
Brand services take the brand id when created, so a late save cannot reach
another brand. `usePermissions` answers what to show.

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

## Uploads

A chosen file is copied into memory, so the preview and the import send the
same bytes. Any change to the input or options discards the preview.

## Live data

Poll while a campaign is `SCHEDULED` or `SENDING`, and stop when it is final or
the page is hidden.

## Sending screens

SMS and email share one set of pages under `/{channel}/`. Email HTML is only
ever shown in an `iframe` with an empty `sandbox`. `usePoll` refreshes while
something can still change and pauses on a hidden page. The unsubscribe page
is public and does not use the signed-in API client.

## States

Every screen handles loading, empty, error and no permission. Navigation shows
an entry when the user has any permission inside it.

## Accessibility

Labelled controls, keyboard-usable dialogs, `aria-label` on icon buttons.
