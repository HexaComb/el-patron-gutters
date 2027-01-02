// Secrets live outside wrangler.jsonc (`wrangler secret put` / .dev.vars),
// so they are typed here as optional: the endpoint must work out whether
// it has been configured yet.
type Secrets = {
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
};
type AppEnv = Env & Secrets;

const MAX_FIELD = 2000;
const CONTACT_HOSTS = new Set(["elpatrongutters.com", "www.elpatrongutters.com"]);
const CONTACT_METHODS = new Set(["Call", "Text", "Email"]);
const SERVICES = new Set([
  "gutter-installs",
  "downspouts",
  "leaf-guards",
  "fascia",
  "underground-drains",
]);

const SERVICE_LABELS: Record<string, string> = {
  "gutter-installs": "Gutter Installs",
  "downspouts": "Downspouts",
  "leaf-guards": "Leaf Guards",
  "fascia": "Fascia Repair & Replacement",
  "underground-drains": "Underground Drain Systems",
};

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") return handleContact(request, env, url);
    if (url.pathname.startsWith("/api/")) return json({ ok: false, error: "Not found" }, 404);
    if (url.pathname === "/video/javier-story.mp4") return serveStory(request, env.ASSETS);
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<AppEnv>;

// The static asset binding returns the entire MP4 for a Range request.
// Support the single byte ranges used by video players, including Safari's initial probe.
async function serveStory(request: Request, assets: Fetcher): Promise<Response> {
  const asset = await assets.fetch(request);
  if (asset.status !== 200) return asset;

  const headers = new Headers(asset.headers);
  headers.set("Accept-Ranges", "bytes");
  const range = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get("Range") ?? "");
  const ifRange = request.headers.get("If-Range");
  if (request.method !== "GET" || !asset.body || !range || (!range[1] && !range[2]) ||
      (ifRange && ifRange !== headers.get("ETag") && ifRange !== headers.get("Last-Modified"))) {
    return new Response(asset.body, { headers });
  }

  // Local asset bindings can omit Content-Length. Measure the file only in that case.
  const buffer = asset.headers.has("Content-Length") ? null : await asset.blob();
  const size = buffer?.size ?? Number(asset.headers.get("Content-Length"));
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start > end) {
    if (!buffer) await asset.body.cancel();
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }

  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  if (buffer) return new Response(buffer.slice(start, end + 1), { status: 206, headers });
  if (start === 0 && end === size - 1) return new Response(asset.body, { status: 206, headers });

  // Forward only the requested bytes without buffering the whole video in the Worker.
  const { readable, writable } = new FixedLengthStream(end - start + 1);
  let offset = 0;
  const slice = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      const from = Math.max(0, start - offset);
      const to = Math.min(chunk.length, end + 1 - offset);
      if (from < to) controller.enqueue(chunk.subarray(from, to));
      offset += chunk.length;
      if (offset > end) controller.terminate();
    },
  });
  asset.body.pipeThrough(slice).pipeTo(writable).catch(() => { /* Client disconnected or sought again. */ });
  return new Response(readable, { status: 206, headers });
}

type Lead = {
  name: string;
  phone: string;
  email: string;
  location: string;
  services: string[];
  message: string;
  preferred: string;
};

async function handleContact(request: Request, env: AppEnv, url: URL): Promise<Response> {
  if (request.method !== "POST") {
    return json({ ok: false, error: "Method not allowed" }, 405, { Allow: "POST" });
  }

  // Only accept submissions from this site's own pages.
  const origin = request.headers.get("Origin");
  if (!CONTACT_HOSTS.has(url.hostname) || origin !== url.origin) {
    return json({ ok: false, error: "Forbidden" }, 403);
  }

  if (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL || !env.CONTACT_FROM_EMAIL || !env.TURNSTILE_SECRET_KEY) {
    return json({ ok: false, error: "The contact form isn't set up yet. Please call (559) 840-9589." }, 503);
  }

  let fields: Record<string, string | string[]>;
  try {
    fields = await readFields(request);
  } catch {
    return json({ ok: false, error: "Couldn't read the form." }, 400);
  }

  // Honeypot: real visitors never see or fill the "company" field.
  if (str(fields.company)) return json({ ok: true });

  // Require a fresh token for this action and exact production hostname.
  const token = fields["cf-turnstile-response"];
  if (typeof token !== "string" || !await verifyTurnstile(token, env.TURNSTILE_SECRET_KEY, request.headers.get("CF-Connecting-IP"), url.hostname)) {
    return json({ ok: false, error: "Please complete the verification and try again." }, 403);
  }

  const lead: Lead = {
    name: str(fields.name),
    phone: str(fields.phone),
    email: str(fields.email),
    location: str(fields.location),
    services: list(fields.services).filter((s) => SERVICES.has(s)),
    message: str(fields.message),
    preferred: str(fields.preferred),
  };

  const errors: Record<string, string> = {};
  if (!lead.name) errors.name = "Enter your name.";
  if (lead.phone.replace(/\D/g, "").length < 10) errors.phone = "Enter a 10-digit phone number.";
  if (!lead.location) errors.location = "Enter your street address or city.";
  if (!CONTACT_METHODS.has(lead.preferred)) errors.preferred = "Select a contact method.";
  if (lead.preferred === "Email" && !lead.email) errors.email = "Enter your email so Javier can reply.";
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) errors.email = "Enter a valid email or leave it blank.";
  if (Object.keys(errors).length) return json({ ok: false, error: "Please fix the highlighted fields.", errors }, 422);

  const sent = await sendLeadEmail(lead, env).catch(() => false);
  if (!sent) {
    return json({ ok: false, error: "Something went wrong sending your request. Please call (559) 840-9589." }, 502);
  }
  return json({ ok: true });
}

async function readFields(request: Request): Promise<Record<string, string | string[]>> {
  const type = request.headers.get("Content-Type") || "";
  if (type.includes("application/json")) {
    const body = (await request.json()) as Record<string, unknown>;
    const out: Record<string, string | string[]> = {};
    for (const [k, v] of Object.entries(body)) {
      if (typeof v === "string") out[k] = v;
      else if (Array.isArray(v)) out[k] = v.filter((x): x is string => typeof x === "string");
    }
    return out;
  }
  const form = await request.formData();
  const out: Record<string, string | string[]> = {};
  for (const key of new Set(form.keys())) {
    const values = form.getAll(key).filter((v): v is string => typeof v === "string");
    out[key] = values.length > 1 ? values : (values[0] ?? "");
  }
  return out;
}

async function verifyTurnstile(token: string, secret: string, ip: string | null, hostname: string): Promise<boolean> {
  if (!token || token.length > 2048 || !CONTACT_HOSTS.has(hostname)) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return false;
    const data = await res.json() as { success?: boolean; action?: string; hostname?: string };
    return data.success === true && data.action === "contact" && data.hostname === hostname;
  } catch {
    return false;
  }
}

async function sendLeadEmail(lead: Lead, env: AppEnv): Promise<boolean> {
  const serviceNames = lead.services.map((s) => SERVICE_LABELS[s] || s).join(", ");
  const rows: [string, string][] = [
    ["Name", lead.name],
    ["Phone", lead.phone],
    ["Email", lead.email || "—"],
    ["Address / city", lead.location],
    ["Services", serviceNames || "—"],
    ["Preferred contact", lead.preferred || "—"],
    ["Message", lead.message || "—"],
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");
  const phoneDigits = lead.phone.replace(/\D/g, "");
  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;color:#111">
      <h2 style="margin:0 0 16px;border-bottom:3px solid #C46A2B;padding-bottom:8px">New Free Estimate Request</h2>
      <table cellpadding="8" cellspacing="0" style="width:100%;border-collapse:collapse">
        ${rows
          .map(([k, v]) => {
            const cell = k === "Phone" && phoneDigits.length >= 10
              ? `<a href="tel:${esc(phoneDigits)}" style="color:#9A4E1C;font-weight:700">${esc(v)}</a>`
              : esc(v).replace(/\n/g, "<br>");
            return `<tr style="border-bottom:1px solid #e5e0d8"><th align="left" valign="top" style="width:150px;color:#555">${esc(k)}</th><td>${cell}</td></tr>`;
          })
          .join("")}
      </table>
    </div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.CONTACT_FROM_EMAIL,
      to: env.CONTACT_TO_EMAIL.split(",").map((s) => s.trim()).filter(Boolean),
      reply_to: lead.email || undefined,
      subject: `Estimate request: ${lead.name} (${lead.location})`,
      text,
      html,
    }),
  });
  if (!res.ok) console.error("Resend error", res.status, await res.text());
  return res.ok;
}

function str(v: string | string[] | undefined): string {
  const s = Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
  return s.trim().slice(0, MAX_FIELD);
}

function list(v: string | string[] | undefined): string[] {
  if (!v) return [];
  return (Array.isArray(v) ? v : [v]).map((s) => s.trim()).filter(Boolean);
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
}
