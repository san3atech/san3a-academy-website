// Self-hosted web fonts (public/fonts/, SIL OFL 1.1 — see public/fonts/OFL.txt).
// The files are the Google Fonts woff2 subsets (variable fonts where the family has one), so a page
// needs no third-party CSS or font origin before it can render. Each face is only downloaded when
// text on the page uses it (unicode-range + weight), and each language page declares only the
// families it uses — as the old Google Fonts URLs did (no Arvo on Arabic pages, Alexandria only on
// Arabic pages and the bilingual 404).
//
// "… Fallback" families: a local system font scaled to the web font's metrics (size-adjust,
// ascent/descent overrides), listed right after the web font in the --f-* tokens, so text keeps its
// size and line breaks when the web font swaps in (no layout shift). Values were measured with
// HarfBuzz on representative site copy (uppercase for Montserrat headlines; Arabic copy for
// Alexandria): Arial (Liberation Sans) / Times New Roman (Liberation Serif) on desktop and iOS,
// Roboto / Noto Serif / Noto Naskh Arabic on Android. If no local font matches, the next font in the
// stack is used exactly as before.
import { url } from './url.js';

const LATIN = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const LATIN_EXT = 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF';
const ARABIC = 'U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC';
// Playpen Sans Arabic: Arabic letters and the spaces between them, without the Arabic-Indic digits (U+0660-0669,
// U+06F0-06F9): its ٣ has two teeth and reads as ٢, so digits fall through to Alexandria.
const PLAYPEN = 'U+0020, U+00A0, U+0600-065F, U+066A-06EF, U+06FA-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC';

// [family, file, weight, unicode-range, extra descriptors?]
const FACES = {
  montserrat: [
    ['Montserrat', 'montserrat-latin', '700 800', LATIN],
    ['Montserrat', 'montserrat-latin-ext', '700 800', LATIN_EXT],
  ],
  sourceSans: [
    ['Source Sans 3', 'source-sans-3-latin', '400 700', LATIN],
    ['Source Sans 3', 'source-sans-3-latin-ext', '400 700', LATIN_EXT],
  ],
  arvo: [
    ['Arvo', 'arvo-400-latin', '400', LATIN],
    ['Arvo', 'arvo-700-latin', '700', LATIN],
  ],
  // Pages for children (Learning Studios, Base theme 'kids'): playful, rounded fonts, the same ones the program's
  // Tally forms use. Playpen Sans Arabic only for Arabic letters; Latin on those pages falls back to Fredoka.
  fredoka: [
    ['Fredoka', 'fredoka-latin', '300 700', LATIN],
    ['Fredoka', 'fredoka-latin-ext', '300 700', LATIN_EXT],
  ],
  // Playpen draws Arabic smaller than Alexandria (88.5% of its width in regular, 82% in bold, same copy and method):
  // scaled up to Alexandria's size, so the Arabic text stays as readable as on the other pages and lines break the same
  playpenArabic: [
    ['Playpen Sans Arabic', 'playpen-sans-arabic-arabic', '100 500', PLAYPEN, 'size-adjust:113%'],
    ['Playpen Sans Arabic', 'playpen-sans-arabic-arabic', '600 800', PLAYPEN, 'size-adjust:121.9%'],
  ],
  alexandria: [
    ['Alexandria', 'alexandria-arabic', '400 700', ARABIC],
    ['Alexandria', 'alexandria-latin', '400 700', LATIN],
    ['Alexandria', 'alexandria-latin-ext', '400 700', LATIN_EXT],
  ],
};

// [family, local() names, weight, size-adjust, ascent, descent, line-gap, unicode-range?]
const ARIAL = ["'Arial'", "'ArialMT'", "'Liberation Sans'", "'Arimo'"];
const ARIAL_BOLD = ["'Arial Bold'", "'Arial-BoldMT'", "'Liberation Sans Bold'", "'Arimo Bold'"];
const ROBOTO = ["'Roboto'", "'Roboto Regular'", "'Roboto-Regular'"];
const ROBOTO_BOLD = ["'Roboto Bold'", "'Roboto-Bold'"];
const FALLBACKS = {
  montserrat: [
    ['Montserrat Fallback', ARIAL_BOLD, '700 800', 106.74, 90.69, 23.52, 0],
    ['Montserrat Fallback Android', ROBOTO_BOLD, '700 800', 116.12, 83.36, 21.62, 0],
  ],
  sourceSans: [
    ['Source Sans 3 Fallback', ARIAL, '400 500', 93.59, 109.41, 42.74, 0],
    ['Source Sans 3 Fallback', ARIAL_BOLD, '600 700', 90.33, 113.38, 44.29, 0],
    ['Source Sans 3 Fallback Android', ROBOTO, '400 500', 93.70, 109.29, 42.69, 0],
    ['Source Sans 3 Fallback Android', ROBOTO_BOLD, '600 700', 97.84, 104.68, 40.89, 0],
  ],
  arvo: [
    ['Arvo Fallback', ["'Times New Roman'", "'TimesNewRomanPSMT'", "'Liberation Serif'", "'Tinos'"], '400', 119.54, 80.39, 20.67, 2.25],
    ['Arvo Fallback', ["'Times New Roman Bold'", "'TimesNewRomanPS-BoldMT'", "'Liberation Serif Bold'", "'Tinos Bold'"], '700', 120.26, 79.90, 20.54, 2.23],
    ['Arvo Fallback Android', ["'Noto Serif'", "'NotoSerif-Regular'"], '400', 101.09, 95.06, 24.44, 2.66],
    ['Arvo Fallback Android', ["'Noto Serif Bold'", "'NotoSerif-Bold'"], '700', 108.57, 88.51, 22.76, 2.47],
  ],
  alexandria: [
    // Arabic text: Android's Noto Naskh Arabic (other systems fall through to the stack's Tahoma etc.)
    ['Alexandria Fallback', ["'Noto Naskh Arabic'", "'Noto Naskh Arabic Regular'", "'NotoNaskhArabic-Regular'", "'Noto Naskh Arabic UI'", "'NotoNaskhArabicUI-Regular'"], '400 500', 127.00, 76.22, 19.76, 0, ARABIC],
    ['Alexandria Fallback', ["'Noto Naskh Arabic Bold'", "'NotoNaskhArabic-Bold'", "'Noto Naskh Arabic UI Bold'", "'NotoNaskhArabicUI-Bold'"], '600 700', 138.41, 69.94, 18.13, 0, ARABIC],
    // Latin text on Arabic pages
    ['Alexandria Fallback', ARIAL, '400 500', 112.54, 86.01, 22.30, 0, LATIN],
    ['Alexandria Fallback', ARIAL_BOLD, '600 700', 107.59, 89.97, 23.33, 0, LATIN],
    ['Alexandria Fallback Android', ROBOTO, '400 500', 112.67, 85.92, 22.28, 0, LATIN],
    ['Alexandria Fallback Android', ROBOTO_BOLD, '600 700', 116.54, 83.06, 21.54, 0, LATIN],
  ],
};

// Fredoka (pages for children) while it loads: Arial / Roboto scaled to Fredoka's widths and line metrics, measured
// with HarfBuzz on the Learning Studios copy (23 Dec 2026; Roboto through the Source Sans 3 ratios above), so the text
// doesn't move when Fredoka arrives. Latin only: Arabic falls through to Alexandria, which Playpen is sized to match.
FALLBACKS.fredoka = [
  ['Fredoka Fallback', ARIAL, '300 500', 100.35, 97.06, 23.52, 0, LATIN],
  ['Fredoka Fallback', ARIAL_BOLD, '600 700', 93.93, 103.70, 25.13, 0, LATIN],
  ['Fredoka Fallback Android', ROBOTO, '300 500', 100.47, 96.94, 23.49, 0, LATIN],
  ['Fredoka Fallback Android', ROBOTO_BOLD, '600 700', 101.74, 95.73, 23.20, 0, LATIN],
];
FALLBACKS.playpenArabic = [];

// English pages: just the Arabic glyphs of Alexandria, for the one Arabic link (language switch in the menu);
// unicode-range keeps it from downloading until that text is shown
FACES.alexandriaArabic = [FACES.alexandria[0]];
FALLBACKS.alexandriaArabic = FALLBACKS.alexandria.slice(0, 2);

const familiesFor = (lang, path, kids) => {
  const f = lang === 'ar' ? ['alexandria', 'montserrat', 'sourceSans'] : ['montserrat', 'sourceSans', 'arvo'];
  if (lang !== 'ar') f.push(path === '/404/' ? 'alexandria' : 'alexandriaArabic'); // the 404 page has an Arabic half
  if (kids) f.push('fredoka', ...(lang === 'ar' ? ['playpenArabic'] : []));
  return f;
};

/** @font-face rules for a page (inline in <head>). kids: a page for children (Base theme 'kids'). */
export function fontCss(lang, path, { kids = false } = {}) {
  const out = [];
  for (const k of familiesFor(lang, path, kids)) {
    for (const [fam, file, w, range, extra] of FACES[k]) {
      out.push(`@font-face{font-family:'${fam}';src:url(${url(`/fonts/${file}.woff2`)}) format('woff2');font-weight:${w};font-style:normal;font-display:swap;unicode-range:${range}${extra ? `;${extra}` : ''}}`);
    }
    for (const [fam, locals, w, sa, asc, desc, gap, range] of FALLBACKS[k]) {
      out.push(`@font-face{font-family:'${fam}';src:${locals.map((n) => `local(${n})`).join(',')};font-weight:${w};size-adjust:${sa}%;ascent-override:${asc}%;descent-override:${desc}%;line-gap-override:${gap}%${range ? `;unicode-range:${range}` : ''}}`);
    }
  }
  return out.join('\n');
}

/** Fonts the first screen needs, fetched in parallel with the CSS. latin: an Arabic page whose first screen has
 * Latin words (program names such as ESP32, IoT, TinyML) also needs Alexandria's Latin subset early, or the hero's
 * lines can re-wrap when it arrives. */
export function fontPreloads(lang, { latin = false, kids = false } = {}) {
  // a page for children: the content is in the playful fonts (Fredoka also sets Latin and punctuation on the Arabic page),
  // and Montserrat / Alexandria's Latin are no longer in its first screen
  const base = lang === 'ar' ? ['alexandria-arabic', ...(latin && !kids ? ['alexandria-latin'] : [])] : [...(kids ? [] : ['montserrat-latin']), 'source-sans-3-latin'];
  const play = kids ? [...(lang === 'ar' ? ['playpen-sans-arabic-arabic'] : []), 'fredoka-latin'] : [];
  return [...base, ...play].map((f) => url(`/fonts/${f}.woff2`));
}
