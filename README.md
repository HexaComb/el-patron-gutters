# El Patron Gutters website

Static homepage served by a Cloudflare Worker, deployed from GitHub Actions.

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

## Deploys (GitHub Actions)

`.github/workflows/deploy.yml`:
- every push and pull request: install, type-check, and a `wrangler deploy --dry-run`
- push to `main`: deploys to Cloudflare Workers

One-time setup in the GitHub repo → Settings → Secrets and variables → Actions:

| Secret | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | API token with the **Edit Cloudflare Workers** template |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard → Workers & Pages → Account ID |

The deploy job uses a GitHub environment named `production` (created automatically on first run; add protection rules there if you want manual approval).

## Contact form (Turnstile + Resend)

`POST /api/contact` is ready; the page doesn't have the form markup yet. Until it's configured, it returns `503` with a "call us" message.

1. **Turnstile:** create a widget in the Cloudflare dashboard for the site's domain. The site key goes in the form markup; the secret key is a Worker secret.
2. **Resend:** verify the sending domain, create an API key.
3. Set the secrets once (they persist across deploys):
   ```bash
   npx wrangler secret put TURNSTILE_SECRET_KEY
   npx wrangler secret put RESEND_API_KEY
   ```
4. Set `CONTACT_TO_EMAIL` (comma-separated for several) and `CONTACT_FROM_EMAIL` in `wrangler.jsonc` → `vars`, then push.

The endpoint accepts form-encoded or JSON fields: `name`, `phone`, `location` (required), `email`, `services` (repeatable: `seamless-gutters`, `gutter-replacement`, `gutter-guards`, `downspouts`, `fascia`, `repairs`), `preferred`, `message`, the Turnstile token `cf-turnstile-response`, and a hidden honeypot field `company` that must stay empty. Responses are JSON: `{ ok: true }`, or `{ ok: false, error, errors? }` with per-field messages on `422`.

For local testing, copy `.dev.vars.example` to `.dev.vars`. It uses Cloudflare's always-pass Turnstile test secret.
