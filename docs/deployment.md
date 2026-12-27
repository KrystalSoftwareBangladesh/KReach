# Deployment

The web app is built into static files and served by nginx. No Node service
runs on the server. The server itself is set up as described in
`docs/deployment.md` of the backend repository (its section 5 is this page).

Replace `app.example.com` and `api.example.com` with your names. Both must be
on the same domain, or sign-in will not survive a reload.

## Build and publish

Needs Node 24.15 or newer in the 24 line and pnpm (`corepack enable`), for
example installed with `nvm` for the `kreach` user. First time:

```bash
sudo install -d -o kreach -g kreach /var/www/kreach
sudo -u kreach -H bash
cd /srv/kreach
git clone https://github.com/KrystalSoftwareBangladesh/KReach.git web
exit
```

For the first and every later release, as the `kreach` user:

```bash
cd /srv/kreach/web
git pull
pnpm install --frozen-lockfile
NUXT_PUBLIC_API_BASE=https://api.example.com/api/v1/ pnpm generate
cp -r .output/public/. /var/www/kreach/
```

**The API address is fixed when building**, so changing it means building
again. It must end with a slash. Older hashed files are left in place, so
pages already open keep working.

## nginx

`deploy/nginx-web.conf` serves the files. Every address that is not a file
answers with `200.html`, so links such as `/unsubscribe/{token}` work. The
page itself is not cached; the hashed files under `/_nuxt/` are.

## Check

- `https://app.example.com` shows the sign-in page.
- Sign in and reload: you stay signed in.
- Open `https://app.example.com/unsubscribe/x`: it says the link is not valid.
