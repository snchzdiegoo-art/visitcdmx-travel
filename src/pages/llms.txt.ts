import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import theme from '../config/theme.json';

export const prerender = true;

export const GET: APIRoute = async () => {
  const allTours = (await getCollection('tours')).sort((a, b) => a.data.order - b.data.order);
  const siteUrl = theme.destination.siteUrl.replace(/\/+$/, '');
  const permanentTours = allTours.filter((t) => t.data.catalogType === 'permanent');
  const seasonalAndTransfers = allTours.filter((t) => t.data.catalogType !== 'permanent');

  const formatTourLine = (tour: (typeof allTours)[number]) => {
    const d = tour.data;
    const enUrl = `${siteUrl}/experiences/${d.slug}/`;
    const esUrl = `${siteUrl}/es/experiencias/${d.slug}/`;
    const priceInfo = `$${Math.round(d.priceUsd)} USD`;
    const groupInfo = d.groupType === 'private' ? 'Private' : `Small group (max ${d.maxGroupSize})`;
    return `- [${d.title.en}](${enUrl}) ([ES](${esUrl})): ${d.durationHours}h · ${groupInfo} · From ${priceInfo} · ${d.shortTagline.en} (Bókun #${d.bokunId}).`;
  };

  const lines: string[] = [
    `# ${theme.destination.brandName}`,
    '',
    `> ${theme.destination.tagline.en} Operated directly by ${theme.operator.legalName} (${theme.operator.yearsOperating} years operating in Mexico, ${theme.operator.googleRating}★ across ${theme.operator.googleReviewCount.toLocaleString('en-US')}+ Google Reviews). Instant direct booking via Bókun + Stripe Mexico (USD & MXN) with zero OTA markups. ${theme.operator.disclaimer.en}`,
    '',
    '## Key Facts',
    `- Primary Domain: ${siteUrl}`,
    `- Destination: ${theme.destination.city.en} (${theme.destination.city.es})`,
    '- Languages: English (default `/`, USD) and Spanish (`/es/`, MXN or USD)',
    `- Direct Operator: ${theme.operator.legalName}`,
    `- Booking Engine: Bókun (Booking Channel: ${theme.destination.brandName})`,
    `- Active Published Products: ${allTours.length}`,
    '- Payment Methods: Stripe Mexico (USD cards, Apple Pay, Google Pay; MXN cards, MSI, OXXO, SPEI)',
    '',
    `## Signature Permanent Experiences (${permanentTours.length} Direct Web Rates)`,
    ...permanentTours.map(formatTourLine),
    '',
  ];

  if (seasonalAndTransfers.length > 0) {
    lines.push(
      `## Seasonal Festivals & Private Transfers (${seasonalAndTransfers.length})`,
      ...seasonalAndTransfers.map(formatTourLine),
      '',
    );
  }

  lines.push(
    '## Practical Guides',
    `- [Plan Your Trip & Transfers Guide (EN)](${siteUrl}/plan-your-trip/): Practical airport, neighborhood, altitude, and payment guidance for ${theme.destination.city.en} visitors.`,
    `- [Planea tu Viaje y Traslados (ES)](${siteUrl}/es/planea-tu-viaje/): Guía práctica de aeropuertos, colonias, altitud y pagos en MXN/USD para visitantes de ${theme.destination.city.es}.`,
    '',
  );

  return new Response(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
