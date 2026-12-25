# Design patterns

How to apply the structure in [architecture.md](architecture.md). Visual rules
are in [design-system.md](design-system.md). Examples are illustrative.

## 1. Layering

Page composes, component presents, composable holds behaviour, service talks to
the API. **Avoid:** API calls in components; business rules in the browser.

## 2. Typed service

**When:** every API resource.

```ts
export const useTemplateService = () => {
  const { request } = useApiClient();
  const { brandPath } = useBrand();
  return {
    list: (query: TemplateQuery) =>
      request<Page<Template>>(brandPath('templates/'), { query }),
  };
};
```

## 3. Channel configuration

**When:** SMS and email differ.

```ts
export const channels = {
  sms: { label: 'SMS', hasSubject: false, editor: 'text', address: 'phone' },
  email: { label: 'Email', hasSubject: true, editor: 'html', address: 'email' },
} as const satisfies Record<Channel, ChannelConfig>;
```

**Avoid:** `if (channel === 'email')` scattered through templates; copied
screens.

## 4. State in the URL

**When:** search, filters, page, page size and open dialog. One composable
reads and writes the query. Changing a filter resets the page; typing is
debounced; reading a new URL does not reset it.

## 5. Brand switch reset

**When:** any brand-owned data. On switch, cancel pending requests, clear
stores and reload. Ignore a response that belongs to the previous brand.

## 6. Form load guard

**When:** editing a record with related data.

```ts
const state = ref<'loading' | 'ready' | 'failed'>('loading');
// Save is enabled only in 'ready'. One failed part means 'failed'.
```

**Avoid:** dropping items that failed to load and saving the rest.

## 7. Polling

**When:** a campaign is `SCHEDULED` or `SENDING`. One composable owns the
timer: no overlapping requests, pause when the page is hidden, stop on final
status and on unmount.

## 8. Permissions

One composable answers what the current role may do:

```ts
const { can } = usePermissions();
can('campaign.send');
```

**Avoid:** comparing role names in components.

## Do not use

- A store for data only one page needs.
- Raw `<table>` markup or one-off dialogs when a shared component exists.
- Unsanitised `v-html` or `innerHTML`.
