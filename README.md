# El Patron Gutters website

Static homepage served by a Cloudflare Worker.

```
public/            the site (index.html, gutter-fx.js, img/, video/) — served as static assets
src/index.ts       Worker code; only /api/* runs here (contact form endpoint)
wrangler.jsonc     Worker config
docs/              website spec + Lovable prompt
source-media/      raw Instagram photos and reels the site was built from (not deployed)
```

## Local development

```bash
npm install
npm run dev        # http://localhost:8787
```

npm 12 blocks dependency install scripts by default; `package.json` → `allowScripts` already approves the three Wrangler needs (esbuild, workerd, fsevents). If you bump Wrangler and `npm run dev` fails to start, run `npm install-scripts ls` and approve the new versions.

## Manual deployment

Run `npm run deploy` to deploy the site to Cloudflare Workers.

## Contact form (Turnstile + Resend)

`POST /api/contact` is ready; the page doesn't have the form markup yet. Until it's configured, it returns `503` with a "call us" message.

1. **Turnstile:** create a widget in the Cloudflare dashboard for the site's domain. The site key goes in the form markup; the secret key is a Worker secret.
2. **Resend:** verify the sending domain, create an API key.
3. Set the secrets once (they persist across deploys):
   ```bash
   npx wrangler secret put TURNSTILE_SECRET_KEY
   npx wrangler secret put RESEND_API_KEY
   ```
4. Set `CONTACT_TO_EMAIL` (comma-separated for several) and `CONTACT_FROM_EMAIL` in `wrangler.jsonc` → `vars`, then run `npm run deploy`.

The endpoint accepts form-encoded or JSON fields: `name`, `phone`, `location` (required), `email`, `services` (repeatable: `seamless-gutters`, `gutter-replacement`, `gutter-guards`, `downspouts`, `fascia`, `repairs`), `preferred`, `message`, the Turnstile token `cf-turnstile-response`, and a hidden honeypot field `company` that must stay empty. Responses are JSON: `{ ok: true }`, or `{ ok: false, error, errors? }` with per-field messages on `422`.

For local testing, copy `.dev.vars.example` to `.dev.vars`. It uses Cloudflare's always-pass Turnstile test secret.
