export type BokunWidgetType = 'calendar' | 'product-page' | 'custom-path';

const UNSAFE_CHARS = /[<>"'`\s\x00-\x1f\x7f]/;
const SAFE_BOKUN_ID = /^[A-Za-z0-9_-]{1,64}$/;
const SAFE_BOKUN_UUID = /^[A-Za-z0-9-]{8,64}$/;
const SAFE_GA4_ID = /^G-[A-Z0-9]{4,20}$/i;
const SAFE_GTM_ID = /^GTM-[A-Z0-9]{4,20}$/i;
const SAFE_CLARITY_ID = /^[a-z0-9]{6,24}$/i;
const SAFE_CF_TOKEN = /^[a-f0-9]{16,64}$/i;
const SAFE_HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

function hasUnsafePathTraversal(pathname: string): boolean {
  if (pathname.includes('..') || pathname.includes('\\') || /%2e|%5c/i.test(pathname)) {
    return true;
  }
  try {
    const decoded = decodeURIComponent(pathname);
    if (decoded.includes('..') || decoded.includes('\\')) return true;
  } catch {
    return true;
  }
  return false;
}

/**
 * Validates a Bókun Booking Channel UUID so malformed CMS text never breaks live loading.
 */
export function sanitizeBokunChannelUuid(rawUuid?: string | null): string {
  if (!rawUuid) return '';
  const trimmed = rawUuid.trim();
  return SAFE_BOKUN_UUID.test(trimmed) ? trimmed : '';
}

/**
 * Normalizes a WhatsApp phone number to digits only (wa.me requires digits without + or spaces).
 */
export function sanitizePhoneDigits(rawPhone?: string | null, fallback = '5219981234567'): string {
  const digits = (rawPhone || '').replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15 ? digits : fallback;
}

/**
 * Validates an external HTTPS dashboard link edited in CMS before rendering in <a href>.
 */
export function sanitizeHttpsUrl(rawUrl: string | null | undefined, fallback: string): string {
  if (!rawUrl) return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed || UNSAFE_CHARS.test(trimmed)) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return fallback;
    if (parsed.username || parsed.password || parsed.port) return fallback;
    return parsed.toString();
  } catch {
    return fallback;
  }
}

/**
 * Validates a 6-digit hex color token from theme.json before binding CSS custom properties.
 */
export function sanitizeHexColor(rawColor: string | null | undefined, fallback: string): string {
  const trimmed = (rawColor || '').trim();
  return SAFE_HEX_COLOR.test(trimmed) ? trimmed : fallback;
}

/**
 * Validates and sanitizes an optional custom Bókun widget URL.
 * Strictly permits ONLY official https://widgets.bokun.io/online-sales/... endpoints.
 */
export function sanitizeBokunWidgetPath(rawUrl?: string | null): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!trimmed || UNSAFE_CHARS.test(trimmed) || hasUnsafePathTraversal(trimmed)) return '';

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return '';
    if (parsed.hostname.toLowerCase() !== 'widgets.bokun.io') return '';
    if (parsed.port || parsed.username || parsed.password) return '';
    if (!parsed.pathname.startsWith('/online-sales/')) return '';
    if (hasUnsafePathTraversal(parsed.pathname)) return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

/**
 * Builds the safe `data-src` URL for the Bókun widget container.
 * Falls back to the standard calendar widget if a custom path fails validation.
 */
export function resolveBokunWidgetSrc(params: {
  bokunUuid: string;
  bokunId: string;
  widgetType?: BokunWidgetType;
  customWidgetPath?: string | null;
}): string {
  const uuid = sanitizeBokunChannelUuid(params.bokunUuid);
  const id = params.bokunId.trim();
  if (!uuid || !id || !SAFE_BOKUN_ID.test(id)) return '';

  const widgetType: BokunWidgetType = params.widgetType || 'calendar';

  if (widgetType === 'custom-path') {
    const safeCustom = sanitizeBokunWidgetPath(params.customWidgetPath);
    if (safeCustom) return safeCustom;
  }

  if (widgetType === 'product-page') {
    return `https://widgets.bokun.io/online-sales/${encodeURIComponent(uuid)}/experience/${encodeURIComponent(id)}?partialView=1`;
  }

  return `https://widgets.bokun.io/online-sales/${encodeURIComponent(uuid)}/experience-calendar/${encodeURIComponent(id)}?partialView=1`;
}

/**
 * Validates an optional Looker Studio / Data Studio embed URL for `/admin/`.
 */
export function sanitizeLookerStudioUrl(rawUrl?: string | null): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!trimmed || UNSAFE_CHARS.test(trimmed) || hasUnsafePathTraversal(trimmed)) return '';

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (parsed.protocol !== 'https:') return '';
    if (host !== 'lookerstudio.google.com' && host !== 'datastudio.google.com') return '';
    if (parsed.port || parsed.username || parsed.password) return '';
    if (!parsed.pathname.startsWith('/embed/')) return '';
    if (hasUnsafePathTraversal(parsed.pathname)) return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

/**
 * Validates Triple Stack Analytics IDs so malformed CMS values can never inject scripts.
 */
export function sanitizeAnalyticsIds(raw: {
  ga4Id?: string | null;
  gtmId?: string | null;
  clarityProjectId?: string | null;
  cloudflareBeaconToken?: string | null;
}) {
  const ga4 = (raw.ga4Id || '').trim();
  const gtm = (raw.gtmId || '').trim();
  const clarity = (raw.clarityProjectId || '').trim();
  const cfToken = (raw.cloudflareBeaconToken || '').trim();

  return {
    ga4Id: SAFE_GA4_ID.test(ga4) ? ga4 : '',
    gtmId: SAFE_GTM_ID.test(gtm) ? gtm : '',
    clarityProjectId: SAFE_CLARITY_ID.test(clarity) ? clarity : '',
    cloudflareBeaconToken: SAFE_CF_TOKEN.test(cfToken) ? cfToken : '',
  };
}
