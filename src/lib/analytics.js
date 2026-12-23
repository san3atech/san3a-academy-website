// Analytics settings shared by the pages (Base.astro) and the privacy policy (PrivacyView.astro).
// The events themselves are sent by public/js/site.js (and journal.js through it); see the README.
import { site } from '../data/site.js';

// Pages that load no Google Analytics (or Meta Pixel) and send no events at all: the pages of our programs
// for children, and the Girls Make pages about them (owner, 23 Dec 2026). Language-neutral paths: the Arabic
// page (/ar/...) follows its English one. The privacy policy says so; keep the two in step.
export const NO_ANALYTICS = new Set([
  '/programs/learning-studios/',
  '/programs/girls-make/',
  '/news/girls-make-2027-applications-open/',
  '/blog/girls-make-2027-how-to-apply/',
  '/blog/girls-in-stem-egypt/', // a Girls Make article about a participant (owner, 23 Dec 2026)
  '/partners/cases/girls-make-chevron/',
]);
export const tracked = (path) => !NO_ANALYTICS.has(path);

// What kind of lead each Tally form brings: generate_lead's `method`, by key of site.tally. The newsletter
// is a sign-up (sign_up), not a lead. A new form in site.tally needs its kind here, or the build stops.
const METHOD = {
  makerDiploma: 'application',
  bootcamps: 'application',
  girlsMake: 'application',
  eduMakers: 'application',
  studios: 'application',
  online: 'online_application',
  partner: 'partner_enquiry',
  virtual: 'waitlist',
};
const NOT_LEADS = new Set(['newsletter']);
for (const k of Object.keys(site.tally || {})) {
  if (!METHOD[k] && !NOT_LEADS.has(k)) throw new Error(`src/lib/analytics.js: site.tally.${k} needs a lead kind in METHOD (application, online_application, partner_enquiry or waitlist)`);
}
const ids = (v) => [...new Set(v && typeof v === 'object' ? Object.values(v) : [v])].filter(Boolean);
/** form id → lead kind, as JSON for <body data-lead-forms> (site.js reads it) */
export const leadForms = JSON.stringify(Object.fromEntries(
  Object.entries(site.tally || {}).filter(([k]) => METHOD[k]).flatMap(([k, v]) => ids(v).map((id) => [id, METHOD[k]])),
));
