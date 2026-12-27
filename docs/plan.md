# Delivery plan

Phase numbers match the backend repository. A phase starts only after the API
it needs, and the pull requests it depends on, are merged.

| Phase | Screens | Done when |
|---|---|---|
| 0 | Plan and agent files | Merged |
| 1 | App shell, sign-in, session refresh, CI | Protected pages redirect to sign-in; checks run in CI |
| 2 | Brand switcher, brands, members, sender settings | Switching brand shows no stale data; saved credentials are never displayed |
| 3 | Contacts, lists, import with preview and consent, do not message | Row errors are shown before import; consent is required |
| 4 | Templates with editor and preview, SMS part counter | HTML renders only in a sandbox |
| 5 | Message log, test send, delivery check | Filters are kept in the URL |
| 6 | SMS campaigns: list, form, audience preview, send, schedule, cancel, progress | Progress updates until every message is final |
| 7 | Email campaigns, public unsubscribe page | Built from the phase 6 components; unsubscribe works signed out |
| 8 | Dashboard summaries, stalled warnings | Counts match the filtered lists |
| 9 | Production build and deployment guide | Deployed |
| 10 | API keys and sync status | Designed with the sync API |

## Routes

```text
/login
/unsubscribe/{token}              public
/dashboard
/contacts  /contacts/lists  /contacts/import  /do-not-message
/sms/campaigns  /sms/campaigns/{id}  /sms/templates  /sms/messages
/email/campaigns  /email/campaigns/{id}  /email/templates  /email/messages
/settings/sender-accounts  /settings/members
/admin/brands                     superuser
```

The current brand is a stored preference: per tab, with the last choice as the
default for new tabs.
