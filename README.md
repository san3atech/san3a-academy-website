# San3a Academy website · صنعة أكاديمي

> **Live at https://san3aacademy.com**, served by the Cloudflare Worker `san3a-academy-website` through the route
> `san3aacademy.com/*` (set in the Cloudflare dashboard; see `wrangler.jsonc`). A push to `main` publishes it:
> Workers Builds builds the site and deploys it in about 2 to 3 minutes. The *Build & deploy (GitHub Pages)*
> workflow still runs on the same pushes and keeps a backup copy on GitHub Pages (custom domain set in
> Settings → Pages); keep it on. The DNS is in San3a Tech's Cloudflare account (nameservers
> `arvind.ns.cloudflare.com` and `olga.ns.cloudflare.com`); GoDaddy only keeps the domain's registration and
> renewal. GitHub Pages' four `A` records (185.199.108–111.153) and the `www` `CNAME` stay in Cloudflare on
> purpose, proxied, for the backup. A Redirect Rule sends `www` to the main domain with a 301, *Always Use
> HTTPS* is on and the SSL mode is *Full* (see [§9](#9-domain-and-dns-san3aacademycom)).

The public website of **San3a Academy**: a multi-page, bilingual (English default, Arabic under `/ar/`) site in the direction of Udacity (program catalog, rich program pages, audience "schools", partners/enterprise, blog), built on the **San3a Academy Brand Manual v1.2**.

It is built and hosted **in the cloud**. Every push to `main` is built twice: Cloudflare Workers Builds deploys the live site, and GitHub Actions publishes the backup on GitHub Pages and runs the link and SEO checks. Nothing has to be built on anyone's computer.

| | |
|---|---|
| Stack | [Astro 5](https://astro.build) static site · plain CSS design tokens · no client framework |
| Hosting | Cloudflare Workers: Worker `san3a-academy-website` on the route `san3aacademy.com/*`, deployed by Workers Builds on every push to `main` · backup on GitHub Pages via `.github/workflows/deploy.yml` (on push + hourly) |
| Editing | [Pages CMS](https://pagescms.org) (`.pages.yml`) or the GitHub web editor |
| Applications | Tally forms, embedded on every program page (UTM & `fbclid` forwarded automatically) |
| Live stats | Google Apps Script "Live API" (aggregate counts only) + hourly snapshot (`public/live/snapshot.json`) |

---

## 1. Hosting and publishing

The live site is the Cloudflare Worker `san3a-academy-website`, in San3a Tech's Cloudflare account:

1. **Workers Builds** is connected to this repository's `main` branch. On every push it runs the build command set in the dashboard (Worker → Settings → Build), then `npx wrangler deploy` publishes `./dist` (see `wrangler.jsonc`). Its build variable `SITE_ORIGIN` is `https://san3aacademy.com`. A deploy takes about 2 to 3 minutes; its log is under the Worker's *Deployments* in the dashboard.
2. The Worker serves `san3aacademy.com/*` through a route set in the dashboard, not in `wrangler.jsonc`. It also answers at `san3a-academy-website.san3atech.workers.dev`, whose canonical links point to the live domain.

The backup is GitHub Pages:

3. The repository is public (GitHub Pages on the free plan needs this), Settings → Pages → Source is **GitHub Actions**, and the custom domain is `san3aacademy.com`. Keep the *Build & deploy (GitHub Pages)* workflow on: it publishes the same branch on every push and every hour, and Actions → *Build & deploy (GitHub Pages)* → *Run workflow* runs it by hand.

If the GitHub build fails, the workflow writes its log to the **`ci-logs`** branch (`build.log`).
After the build, the GitHub workflow runs `npm run check:links` and `npm run check:seo`. A broken internal link, a page missing from `sitemap.xml`, a canonical or hreflang that doesn't point at the page itself, or JSON-LD that doesn't parse stops the GitHub Pages deploy. Workers Builds runs separately and only runs its own build command, so run both checks before you push. Long titles and descriptions only print warnings.

## 2. Editing content (no code)

Open **<https://app.pagescms.org>**, sign in with GitHub and choose this repository. You can edit:

- **Programs:** one file per program (`src/content/programs/*.json`), with English and Arabic side by side: card text, key facts, syllabus modules, projects, FAQs, fees, the Tally form and the pre-selected product.
- **Blog (English / Arabic):** Markdown articles with SEO fields (`src/content/blog/{en,ar}/*.md`). Covers are 1600×900 in `public/images/blog/`.
- **News & events, Alumni stories, Home, Kids/Youth/Educators, About, Impact, Partners** pages.

Every save is a commit. The site rebuilds and goes live in about 1–2 minutes.

**To add a program:** duplicate a program file and change the `slug`, `audience`, `type`, `status`, texts and Tally form. It then appears in the catalog, the mega-menu, its audience page, the footer and the sitemap automatically.

## 3. Applications (Tally)

Program pages embed their Tally form (`site.js → tally`):

| Key | Form |
|---|---|
| `bootcamps` | `jaQ1O4` Employability & Upskilling Bootcamps (ESP32, IoT, Physical AI, CAD, Jewelry) |
| `makerDiploma` | `obyQ8e` Maker Diploma application |
| `girlsMake` | `VL2xLJ` Girls Make scholarship application |
| `eduMakers` | `7XqaE2` EduMakers application (teachers) |
| `studios` | `{ en: aOBVz2, ar: WObLzk }` Learning Studios (parents), one form per language |

The embed forwards the page's query string to the form's hidden fields (`utm_*`, `fbclid`, `originPage`). Each program can pre-select its product through `tally.product`. For this to work, the form's product question must use the `product` hidden field as its default answer.

## 4. Live stats (aggregate only)

Commercial product pages show a **LIVE** strip with these figures:
- sign-ups this week / in the last 30 days
- a 14-day trend
- time of the last sign-up
- governorates reached
- next round, with "few seats left" or "round full" (never seat numbers)

The **catalog cards** show a live badge, and the **home page** shows a live ticker.

**Quickest way (no Google setup):** create a Tally API key (Tally → Settings → API keys) and save it as the repository secret **`TALLY_API_KEY`** (GitHub → Settings → Secrets and variables → Actions). The hourly job then runs `scripts/live-tally.mjs`, which reads only the timestamps of completed submissions and writes the counts into the build. Windows are whole calendar days in Cairo time (7 and 30 days ending today), so the numbers match Tally's own dashboard. Nothing is committed, and no names, phones, e-mails or answers are stored or printed.

The fuller option (next-round dates, seat status, governorates) is the Apps Script Live API. Setup is in [`apps-script/README.md`](apps-script/README.md). In short: deploy `apps-script/LiveApi.gs` as a public web app, then put its URL in `src/data/site.js → liveApi` and in the repository variable **`LIVE_API_URL`**, which the hourly snapshot uses. The API never returns names, phones, e-mails or prices, and it suppresses counts below 3.
Counts older than `liveMaxAgeHours` (6 hours) are hidden, so a stale snapshot never shows as live.

## 5. Analytics

Set `ga4Id` and/or `metaPixelId` in `src/data/site.js`. `public/js/site.js` then sends these events. It never sends names, email addresses, phone numbers, form answers or messages (the searches also keep anything that looks like an email address or a phone number out of the page address), and a click sends one event at most (leaving the program search box also reports a search still waiting, so a click that leaves the page doesn't lose it). The pages listed in `src/lib/analytics.js` (programs for children, and the Girls Make pages about them) load no analytics and send nothing.

| Event | When | Parameters |
| --- | --- | --- |
| `cta_click` | a main button (a `.btn` link) or a program card (`[data-card]`: catalogue and related cards, the home hero's program boxes, a blog post's program card) with no event of its own | `cta_target` (path and #hash only), `section` |
| `whatsapp_click` | any link that opens a WhatsApp chat, and Send in the chat box | `section` (the chat box adds `method`, `topic`) |
| `email_click`, `phone_click` | any `mailto:` / `tel:` link | `section` |
| `language_switch` | the language switch (header, phone menu) | `page_language`: the new language |
| `program_filter` | a filter chip in the catalogue (Clear all sends `all` / `all`) | `filter_name`, `filter_value` |
| `view_search_results` | the catalogue search: 1.5 s after typing stops (at once on Enter or leaving the box), and the 404 page's 'Search our programs'; 3+ letters (digits don't count), once per search, never what looks like an email address or a phone number | `search_term` |
| `video_play` | a Maker Journal video (in place, on Google Drive, the hero's demo), from `journal.js` | `video_id` |
| `form_view`, `form_start`, `generate_lead` | a Tally form loads, is started, is submitted | `form_id`; `generate_lead` adds `method`: `application`, `online_application`, `partner_enquiry` or `waitlist`, by form (`src/lib/analytics.js`). It also fires a Meta `Lead`. |
| `form_new_tab` | "Open the form in a new tab" (not a lead) | `form_id` |
| `sign_up` | the newsletter | `method: newsletter`, `form_id` |
| buttons with `data-track` | `apply_click`, `interest_click`, `online_apply_click`, `online_waitlist`, `signin_click`, `partner_click`, `delivery_toggle`, `online_announce`, `online_hero_click`, `lms_hero_click`, `lms_waitlist`, `contact_copy_email`, `partner_copy_email` | `section`, `link_text` |
| `whatsapp_chat_open` | a tap on the floating WhatsApp button opens the chat box | `section`: `whatsapp_chat` |
| `whatsapp_dismiss` | the floating WhatsApp button is hidden (×, Escape or a swipe) | `method`: `close`, `escape` or `swipe` |

Every event also carries `page_language` and, on program pages, `program`. `section` is a short English name, the same in both languages: the nearest `data-section` on the page, the site's own bars (`header`, `menu`, `footer`, `announcement`, `whatsapp_chat`, `apply_bar`, `subnav`), or else the nearest English id.

In GA4 (Admin → Data streams → the web stream → Enhanced measurement), turn off **Form interactions** (GA4's own `form_start` would mix with the Tally one), **Site search** and, under Page views → advanced settings, **Page changes based on browser history events**. The events above cover them; left on, GA4 would count searches twice, and every filter or search keystroke (they update the address) as a page view. **Outbound clicks** stays on (owner, 23 Dec 2026): clicks on outside links that have no event of their own (social, map, journal and article links) are counted, and WhatsApp and new-tab form links also send GA4's own `click` beside the site's event. If you ever turn off Outbound clicks, Scrolls or File downloads, update "What it collects" in `src/views/PrivacyView.astro` (English and Arabic) in the same change.

## 6. Brand & design system

Every brand value is a CSS token at the top of [`src/styles/global.css`](src/styles/global.css):
- colours: Red, Crimson, Wine, Night, Blush, Plum, plus the audience colours
- the eight-step **stripes**
- shapes, radii and type

Fonts use the brand manual's own free look-alikes (Montserrat ≈ Big John, Arvo, Source Sans 3 ≈ Myriad Pro, Alexandria ≈ GE SS Two). They are self-hosted in `public/fonts/` (SIL OFL, see `OFL.txt`) and declared in `src/lib/fonts.js`, together with size-matched local fallbacks so text doesn't jump when the web font arrives. To switch to the licensed fonts, add the web-licensed files to `public/fonts/`, list them in `src/lib/fonts.js` and change the `--f-*` tokens. Because everything runs on tokens, the upcoming TBG rebrand only needs a token update.

## 7. Structure

```
src/
  content/programs/*.json     programs (EN + AR)
  content/blog/{en,ar}/*.md   blog articles
  content/news/*.json         news & events
  content/stories/*.json      alumni stories & testimonials
  content/pages/*.json        editable page copy (home, audiences, about, impact, partners)
  data/site.js                contact, socials, numbers, Tally ids, live API, analytics
  i18n/ui.js                  interface strings (EN/AR)
  views/*.astro               page templates (one per page type, shared by EN and AR)
  pages/                      routes (EN at /, AR at /ar/)
public/
  images/                     photos, brand assets, blog covers
  js/site.js · js/live.js     menus, filters, Tally embeds, analytics · live stats
  live/snapshot.json          live-stats fallback (refreshed hourly in CI)
apps-script/                  Live API (Google Apps Script) + setup guide
```

## 8. Search engines and link previews

- **One place for the address and the organisation:** `src/data/site.js` → `venue`, `email`, `phone`, `whatsapp`, `socials`, `description`. The footer, the contact page and the structured data (Organization `#org`, WebSite `#website`) all read them. Keep them identical to the Google Business Profile. `phone` and `whatsapp` are empty until a number is published; once filled, the phone and WhatsApp links appear on their own and the number goes into the structured data.
- **Titles:** pages get the ` | San3a Academy` suffix only when the whole title stays within 60 characters. For a long title, give the content an `seoTitle` (programs, blog posts) rather than letting search results cut it.
- **Link previews (WhatsApp, Facebook, LinkedIn):** `scripts/og-images.mjs` (part of `npm run build`) makes a 1200×630 crop in `public/images/og/` for every page photo that is portrait, 4:3 or over 300 KB, framed by the photo's `imageFocus`. Add `ogFocus` (e.g. `"50% 40%"`) next to `image` in a program, case or news file to frame the preview differently from the page.
- **Sitemap dates:** `sitemap.xml` dates each page from its content (`date`/`updated` on posts, `publishedAt`/`updatedAt` on news, an optional `"updated": "YYYY-MM-DD"` on a program or case file), otherwise from the last commit to its content file. Hubs take the newest date of what they list.
- **Feeds:** `/blog/rss.xml` and `/ar/blog/rss.xml` (posts and news).

## 9. Domain and DNS (san3aacademy.com)

Since 23 December 2026 the domain runs on Cloudflare:

- **Registration:** GoDaddy keeps only the registration and renewal. The nameservers are Cloudflare's (`arvind.ns.cloudflare.com`, `olga.ns.cloudflare.com`), and every DNS record is in San3a Tech's Cloudflare account.
- **Live site:** the Worker route `san3aacademy.com/*` sends every request to the Worker `san3a-academy-website` ([§1](#1-hosting-and-publishing)).
- **Backup:** GitHub Pages' four apex `A` records (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and `www` as a `CNAME` to `san3atech.github.io` stay in Cloudflare on purpose, proxied (orange cloud), and GitHub Pages keeps `san3aacademy.com` as its custom domain. Don't remove these records or the custom domain without agreeing it first.
- **Redirects and HTTPS:** a Redirect Rule sends `www.san3aacademy.com` to `https://san3aacademy.com` with a 301, keeping the path and query. *Always Use HTTPS* is on and the SSL mode is *Full*.

The old site's four URLs (`/`, `/edumakers-diploma`, `/get-in-touch`, `/learning-experiences`) are mapped to the new pages in `astro.config.mjs` → `redirects`, so old links, bios and QR codes keep working. They are HTML redirects written at build time, so they work on both hosts. Real 301s, if ever needed, can now be Cloudflare Redirect Rules.

**Checks after a hosting or DNS change**

1. `https://san3aacademy.com/`, `/ar/` and `/programs/maker-diploma/` load with styles and fonts. In the page source, `canonical`, `hreflang`, `og:url`, `og:image` and the JSON-LD `@id`s all start with `https://san3aacademy.com/`. Quick test: `curl -s https://san3aacademy.com/ | grep -c meligyy` prints `0`.
2. `https://san3aacademy.com/robots.txt` names `https://san3aacademy.com/sitemap.xml`, and the sitemap's URLs use the domain.
3. `https://www.san3aacademy.com/` and `http://san3aacademy.com/` redirect to `https://san3aacademy.com/`; `https://meligyy.github.io/san3a-academy-website/programs/maker-diploma/` ends on `https://san3aacademy.com/programs/maker-diploma/`; `/edumakers-diploma`, `/get-in-touch` and `/learning-experiences` (with and without the trailing slash) end on the EduMakers, Contact and Programs pages.
4. Google Search Console: the **Domain** property for `san3aacademy.com` has `https://san3aacademy.com/sitemap.xml` submitted.

**If the Worker breaks:** remove the route `san3aacademy.com/*` in the Cloudflare dashboard (Worker → Settings → Domains & Routes). Cloudflare then sends requests through the proxied records to the GitHub Pages backup. Add the route back once the Worker deploys again.

Still to do: in `astro.config.mjs`, change the local fallback origin to `https://san3aacademy.com` (CI builds set `SITE_ORIGIN`, so this only affects local builds).

## 9b. Accounts and sign-in (/login/)

The header's **Sign in** opens `/login/` (Arabic `/ar/login/`): Google, Apple, Facebook and email, with sign-in
and "create account" on one card. It is `noindex` and not in the sitemap. Everything is set in
`src/data/site.js` → `auth`:

| `mode` | What happens |
|---|---|
| `soon` (now) | Every option works up to the last step, which says accounts open with the LMS and offers the waitlist (Tally). |
| `lms` | Each option goes to the learning platform's own sign-in, so learners have **one account** everywhere. Recommended with Odoo. |
| `firebase` | People sign in on this site with Firebase Authentication. |

**With the Odoo LMS (recommended).** Learners' accounts live in Odoo, so the sign-in should too:
1. In Odoo, install *OAuth Authentication* and turn on Google (Settings → Integrations → OAuth). Facebook and Apple are
   added as OAuth providers with their own app IDs (an Odoo partner such as Softobia can set these up).
2. In `site.js`: `mode: 'lms'` and `lms: { signin: 'https://<lms>/web/login', signup: 'https://<lms>/web/signup' }`
   (add `google`, `apple`, `facebook` with each provider's direct sign-in link if you want one tap, otherwise they open
   the LMS sign-in page). The email field is passed on as `login`, so the LMS form arrives filled in.
3. Set `lmsUrl` and `afterSignIn` to the LMS home.

**Without the LMS (Firebase).** Free up to tens of thousands of monthly users and works on GitHub Pages:
1. console.firebase.google.com → new project → Build → Authentication → Sign-in method: enable Email/Password
   (and Email link), Google, Facebook, Apple.
2. Authentication → Settings → Authorized domains: add `meligyy.github.io` (and `san3aacademy.com` after the cutover).
3. Project settings → Your apps → Web app: copy the config into `site.js` → `firebase: { apiKey, authDomain, projectId, appId }`
   (these values are public by design), and set `mode: 'firebase'`.
4. Providers: **Google** needs nothing more. **Facebook**: create an app at developers.facebook.com (Facebook Login),
   paste its App ID and secret into Firebase, and add Firebase's redirect URL to the app. **Apple**: needs the Apple
   Developer Program (USD 99 a year): a Services ID with "Sign in with Apple", its key, and Firebase's redirect URL.
5. Facebook and Apple ask for a **privacy policy URL** before going live: publish one (e.g. `/privacy/`) first.

Remove a provider from `methods` to hide its button. The page remembers the last method used ("Last used"),
suggests Google for Gmail and Apple for iCloud addresses, catches common email typos, has show/hide password, a
Caps Lock warning, a strength meter on sign-up, sign-in links by email and password reset (Firebase), and returns
people to `?next=/path` after signing in.

## 10. Launch checklist (target: Sun 20 Dec 2026)

- [ ] Repo public, Pages on, custom domain + HTTPS (runbook: §9)
- [ ] Live API deployed; `liveApi` + `LIVE_API_URL` set; dashboard access restricted
- [ ] Tally hidden fields `product` / `originPage` published on all embedded forms
- [ ] GA4 / Meta Pixel ids set; conversions marked in GA4 (`generate_lead`)
- [ ] WhatsApp number and phone in `site.js` (enables the WhatsApp and phone links and adds the number to the structured data)
- [ ] Google Business Profile created or claimed with the same name, address and phone as `site.js`; then replace `mapUrl` with its share link
- [ ] Confirm Maker Diploma Winter 2027 fees text and bootcamp round dates/seats
- [ ] Submit `sitemap.xml` in Google Search Console
