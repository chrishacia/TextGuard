# TextGuard

![TextGuard Screenshot](TextGuard-screenshot.png)

**Live Demo:** <https://textguard.chrishacia.com>

A tiny spam detection demo built with **TypeScript**, **React (Vite)**, and **Express**.
No LLMs—just heuristics + a Naive Bayes classifier trained on a small labeled dataset.

> Created as a personal learning exercise and assessment for a potential job.

## Features

- **Client**
  - Textarea posting UI with platform icon toggles (Facebook, X/Twitter, LinkedIn, Instagram)
  - Submit button enabled only when text and a platform are selected
  - Result banner (spam / not spam)
  - History list with filter (“All / Spam / Not Spam”), bulk delete, accordion details
  - Responsive navbar (no Bootstrap JS)
- **Server**
  - `/api/score` accepts `{ text, platforms }`
  - Normalizes text, applies heuristics (links, exclamations, profanity), Naive Bayes probability
  - Returns `{ score, isSpam, platforms }`

## Quick Start (Development)

```bash
git clone git@github.com:chrishacia/TextGuard.git
cd TextGuard
npm install
npm run dev
```

- Client: <http://localhost:5173>
- API: <http://localhost:4000> (proxied in dev; client calls `/api/...`)

## Environment Variables

Create a `.env` in the project root:

```bash
PORT=4000
SPAM_HEURISTIC_WEIGHT=0.3
SPAM_THRESHOLD=0.5
SERVER_DOMAIN=textguard.chrishacia.com
SERVER_PROTOCOL=https
```

All have sensible defaults—tweak as desired.

## Build & Run (Production)

```bash
npm install
npm run build       # Builds client and server, copies client output into server/dist/public
npm start           # Starts Express on PORT (default 4000)
```

Or with PM2:

```bash
pm2 start ecosystem.config.cjs --env production
```

## Manual Deploy (Ubuntu / PM2 / Nginx)

1. **Clone & Install**

   ```bash
   cd /var/www
   git clone git@github.com:chrishacia/TextGuard.git textguard.chrishacia.com
   cd textguard.chrishacia.com
   npm ci --workspaces
   ```

2. **Build**

   ```bash
   npm run build
   ```

3. **Start with PM2**

   ```bash
   pm2 start ecosystem.config.cjs --env production
   ```

4. **Configure Nginx**
   - Redirect HTTP → HTTPS
   - Proxy `textguard.chrishacia.com` to `http://127.0.0.1:4000`
   - Serve client via Express

5. **Enable SSL**

   ```bash
   certbot --nginx -d textguard.chrishacia.com
   ```

---

### Sample Nginx Server Block

```nginx
server {
    listen 80;
    server_name textguard.chrishacia.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name textguard.chrishacia.com;

    ssl_certificate /etc/letsencrypt/live/textguard.chrishacia.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/textguard.chrishacia.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
    }
}
```

## Project Structure

```
/
├─ dist/                   # Built client (Vite)
├─ server/
│  ├─ dist/                # Built server
│  └─ src/                 # Server source
├─ scripts/                # Deployment scripts
├─ package.json
├─ ecosystem.config.cjs
├─ .env
└─ README.md
```

The production site is indexable: `public/robots.txt` (Allow + Sitemap line) and `public/sitemap.xml` live in `public/` and are served by Express before the SPA fallback.

## License

MIT © Christopher Hacia <https://chrishacia.com>

## Umami scan funnel

Tracking is on in production builds. Set `VITE_ANALYTICS_ENABLED=false` at build
time to turn it off. The words on `/privacy` are approved text: do not edit them
without Chris's yes.
Only the TextGuard demo hostname uses the Apps property
`31085ccd-d1c0-4cf6-86b1-120430377cf3`. Do Not Track, Global Privacy Control
and the stored Umami disable preference suppress the tracker.

The success funnel is the Home pageview followed by `scan_started` and
`scan_completed`. `scan_failed` counts an unsuccessful scoring request.
Home, About and Privacy pageviews support journeys. Each scan event contains a
fixed page and name. `public/studio-track.js` (the shared studio script, copied
unchanged from chrishacia/studio-deploy) adds `session_exit`, `scroll_depth`,
`outbound_link`, `form_start`, `client_error` and `not_found`. The scoring text,
classifications, platform choices, history identifiers and error responses are
outside the analytics interface.
