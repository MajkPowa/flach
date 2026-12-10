/**
 * Propojení webu s interním CRM FLACH (složka crm/, samostatný soukromý repozitář).
 *
 *   VITE_CRM_API   adresa API CRM, např. https://crm.flach.cz/api (bez lomítka na konci)
 *
 * S nastavenou adresou web čte zveřejněný obsah (kontakty, oznámení, reference, časté otázky,
 * poradnu) z GET <api>/public/site a formuláře posílají poptávky na POST <api>/public/inquiry.
 * Bez ní – nebo když CRM neodpovídá – web ukazuje obsah, se kterým byl sestaven, a formuláře
 * připraví e-mail v poštovní aplikaci návštěvníka. Web proto funguje i samostatně.
 */
import { useEffect, useState } from 'react';

export interface SiteContact { phone: string; email: string; street: string; city: string; hours: string; ico: string; dic: string; }
export interface SiteReference { id: string; year: string; title: string; description: string; image: string; link: string; format: 'portrait' | 'panorama'; }
export interface SiteArticle { id: string; title: string; excerpt: string; body: string; date: string; category: string; image: string; }
export interface SiteFaq { id: string; question: string; answer: string; }
export interface SiteData {
  contact: SiteContact;
  notice: { enabled: boolean; text: string };
  references: SiteReference[];
  articles: SiteArticle[];
  faq: SiteFaq[];
}

export const CRM_API = String(import.meta.env.VITE_CRM_API ?? '').trim().replace(/\/+$/, '');
export const CRM_ENABLED = /^https?:\/\//.test(CRM_API);

/** Obsah, se kterým je web sestaven. CRM ho po prvním zveřejnění nahradí. */
export const DEFAULT_SITE: SiteData = {
  contact: { phone: '+420 604 178 805', email: 'uher@flach.cz', street: 'Moravská 1278', city: '570 01 Litomyšl', hours: 'Po–Pá 6:30–15:00', ico: '27485846', dic: 'CZ27485846' },
  notice: { enabled: false, text: '' },
  references: [
    { id: 'ref-2016', year: '2016', title: 'Koupelny 2016', description: 'Bílé hranaté umyvadlo vedle rohové vany, se stříbrnými a tmavými pásy v obkladu.', image: 'media/realizace/koupelna-2016', link: 'https://www.flach.cz/reference/detail/16-vice', format: 'portrait' },
    { id: 'ref-2015', year: '2015', title: 'Koupelny 2015', description: 'Podkrovní koupelna s vanou pod střešním oknem, oblým sprchovým koutem a chromovým radiátorem.', image: 'media/realizace/koupelna-2015', link: 'https://www.flach.cz/reference/detail/6-vice', format: 'panorama' },
    { id: 'ref-2014', year: '2014', title: 'Koupelny 2014', description: 'Bílé umyvadlo na tmavé skříňce pod velkým zrcadlem a pásem čtvercové mozaiky.', image: 'media/realizace/koupelna-2014', link: 'https://www.flach.cz/reference/detail/14-vice', format: 'portrait' },
  ],
  articles: [],
  faq: [
    { id: 'faq-priprava', question: 'Co si připravit před první konzultací?', answer: 'Stačí přibližné rozměry prostoru, několik fotografií současného stavu a vaše představa. Pokud máte půdorys nebo inspiraci, přiložte je k e-mailu. Detaily společně upřesníme.' },
    { id: 'faq-styl', question: 'Nemám ještě jasno ve stylu ani rozpočtu. Nevadí to?', answer: 'Nevadí. V poptávce můžete uvést, že si chcete nechat poradit. Při konzultaci probereme možnosti prostoru, vhodné vybavení a rozsah realizace.' },
    { id: 'faq-instalace', question: 'Zajistíte také vodu, topení a další instalace?', answer: 'Ano, provádíme montáž a údržbu rozvodů vody, kanalizace, plynu a topení. Konkrétní rozsah prací domluvíme podle vašeho projektu.' },
    { id: 'faq-cena', question: 'Kolik rekonstrukce stojí a jak dlouho trvá?', answer: 'Cena i termín závisí na rozměrech, stavu rozvodů, zvolených materiálech a rozsahu prací. Konkrétní nabídku připravíme po upřesnění zadání a zaměření.' },
  ],
};

/* ------------------------------------------------------------------ obsah */

const text = (value: unknown, fallback = ''): string => (typeof value === 'string' ? value : fallback);
const items = (value: unknown): Record<string, unknown>[] =>
  (Array.isArray(value) ? value.filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null) : []);

/** Odpověď CRM je cizí vstup: vezmeme z ní jen to, co známe, a jen ve správném tvaru. */
function readSite(value: unknown): SiteData | null {
  if (typeof value !== 'object' || value === null) return null;
  const input = value as Record<string, unknown>;
  const contact = (typeof input.contact === 'object' && input.contact !== null ? input.contact : {}) as Record<string, unknown>;
  const notice = (typeof input.notice === 'object' && input.notice !== null ? input.notice : {}) as Record<string, unknown>;
  const fallback = DEFAULT_SITE.contact;
  return {
    contact: {
      phone: text(contact.phone) || fallback.phone,
      email: text(contact.email) || fallback.email,
      street: text(contact.street) || fallback.street,
      city: text(contact.city) || fallback.city,
      hours: text(contact.hours),
      ico: text(contact.ico) || fallback.ico,
      dic: text(contact.dic) || fallback.dic,
    },
    notice: { enabled: notice.enabled === true && text(notice.text) !== '', text: text(notice.text) },
    references: items(input.references).filter((item) => text(item.title)).map((item, index) => ({
      id: text(item.id) || `ref-${index}`, year: text(item.year), title: text(item.title), description: text(item.description),
      image: text(item.image), link: /^https:\/\//i.test(text(item.link)) ? text(item.link) : '', format: item.format === 'panorama' ? 'panorama' : 'portrait',
    })),
    articles: items(input.articles).filter((item) => text(item.title)).map((item, index) => ({
      id: text(item.id) || `clanek-${index}`, title: text(item.title), excerpt: text(item.excerpt), body: text(item.body),
      date: text(item.date), category: text(item.category), image: text(item.image),
    })),
    faq: items(input.faq).filter((item) => text(item.question) && text(item.answer)).map((item, index) => ({
      id: text(item.id) || `faq-${index}`, question: text(item.question), answer: text(item.answer),
    })),
  };
}

const CACHE_KEY = 'flach-site-v1';
let current: SiteData = DEFAULT_SITE;
let started = false;
const listeners = new Set<() => void>();

function publish(next: SiteData): void {
  current = next;
  listeners.forEach((listener) => listener());
}

function load(): void {
  if (started || !CRM_ENABLED) return;
  started = true;
  try {
    // Poslední známý obsah hned, ať stránka po načtení neproblikne výchozím.
    const cached = readSite(JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? 'null'));
    if (cached) current = cached;
  } catch { /* bez úložiště se jen čeká na odpověď */ }
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 6000);
  fetch(`${CRM_API}/public/site`, { signal: controller.signal, credentials: 'omit' })
    .then((response) => (response.ok ? response.json() : null))
    .then((json: unknown) => {
      // `publishedAt: null` znamená, že z CRM ještě nikdo nic nezveřejnil: platí obsah webu.
      const site = json && (json as { publishedAt?: unknown }).publishedAt ? readSite(json) : null;
      if (!site) return;
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(site)); } catch { /* plné nebo zakázané úložiště */ }
      publish(site);
    })
    .catch(() => undefined)
    .finally(() => window.clearTimeout(timeout));
}

/** Zveřejněný obsah webu; do odpovědi CRM (a bez něj) výchozí obsah. */
export function useSite(): SiteData {
  const [, rerender] = useState(0);
  useEffect(() => {
    const listener = () => rerender((count) => count + 1);
    listeners.add(listener);
    load();
    return () => { listeners.delete(listener); };
  }, []);
  return current;
}

/* ------------------------------------------------------------------ obrázky a drobnosti */

const UPLOADED = /^m-[a-f0-9]{24}\.(?:jpg|png|webp)$/;

export interface SiteImage { src: string; srcSet?: string; full: string; }

/**
 * Obrázek z CRM je buď nahraný soubor (m-….jpg), celá adresa https://, nebo fotografie dodaná
 * s webem („media/realizace/koupelna-2016“ – ta existuje ve velikostech 540, 1080 a 1440 px).
 */
export function siteImage(image: string): SiteImage | null {
  if (!image) return null;
  if (UPLOADED.test(image)) {
    if (!CRM_ENABLED) return null;
    const url = `${CRM_API}/public/media/${image}`;
    return { src: url, full: url };
  }
  if (/^https:\/\//i.test(image)) return { src: image, full: image };
  if (!/^[a-z0-9][a-z0-9/_.-]*$/i.test(image) || image.includes('..')) return null;
  const base = `${import.meta.env.BASE_URL}${image}`;
  if (/\.(webp|jpe?g|png)$/i.test(image)) return { src: base, full: base };
  return { src: `${base}-540.webp`, srcSet: [540, 1080, 1440].map((width) => `${base}-${width}.webp ${width}w`).join(', '), full: `${base}.webp` };
}

export const telHref = (phone: string): string => `tel:${phone.replace(/[^\d+]/g, '')}`;
/** „+420 604 178 805“ → „604 178 805“: jak se číslo píše na českém webu. */
export const phoneLabel = (phone: string): string => phone.replace(/^\+420\s*/, '');

export function formatDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return match ? `${Number(match[3])}. ${Number(match[2])}. ${match[1]}` : iso;
}

/* ------------------------------------------------------------------ poptávky */

export interface InquiryPayload {
  form: 'koupelna' | 'kontakt';
  name?: string;
  email?: string;
  phone?: string;
  /** Konfigurátor má jedno pole „e-mail nebo telefon“. */
  contact?: string;
  message?: string;
  type?: string;
  dimensions?: string;
  style?: string;
  features?: string[];
  budget?: string;
  consent: boolean;
  /** Past na roboty: člověk pole nevidí a nechá ho prázdné. */
  website?: string;
}

export class InquiryError extends Error {}

/** Nové číslo odeslání. Opakované odeslání se stejným číslem CRM nezaloží podruhé. */
export function newSubmissionId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * Pošle poptávku do CRM. Vyhodí InquiryError s větou pro návštěvníka, když ji CRM odmítne
 * (chybějící údaj), a obyčejnou chybu, když se nepodařilo spojit – pak má web nabídnout e-mail.
 */
export async function sendInquiry(submissionId: string, payload: InquiryPayload): Promise<void> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(`${CRM_API}/public/inquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      signal: controller.signal,
      body: JSON.stringify({ submissionId, ...payload }),
    });
    if (response.ok) return;
    let message = '';
    try { message = text(((await response.json()) as { error?: unknown }).error); } catch { /* odpověď není JSON */ }
    if (response.status === 400 && message) throw new InquiryError(message);
    if (response.status === 429) throw new InquiryError('Odeslali jste několik poptávek krátce po sobě. Zkuste to prosím za chvíli, nebo nám zavolejte.');
    throw new Error(`CRM ${response.status}`);
  } finally {
    window.clearTimeout(timeout);
  }
}
