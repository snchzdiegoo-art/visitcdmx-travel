import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const bilingualText = z.object({
  en: z.string(),
  es: z.string(),
});

const bilingualList = z.object({
  en: z.array(z.string()).default([]),
  es: z.array(z.string()).default([]),
});

const reviewSchema = z.object({
  author: z.string(),
  origin: z.string(),
  rating: z.coerce.number().min(1).max(5),
  date: z.string(),
  source: z.string(),
  quote: bilingualText,
});

const faqSchema = z.object({
  question: bilingualText,
  answer: bilingualText,
});

const itineraryStepSchema = z.object({
  time: z.string(),
  title: bilingualText,
  description: bilingualText,
});

const optionalNumber = z.preprocess((val) => {
  if (val === undefined || val === null) return undefined;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return undefined;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : val;
  }
  if (typeof val === 'number' && !Number.isFinite(val)) return undefined;
  return val;
}, z.number().optional());

const optionalString = z.preprocess(
  (val) => (val === null ? undefined : val),
  z.string().optional(),
);

const optionalBilingualText = z.preprocess(
  (val) => {
    if (!val || typeof val !== 'object') return undefined;
    const obj = val as { en?: string | null; es?: string | null };
    const en = (obj.en || '').trim();
    const es = (obj.es || '').trim();
    if (!en && !es) return undefined;
    return { en, es };
  },
  bilingualText.optional(),
);

const optionalBokunWidgetType = z.preprocess(
  (val) => (val === '' || val === null ? undefined : val),
  z.enum(['calendar', 'product-page', 'custom-path']).default('calendar'),
);

const tours = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/tours' }),
  schema: z.object({
    bokunId: z.string(),
    internalCode: optionalString,
    slug: z.string(),
    order: z.number(),
    catalogType: z.enum(['permanent', 'seasonal', 'transfer']),
    sectionId: z.enum([
      'must-sees',
      'food-mezcal',
      'culture-heritage',
      'history-museums',
      'day-trips',
      'seasonal',
      'transfers',
    ]),
    arivalOperatorType: z.enum(['Tours', 'Events', 'Transportation', 'Activities', 'Attractions']),
    arivalCategory: z.string(),
    arivalTags: z.array(z.string()).default([]),
    neighborhood: z.string(),
    gttdEligible: z.enum(['yes', 'conditional', 'no']),
    directWebRateBadge: z.boolean().default(false),
    featured: z.boolean().default(false),
    seasonalWindow: optionalBilingualText,
    groupType: z.enum(['small-group', 'private']),
    maxGroupSize: z.number(),
    durationHours: z.number(),
    durationLabel: bilingualText,
    priceUsd: z.number(),
    otaComparisonUsd: optionalNumber,
    title: bilingualText,
    shortTagline: bilingualText,
    summary: bilingualText,
    editorialIntro: bilingualText,
    heroImage: z.string(),
    heroImageAlt: bilingualText,
    gallery: z
      .array(
        z.object({
          src: z.string(),
          alt: bilingualText,
        }),
      )
      .default([]),
    meetingPoint: z.object({
      name: bilingualText,
      address: z.string(),
      pickupIncluded: z.boolean(),
      mapQuery: z.string(),
    }),
    included: bilingualList,
    notIncluded: bilingualList,
    noSurpriseNote: bilingualText,
    highlights: bilingualList,
    itinerary: z.array(itineraryStepSchema).default([]),
    faqs: z.array(faqSchema).default([]),
    reviews: z.array(reviewSchema).min(2),
    bokunWidgetType: optionalBokunWidgetType,
    bokunCalendarWidgetPath: optionalString,
  }),
});

export const collections = { tours };
