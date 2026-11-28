# El Patron Gutters — Website Spec

> **Source note:** No discovery form has been submitted yet. Everything below comes from the client's public Instagram (@elpatrongutters: bio, 28 post captions, and the "⭐️Reviews⭐️" story highlight), pulled 2026-11-27. Anything Instagram doesn't answer is marked `{{PLACEHOLDER}}` in the Assets table (section 8) and must be confirmed with the client before launch. When the discovery form arrives, it overrides this document.

Stack: Lovable + TanStack Start (SSR). SEO/AEO/GEO and ADA/WCAG 2.2 AA are required, not optional.

---

## 1. Project overview

| | |
|---|---|
| **Business name** | El Patron Gutters |
| **Owner** | Javier (goes by "Javi" with customers; last name `{{OWNER_LAST_NAME}}`) |
| **What they do** | Seamless gutter installation and repair for homes: custom-run on site from coil, 5" and 6" K-style, plus downspouts, gutter guards/screens, removal of old systems, fascia repair and painting, and color matching. |
| **License** | CSLB #1161479 (licensed California contractor) |
| **Service area** | Central Valley & Central Coast, California. Fresno and Clovis named most often. Full city list `{{SERVICE_AREA_CITIES}}`. |
| **Phone** | (559) 840-9589 (from the Instagram bio, "Free Estimates") |
| **Domain** | `{{DOMAIN}}` |
| **Primary goal** | Generate free-estimate requests from homeowners. |
| **Secondary goal** | Build trust with proof (finished-job photos, real reviews, the "finish carpenter" craftsmanship story) so El Patron isn't judged only on price. The client says it outright: *"We might not be the cheapest."* |
| **Target audience** | Homeowners in Fresno/Clovis and surrounding Central Valley and Central Coast towns: new-build owners who need gutters added, and owners of older homes with failing gutters (overflowing, sagging, leaking miters, flooded yards, rotted fascia). |
| **Primary conversion** | "Get a Free Estimate": click-to-call (559) 840-9589 or the estimate form. |

### Differentiators (taken from their own captions)
1. **A finish carpenter's eye.** Javier was a finish carpenter before he started El Patron, and that precision shows up in every install.
2. **Seamless, custom-made on site.** Run from coil through their own machine for an exact fit.
3. **Details other installers skip:** hidden hangers every 2 ft, gutter tucked under the flashing, sealed end caps, hand-fabricated end caps, custom cuts tight to the stucco, proper pitch, no leaking miters.
4. **Fascia checked first.** They repair and paint rotted fascia before the new gutters go up.
5. **Transparency.** They show the homeowner the problems with photos before quoting.
6. **Color matching**, including two-tone homes.
7. **Community-minded.** The 2026 Thanksgiving giveaway (three $150 gift cards for families in need).

---

## 2. Site structure

Default Babbage scope: four pages.

| Route | Page | Purpose |
|---|---|---|
| `/` | Home | Promise, proof, services overview, reviews, estimate CTA |
| `/about` | About | Javier's story (finish carpenter → El Patron), the El Patron standard, community |
| `/services` | Services | Each service as a section with anchor IDs, the process, FAQ |
| `/contact` | Contact | Estimate form, phone, service area, license |

**Extra pages (additional charge, only if the client asks):**
- `/gallery` or `/our-work`: before/after project gallery. Their feed is mostly before/after content, so this is the most likely add-on. Until then, a gallery strip on Home covers it.
- Per-city landing pages (e.g., `/gutters-fresno`, `/gutters-clovis`) for local SEO.

**Out of scope (client-specific):**
- Spanish version of the site. The brand name suggests a bilingual audience, but no Spanish content appears on their Instagram. **Ask the client.** If yes, it's a scope add.
- Embedding Instagram reels/video. Use still images at launch to protect LCP. A lazy-loaded reel embed could be added later.

**Global header:** Logo (left) · Services · About · Contact · phone link `(559) 840-9589` · primary button **"Free Estimate"** → `/contact#estimate`. On mobile, the header collapses to Logo + phone icon button + menu button, and a sticky bottom bar shows "Call" / "Free Estimate."

**Footer:** Logo, one-line promise, phone, service area, CSLB #1161479, nav links, Instagram link, © year, accessibility statement link.

---

## 3. Page-by-page content

Copy stays in the client's voice: plain, confident, a bit of swagger, short sentences. Use their own lines wherever possible.

### Home `/`
**Key message:** Anybody can install gutters. Not everybody takes pride in the finish.

1. **Hero.** Full-bleed finished-job photo (see Assets: `hero`).
   - H1: **"Seamless gutters, finished like fine carpentry."**
   - Sub: "Custom seamless gutters, downspouts, and gutter guards for homes across the Central Valley and Central Coast. Built by a former finish carpenter who sweats the details."
   - CTAs: **Get a Free Estimate** (primary) · **Call (559) 840-9589** (secondary)
   - Trust line: ★★★★★ 5-star Google reviews · Licensed CSLB #1161479 · Fresno & Clovis
2. **"Anybody can install gutters."** Short manifesto block using the client's own words: *"Anybody can install gutters. Not everybody takes pride in the finish. Clean cuts, straight lines, proper pitch, solid fastening, sealed corners — and leaving every job looking like it belongs on the home."*
3. **Services overview.** Six cards linking to `/services#…`: Seamless Gutter Installation · Gutter Replacement · Gutter Guards & Screens · Downspouts & Drainage · Fascia Repair & Painting · Gutter Repair & Leak Fixes.
4. **The details we don't skip.** Unnumbered spec list (diamond bullets) with a close-up photo: hidden hangers every 2 ft · tucked under the flashing · sealed, hand-fabricated end caps · custom miters with no leaks · cuts tight to the stucco · fascia checked first.
5. **Before / after feature.** The Clovis story (post #1): *"Rain showed us exactly what was wrong at this Clovis home…"* Flooded yard and rotted fascia from a bad install, replaced with 6" K-style plus guard. Closing line: "Next rain, he's not thinking about his yard. That's the whole point."
6. **Reviews.** 3–6 review cards (verbatim, see Assets). Link to the Google profile `{{GOOGLE_REVIEWS_URL}}`.
7. **How it works.** 1) Free estimate walk-through, with photos of what we find. 2) Pick your size, style, and color. 3) Custom-made on site and installed, usually in a day. 4) Clean-up and final walk-through.
8. **Recent work.** Gallery strip of 6–8 finished-job photos.
9. **Final CTA band.** "Ready for gutters that look like they belong on your home?" → Free Estimate + phone.

### About `/about`
**Key message:** A finish carpenter who started a gutter company, and it shows.
1. H1: **"Built by a finish carpenter."**
2. Story, adapted from posts #3 and #4: "Before I started El Patron Gutters, I worked as a finish carpenter, where precision and attention to detail were everything. That same craftsmanship carries over into every gutter installation we do." Include the customer-compliment anecdote (post #3) and "We're just getting started." Photo: Javier on the job (`about-portrait`).
3. **The El Patron Standard.** Quality materials, proper installation, craftsmanship that speaks for itself. Three pillars: Precision · Honesty (we show you the problem with photos) · Clean finish.
4. **Licensed & local.** CSLB #1161479, Fresno-based, serving the Central Valley & Central Coast. Insurance details `{{INSURANCE_STATEMENT}}`.
5. **In the community.** Thanksgiving 2026 giveaway: "Three $150 gift cards to put Thanksgiving dinner on the table for families in need." Only include it if the client approves.
6. CTA band.

### Services `/services`
**Key message:** Everything that keeps rainwater where it belongs: away from your home.
H1: **"Gutter services for Central Valley homes."** One H2 section per service, each with an anchor ID, a photo, 2–4 sentences, and an inline CTA:
- `#seamless-gutters`: Seamless gutter installation. 5" and 6" K-style, run from coil on site for a precise fit, color options. `{{MATERIALS_AND_COLORS}}`
- `#gutter-replacement`: Removal of old gutters (they've removed 40-year-old systems) and full replacement.
- `#gutter-guards`: Gutter guards and screens. "The water goes where it's supposed to, and the leaves stay out."
- `#downspouts`: Downspouts and drainage. "Rainwater flows where it belongs — away from your home." Clean bends, secure fastening.
- `#fascia`: Fascia repair and painting. Rotted fascia is replaced or refurbished and painted before installation.
- `#repairs`: Repairs and leak fixes. Overflowing, sagging, leaking corners and downspouts.
**Process** (same four steps as Home). **FAQ** (question-phrased H2s for AEO, see §6).

### Contact `/contact`
1. H1: **"Get your free gutter estimate."**
2. Estimate form `#estimate`: Name*, Phone*, Email, Street address or city*, Service needed (checkbox group), Message, Preferred contact method (call/text/email). Submit: "Request My Free Estimate." Form backend and recipient `{{FORM_RECIPIENT_EMAIL}}`.
3. Side panel: phone (click-to-call and click-to-text), hours `{{HOURS}}`, service area, CSLB #1161479, Instagram.
4. Short note: "Prefer to text? Send a photo of your gutters to (559) 840-9589 and we'll take a look." (Confirm the client is OK with texts.)

---

## 4. Design direction

- **Theme:** Dark-dominant, matching the black-and-white logo, with warm light sections for reading. Workwear and craftsman feel rather than corporate: think stamped steel, carpenter's pencil, job-site signage.
- **Logo:** The hand-lettered "El Patron Gutters" mark, white on black. Request a vector (SVG/AI) master; the only copy we have is a 913×913 JPG profile picture.

**Palette (proposed, derived from the logo plus the copper gutters in their work photos):**

| Token | Hex | Use |
|---|---|---|
| `ink` | `#111111` | Primary dark background, body text on light |
| `bone` | `#F3EEE5` | Light section background, text on dark |
| `copper` | `#C46A2B` | Accents on **dark** backgrounds only (rules, icons, large display text) |
| `copper-light` | `#E08A45` | Primary button fill (with `ink` text), links on dark |
| `copper-dark` | `#9A4E1C` | Links and accent text on **light** backgrounds |
| `steel` | `#8A8F96` | Muted text on dark |
| `steel-dark` | `#5B6067` | Muted text on light |

**AA contrast check:**

| Pair | Ratio | Result |
|---|---|---|
| bone on ink | 16.34:1 | ✅ AAA |
| copper on ink | 4.89:1 | ✅ AA normal text |
| copper-light on ink / ink on copper-light (button) | 7.10:1 | ✅ AAA |
| copper-dark on bone | 5.22:1 | ✅ AA |
| steel on ink | 5.80:1 | ✅ AA |
| steel-dark on bone | 5.48:1 | ✅ AA |
| **copper on bone** | **3.34:1** | ❌ **Fails for body text.** On light backgrounds, use it only for ≥24px display text or non-text decoration (passes the 3:1 large-text/UI threshold); use `copper-dark` for text and links. |

- **Typography:** Display: **Big Shoulders Display** (condensed, industrial signage) for headings and numbers. Body: **Archivo**. Both are on Google Fonts. The hand-lettered logo carries the personality; the type stays sturdy and readable around it.
- **Imagery:** Their own job photos only, no stock. Prefer the full-resolution photo posts (3072×4096). Crop out burned-in Instagram text overlays (post covers 00, 03, 05, etc.) or don't use those frames.
- **Inspiration site:** `{{INSPIRATION_URL}}`, not supplied yet.
- **Components:** sticky header with a phone link; mobile sticky call/estimate bar; service cards; unnumbered "details" list; **never number cards or non-sequential lists**; before/after pair; review cards; gallery strip; FAQ accordion (`<details>`); estimate form with inline validation.

---

## 5. Brand voice & tone

From the captions: **confident, proud, plain-spoken, detail-obsessed, honest.** First-person Javier ("I take pride…") for the About story; "we" everywhere else. Short punchy lines ("No shortcuts. Just quality work."). Occasional swagger, never trash-talking competitors by name. Avoid corporate filler ("solutions," "industry-leading"). Emoji stay on Instagram, not the site.

Signature lines to reuse: *"Anybody can install gutters. Not everybody takes pride in the finish."* · *"The difference is in the details."* · *"No shortcuts. Just quality work."* · *"Quality You Can Trust."* · *"We want to finish it right."*

---

## 6. Technical / SEO / AEO / GEO

**Per-route metadata** (title ≤60, description ≤155, canonical `https://{{DOMAIN}}/route`, OG title/description/image, `twitter:card=summary_large_image`):

| Route | Title | Description |
|---|---|---|
| `/` | Seamless Gutters Fresno & Clovis \| El Patron Gutters | Custom seamless gutters, downspouts & gutter guards for Central Valley and Central Coast homes. Licensed CSLB #1161479. Free estimates: (559) 840-9589. |
| `/about` | About Javier & El Patron Gutters \| Fresno, CA | A former finish carpenter bringing precision to every gutter install. Licensed, local, and proud of the finish. Serving the Central Valley & Central Coast. |
| `/services` | Gutter Installation, Guards & Repair \| El Patron Gutters | Seamless 5" & 6" K-style gutters, replacement, gutter guards, downspouts, fascia repair and leak fixes across Fresno, Clovis & the Central Valley. |
| `/contact` | Free Gutter Estimate \| El Patron Gutters, Fresno CA | Request a free gutter estimate. Call or text (559) 840-9589 or send the form. Serving Fresno, Clovis, the Central Valley & Central Coast. |

OG image: a 1200×630 crop of the hero photo with the logo.

**JSON-LD:**
- Site-wide: `HomeAndConstructionBusiness` (a `LocalBusiness` subtype) with `name`, `telephone: +1-559-840-9589`, `url`, `logo`, `image`, `areaServed` (Fresno, Clovis, + `{{SERVICE_AREA_CITIES}}`), `sameAs: ["https://www.instagram.com/elpatrongutters/"]`, `hasCredential` / `identifier` for CSLB #1161479, and `address` only if the client wants a public address (`{{BUSINESS_ADDRESS}}`). Add `aggregateRating` **only** after it's sourced from the Google Business Profile with a real count.
- `/services`: one `Service` per section (`serviceType`, `provider` → the business, `areaServed`), plus `FAQPage`.
- `/about`: `AboutPage` + `Person` (Javier, `jobTitle: Owner`).
- `/contact`: `ContactPage`.

**AEO/GEO: question H2s with a direct 1–2 sentence answer** (Services FAQ, from things the client has explained in captions):
- *How long do gutters last?* "Gutters can last around 30 years, but nothing is maintenance-free. Check for leaks after every rainfall, especially at corners and downspouts."
- *What's the difference between 5-inch and 6-inch gutters?* `{{CLIENT_TO_CONFIRM}}`: 6" carries more water for big roofs and heavy runoff. Draft the answer and confirm wording with Javier.
- *Why are seamless gutters better?* They're made in one continuous piece on site, so there are no seams along the run to leak. Only the corners are joined, and those are sealed.
- *Do you fix fascia before installing gutters?* "Yes. We check your fascia first and repair or paint it so the new gutters have solid backing."
- *How long does installation take?* Most homes are done in a day; larger replacements take a couple of days (from reviews: "completed in one day," "completed in just a couple days").
- *Do you offer free estimates?* Yes. Call or text (559) 840-9589.

**Build requirements:** semantic landmarks (`header`, `nav`, `main`, `footer`); exactly one H1 per page with no skipped levels; clean crawlable routes; `sitemap.xml` + `robots.txt`; images in AVIF/WebP with explicit width/height, lazy-loaded below the fold; hero image preloaded with `fetchpriority="high"`; LCP < 2.5s on mobile 4G; CLS < 0.1; `tel:` links formatted `tel:+15598409589`.

---

## 7. Accessibility (WCAG 2.2 AA) build/QA checklist
- [ ] Contrast per the §4 table; `copper` never used for body text on `bone`.
- [ ] Every action works by keyboard alone; visible 2px+ focus ring (`copper-light` on dark, `copper-dark` on light).
- [ ] Focused elements are never hidden behind the sticky header or mobile call bar (2.4.11/2.4.12): set `scroll-padding-top` and `scroll-padding-bottom`.
- [ ] "Skip to main content" link is the first focusable element.
- [ ] Targets ≥24×24px (2.5.8); the phone icon button and menu button are 44×44.
- [ ] Accessible names include the visible label (e.g., aria-label "Call (559) 840-9589" on the call button).
- [ ] Form: a `<label>` for every field, required fields marked in text (not just color), errors tied to fields with `aria-describedby`, success and error messages announced in an `aria-live="polite"` region, no CAPTCHA puzzle (use a honeypot or Turnstile invisible mode).
- [ ] Alt text describes the work ("Dark bronze seamless gutter and downspout on a white board-and-batten home in Clovis"); decorative textures get `alt=""`.
- [ ] Before/after shown as two labeled images, not a drag-only slider. If a slider is added, it needs a keyboard/button alternative (2.5.7).
- [ ] FAQ uses native `<details>/<summary>`.
- [ ] Respects `prefers-reduced-motion` (no parallax or auto-advancing carousels).
- [ ] Information is never conveyed by color alone; star ratings include text ("5 out of 5 stars").
- [ ] Accessibility statement linked in the footer.

---

## 8. Assets

| Asset | Status | Where used |
|---|---|---|
| Logo (JPG, 913×913, white on black) | ✅ Supplied (Instagram profile pic) → `ig/elpatron-logo-profile.jpg` | Header, footer, OG |
| Logo vector (SVG/AI) | ❌ Client to supply | Everything, for crisp rendering |
| Job photography: 28 images | ✅ Pulled from Instagram → `ig/` folder | See picks below |
| Hero photo | ✅ `ig/elpatron-07` (white board-and-batten home, black gutters, brick base) or `ig/elpatron-26` (black gutters on wood-ceiling patio) | Home hero |
| About portrait | ✅ `ig/elpatron-00` / `-05` (Javier on job; **crop out text overlay**), better: request a clean photo | About |
| Gallery picks | ✅ 07, 12, 14, 16, 17, 18, 21, 25, 26 | Home gallery, Services |
| Process/detail shots | ✅ 02 (miter cut), 13 (gutter machine), 15 (downspout), 20 (coil), 22 (52 ft run): video stills, ~720px, small sizes only | Details section, Services |
| Before shots | ✅ 19 (debris-packed gutter), 27 (rotted fascia), 01 (flooded yard) | Before/after |
| Reviews (verbatim, Google, via IG highlight) | ✅ 8 captured below; reviewer names **not visible** | Home reviews |
| Owner last name | `{{OWNER_LAST_NAME}}` | About, Person schema |
| Email for form leads | `{{FORM_RECIPIENT_EMAIL}}` | Contact form |
| Business hours | `{{HOURS}}` | Contact, schema |
| Public address (or service-area-only) | `{{BUSINESS_ADDRESS}}` | Schema, footer |
| Full service-area city list | `{{SERVICE_AREA_CITIES}}` | Footer, schema, FAQ |
| Google Business Profile URL + review count | `{{GOOGLE_REVIEWS_URL}}` | Reviews, schema |
| Insurance statement | `{{INSURANCE_STATEMENT}}` | About |
| Materials, brands, color options, warranty | `{{MATERIALS_AND_COLORS}}`, `{{WARRANTY}}` | Services |
| Domain | `{{DOMAIN}}` | Canonicals, sitemap |
| Inspiration site | `{{INSPIRATION_URL}}` | Design reference |
| Spanish-language site? | ❓ Ask client | Scope |
| Permission to quote reviewer first names / use the Thanksgiving giveaway | ❓ Ask client | Reviews, About |

### Reviews captured (verbatim; keep spelling fixes minimal and confirm with client)
1. "Javier is an absolute professional. Great work that lasts. If you need your gutters done and done right the first time — reach out to them. Javier will take care of you."
2. "Excellent price, was on time did an excellent job. Would highly recommend Javier. It doesn't get any better than the job they did."
3. "Great job all completed in one day."
4. "The bid for the total removal of the 40 year old gutters and replacements with new color matching and refurbishing the fascia was very reasonable. The work was excellent and completed in just a couple days. The communication was next to none with constant calls and text messages. I will recommend this company to my friends."
5. "Very good with timing and installation and great work over all! Communication was on point. Definitely recommend them for your gutters plus reasonable pricing. They get the job done!!!"
6. "El Patron Gutters is a reliable company for all your gutter needs! Javier and his team completed the job efficiently and meticulously. They installed 220 feet of gutters with six downspouts, and everything turned out spotless and looks fantastic. If you're seeking high-quality work, don't hesitate to contact Javier!"
7. "Excellent service and outstanding workmanship! After I accepted the estimate, Javier promptly scheduled the installation and provided several color options to help me choose the best match for my home. The rain gutters look beautiful, and the job was completed on time. Very professional, reliable, and easy to work with. Highly recommended!"
8. "Call him out to do a gutter replacement and did an excellent job. He was willing to fix the issue and adjust the payment to lower. NICELY DONE."
9. "Javi and his crew provide a great service, and good communication. Color matched the 2 tone house. I would definitely recommend!"

> Review #4's "communication was next to none" reads as a typo for "second to none"; confirm before publishing or quote only the other sentences.
