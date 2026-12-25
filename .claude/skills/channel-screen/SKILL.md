---
name: channel-screen
description: Build or change a campaign, template or message screen in KReach that serves SMS and email. Use for any channel-related UI.
---

# Channel screen

1. Read `docs/architecture.md`, `docs/design-patterns.md`,
   `docs/design-system.md` and check `components/campaign/` and
   `components/template/` for something to extend.
2. Put channel differences in the channel configuration. Do not copy a screen.
3. Add types in `types/` and calls in a `use*Service.ts`.
4. Keep list and dialog state in the URL.
5. Handle loading, empty, error and no-permission states. Block saving if any
   part of the form failed to load.
6. Email HTML: sanitise for editors, preview only in a sandboxed `iframe`.
7. Check the flow for **both** channels and after switching brand.
