# AGENTS.md

Primary entry point for coding agents. Read this before any task.

## Project identity

KReach is a marketing tool that sends **SMS and email campaigns** for several
brands owned by one business. This repository is the web app. The API lives in
a separate backend repository and is the authority on data, rules and access.

Brands differ by data and settings, never by code.

## Stack (planned)

Nuxt 4 (Vue 3) · TypeScript strict · Tailwind CSS · Pinia · VueUse ·
`@lucide/vue` · Vitest · pnpm only · Node 24 (`.nvmrc`).

This is a signed-in admin tool: client-side rendering (`ssr: false`), no SEO
work. The one public page is unsubscribe.

## Read before implementing

- [docs/plan.md](docs/plan.md): phases, screens and acceptance criteria
- [docs/architecture.md](docs/architecture.md): layers and UI conventions
- [docs/design-patterns.md](docs/design-patterns.md): which pattern to use
- [docs/design-system.md](docs/design-system.md): tokens, components, states

## Layers

```text
pages → components → composables/stores → use*Service → useApiClient → API
```

- Pages own routing and composition only.
- Raw endpoints appear only in `use*Service.ts`.
- `components/ui/` stays free of domain logic.

## Rules

1. **One component set for both channels.** SMS and email screens are
   configured by channel, not copied.
2. **Never put unsanitised HTML into the live page.** Email HTML is previewed
   in a sandboxed `iframe` and sanitised before an editor receives it.
3. **Tokens stay out of script-readable storage** except the in-memory access
   token.
4. **Permissions** come from the API's role for the current brand, read through
   one composable. Hiding a control is not security.
5. **Switching brand clears** brand-owned state and cancels pending requests.
6. **Never save over data that failed to load.** If part of a form cannot be
   loaded, show the error and block saving.
7. No `any`; API contracts are typed in `types/`.
8. Change `pnpm-lock.yaml` only when dependencies change.
9. **This repository is public.** No secrets, real contact data or internal
   hostnames.

## Workflow (issue → branch → commits → pull request)

Mandatory for every task.

1. Create a GitHub issue: goal or problem, cause if known, scope. Use an
   existing label.
2. Branch from an up-to-date `dev`: `<issue-number>-<kebab-slug>`.
3. Commit one logical step at a time: `type(scope): description (#N)`.
4. Run the checks, push, and open a PR into `dev` with `Closes #N`, a summary
   and a test plan.
5. **Never merge.** Wait for the owner to merge before building on the work.

Issues, commits and PRs describe only this repository. No `@mentions`, no
links to other repositories' issues or PRs.

## Agent behaviour

- Ask when behaviour is ambiguous.
- Check existing components and composables before creating new ones.
- Report unrelated breakage; do not fix it unasked.
- Build what was asked, without extra features.

## Definition of done

- [ ] `pnpm lint` (type check), `pnpm test` and `pnpm build` pass
- [ ] The changed flow is checked in the browser, including loading, empty,
      error and no-permission states
- [ ] Docs updated
- [ ] Issue, step-by-step commits and PR into `dev`

## Decisions log

| Date | Decision |
|---|---|
| 2026-12-25 | Nuxt frontend and Django backend. |
| 2026-12-25 | One installation serves several brands of one business, with a brand switcher. |
| 2026-12-25 | Contacts are imported in the first version; store sync comes later. |
| 2026-12-25 | Opt-out is per channel: unsubscribing from email does not block SMS. |
| 2026-12-25 | Neutral design system with light and dark themes; a per-brand accent marks identity only. |
| 2026-12-26 | The current brand is remembered per tab, not put in the URL. Switching clears the query string. |
