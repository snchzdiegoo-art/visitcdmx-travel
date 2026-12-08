import theme from '../config/theme.json';
import bokun from '../config/bokun.json';
import integrations from '../config/integrations.json';
import {
  sanitizeAnalyticsIds,
  sanitizeBokunChannelUuid,
  sanitizeHttpsUrl,
  sanitizeLookerStudioUrl,
  sanitizePhoneDigits,
} from './security';

export type Locale = 'en' | 'es';
export type Currency = 'USD' | 'MXN';

export const MXN_RATE =
  theme.destination.exchangeRateMxnPerUsd > 0 ? theme.destination.exchangeRateMxnPerUsd : 19.08;

export function getIntegrations() {
  const rawAnalytics = {
    ga4Id: (import.meta.env.PUBLIC_GA4_ID || integrations.analytics.ga4Id || '').trim(),
    gtmId: (import.meta.env.PUBLIC_GTM_ID || integrations.analytics.gtmId || '').trim(),
    clarityProjectId: (
      import.meta.env.PUBLIC_CLARITY_ID ||
      integrations.analytics.clarityProjectId ||
      ''
    ).trim(),
    cloudflareBeaconToken: (
      import.meta.env.PUBLIC_CF_ANALYTICS_TOKEN ||
      integrations.analytics.cloudflareBeaconToken ||
      ''
    ).trim(),
  };

  const sanitizedAnalytics = sanitizeAnalyticsIds(rawAnalytics);
  const rawLookerUrl = (
    import.meta.env.PUBLIC_LOOKER_STUDIO_URL ||
    integrations.analytics.lookerStudioEmbedUrl ||
    ''
  ).trim();

  const rawBokunUuid =
    import.meta.env.PUBLIC_BOKUN_CHANNEL_UUID ||
    integrations.bokunChannelUuid ||
    bokun.bookingChannelUUID ||
    '';

  const whatsappNumber = sanitizePhoneDigits(
    import.meta.env.PUBLIC_WHATSAPP_NUMBER ||
      integrations.whatsappNumber ||
      bokun.whatsappDefaultNumber,
    '5219981234567',
  );

  return {
    bokunChannelUuid: sanitizeBokunChannelUuid(rawBokunUuid),
    whatsappNumber,
    analytics: {
      ...sanitizedAnalytics,
      lookerStudioEmbedUrl: sanitizeLookerStudioUrl(rawLookerUrl),
      ga4DashboardUrl: sanitizeHttpsUrl(
        integrations.analytics.ga4DashboardUrl,
        'https://analytics.google.com/',
      ),
      clarityDashboardUrl: sanitizeHttpsUrl(
        integrations.analytics.clarityDashboardUrl,
        'https://clarity.microsoft.com/',
      ),
      cloudflareAnalyticsUrl: sanitizeHttpsUrl(
        integrations.analytics.cloudflareAnalyticsUrl,
        'https://dash.cloudflare.com/',
      ),
      bokunAdminUrl: sanitizeHttpsUrl(
        integrations.analytics.bokunAdminUrl,
        'https://extranet.bokun.io/',
      ),
    },
    admin: {
      repoOwner: (integrations.admin.repoOwner || '').trim(),
      repoName: (integrations.admin.repoName || '').trim(),
      repoBranch: (integrations.admin.repoBranch || 'main').trim() || 'main',
      cmsEnabled: integrations.admin.cmsEnabled !== false,
      supportEmail: (integrations.admin.supportEmail || theme.operator.email).trim(),
      supportWhatsapp: sanitizePhoneDigits(
        integrations.admin.supportWhatsapp ||
          integrations.whatsappNumber ||
          bokun.whatsappDefaultNumber,
        whatsappNumber,
      ),
      agencyName: (integrations.admin.agencyName || theme.operator.legalName).trim(),
    },
  };
}

export function formatPrice(priceUsd: number, currency: Currency): string {
  if (currency === 'MXN') {
    const mxn = Math.round(priceUsd * MXN_RATE);
    return `$${mxn.toLocaleString('en-US')} MXN`;
  }
  return `$${Math.round(priceUsd).toLocaleString('en-US')} USD`;
}

export function getTourUrl(slug: string, locale: Locale): string {
  return locale === 'es' ? `/es/experiencias/${slug}/` : `/experiences/${slug}/`;
}

export function getHomeUrl(locale: Locale): string {
  return locale === 'es' ? '/es/' : '/';
}

export function getPlanUrl(locale: Locale): string {
  return locale === 'es' ? '/es/planea-tu-viaje/' : '/plan-your-trip/';
}

export function getAlternateUrl(pathname: string, targetLocale: Locale): string {
  const clean = pathname.endsWith('/') ? pathname : `${pathname}/`;
  if (targetLocale === 'es') {
    if (clean === '/') return '/es/';
    if (clean.startsWith('/experiences/')) {
      return clean.replace('/experiences/', '/es/experiencias/');
    }
    if (clean.startsWith('/plan-your-trip/')) {
      return '/es/planea-tu-viaje/';
    }
    if (clean.startsWith('/es/')) return clean;
    return '/es/';
  } else {
    if (clean === '/es/' || clean === '/') return '/';
    if (clean.startsWith('/es/experiencias/')) {
      return clean.replace('/es/experiencias/', '/experiences/');
    }
    if (clean.startsWith('/es/planea-tu-viaje/')) {
      return '/plan-your-trip/';
    }
    return '/';
  }
}

export function getWhatsappUrl(locale: Locale, contextTitle?: string): string {
  const raw = getIntegrations().whatsappNumber;
  const brand = theme.destination.brandName;
  const operator = theme.operator.shortName;
  const text =
    locale === 'es'
      ? contextTitle
        ? `Hola equipo de ${brand} (${operator}), tengo una consulta sobre: ${contextTitle}`
        : `Hola equipo de ${brand} (${operator}), me gustaría ayuda para planear mis experiencias.`
      : contextTitle
        ? `Hi ${brand} (${operator}) team, I have a question about: ${contextTitle}`
        : `Hi ${brand} (${operator}) team, I would love help planning my experiences.`;
  return `https://wa.me/${raw}?text=${encodeURIComponent(text)}`;
}

export function getBokunChannelUuid(): string {
  return getIntegrations().bokunChannelUuid;
}

export const uiCopy = {
  en: {
    nav: {
      experiences: 'Experiences',
      neighborhoods: 'Neighborhoods',
      seasonal: 'Festivals',
      transfers: 'Plan Your Trip & Transfers',
    },
    trustBar: `Operated by ${theme.operator.shortName} · ${theme.operator.yearsOperating} Years in Mexico · ${theme.operator.googleRating}★ (${theme.operator.googleReviewCount.toLocaleString('en-US')}+ Google Reviews) · Instant Confirmation`,
    ctaBook: 'Check Live Availability',
    ctaExplore: 'Explore Experiences',
    directRate: 'Direct Web Rate',
    saveVsOta: 'Direct rate vs.',
    from: 'From',
    perPerson: 'per traveler',
    perVehicle: 'per private vehicle',
    smallGroup: 'Small Group',
    privateTour: 'Private',
    maxGuests: 'Max',
    guests: 'guests',
    noSurpriseTitle: 'Exact Price · Included vs. Not Included (No Surprise Fees)',
    included: 'Included in Your Rate',
    notIncluded: 'Not Included',
    instantConfirmation: 'Instant Bókun confirmation + WhatsApp pick-up details 24h before departure',
    mxnPaymentsNote: 'Paying in MXN? Switch currency to unlock MSI, OXXO & SPEI via Stripe Mexico.',
    usdPaymentsNote: 'Instant USD checkout via Stripe · Apple Pay, Google Pay & major cards.',
    whatsappHelp: 'WhatsApp Concierge',
    planTripFab: 'Plan Your Trip',
  },
  es: {
    nav: {
      experiences: 'Experiencias',
      neighborhoods: 'Colonias y Zonas',
      seasonal: 'Festividades',
      transfers: 'Planea tu Viaje y Traslados',
    },
    trustBar: `Operado por ${theme.operator.shortName} · ${theme.operator.yearsOperating} Años en México · ${theme.operator.googleRating}★ (${theme.operator.googleReviewCount.toLocaleString('en-US')}+ Reseñas en Google) · Confirmación Inmediata`,
    ctaBook: 'Ver Disponibilidad en Vivo',
    ctaExplore: 'Explorar Experiencias',
    directRate: 'Tarifa Directa Web',
    saveVsOta: 'Tarifa directa vs.',
    from: 'Desde',
    perPerson: 'por viajero',
    perVehicle: 'por vehículo privado',
    smallGroup: 'Grupo Pequeño',
    privateTour: 'Privado',
    maxGuests: 'Máx.',
    guests: 'viajeros',
    noSurpriseTitle: 'Precio Exacto · Incluido vs. No Incluido (Cero Cargos Sorpresa)',
    included: 'Incluido en tu Tarifa',
    notIncluded: 'No Incluido',
    instantConfirmation: 'Confirmación instantánea vía Bókun + detalles de pick-up por WhatsApp 24 h antes',
    mxnPaymentsNote: 'En MXN con Stripe México: Meses Sin Intereses (MSI), OXXO, SPEI, Apple Pay y tarjetas.',
    usdPaymentsNote: 'Pago en USD con Stripe · Apple Pay, Google Pay y tarjetas internacionales.',
    whatsappHelp: 'Concierge WhatsApp',
    planTripFab: 'Planea tu Viaje',
  },
} as const;
