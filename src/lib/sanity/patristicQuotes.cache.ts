import { cache } from 'react';
import { mapSanityPatristicQuote, mapSanityPatristicQuotes } from '@/lib/apologetics/mapPatristicQuote';
import { getLegacyIdFromSlug } from '@/lib/apologetics/patristicQuoteSlug';
import { getRemovedQuoteReplacement } from '@/lib/apologetics/removedPatristicQuotes';
import { mapTheologicalTaxonomy } from '@/lib/apologetics/theologicalTaxonomy';
import type { PatristicQuote } from '@/types/apologetics/patristicQuote';
import { createServerSanity } from './sanity.service.server';

export const getCachedPatristicQuotes = cache(async (): Promise<PatristicQuote[]> => {
    const serverSanity = await createServerSanity();
    const docs = await serverSanity.getAllPatristicQuotes();
    return mapSanityPatristicQuotes(docs);
});

export const getCachedTheologicalTaxonomy = cache(async () => {
    const serverSanity = await createServerSanity();
    const data = await serverSanity.getTheologicalTaxonomy();
    return mapTheologicalTaxonomy(data);
});

export const getCachedPatristicQuoteBySlug = cache(async (slug: string) => {
    const serverSanity = await createServerSanity();
    const doc = await serverSanity.getPatristicQuoteBySlug(slug);
    return doc ? mapSanityPatristicQuote(doc) : null;
});

/** Finds the current slug for an outdated one, using the legacy ID that every quote slug ends with. */
export const getCachedCurrentPatristicQuoteSlug = cache(async (slug: string) => {
    const legacyId = getLegacyIdFromSlug(slug);
    if (!legacyId) return null;

    const serverSanity = await createServerSanity();
    const currentSlug = await serverSanity.getPatristicQuoteSlugByLegacyId(legacyId);
    return currentSlug && currentSlug !== slug ? currentSlug : null;
});

/** Finds where the address of a removed quote should lead, or null if it was not removed. */
export const getCachedRemovedPatristicQuotePath = cache(async (slug: string) => {
    const legacyId = getLegacyIdFromSlug(slug);
    const replacementId = legacyId ? getRemovedQuoteReplacement(legacyId) : undefined;
    if (replacementId === undefined) return null;
    if (replacementId === null) return '/apologetics/quotes';

    const serverSanity = await createServerSanity();
    const replacementSlug = await serverSanity.getPatristicQuoteSlugByLegacyId(replacementId);
    return replacementSlug ? `/apologetics/quotes/${replacementSlug}` : '/apologetics/quotes';
});

export const getCachedRelatedPatristicQuotes = cache(
    async (quote: PatristicQuote, limit: number = 5): Promise<PatristicQuote[]> => {
        const serverSanity = await createServerSanity();
        const docs = await serverSanity.getRelatedPatristicQuotes(
            quote.slug,
            quote.father,
            quote.topicSlug,
            quote.subtopicSlugs,
            limit
        );
        return mapSanityPatristicQuotes(docs);
    }
);

export const getCachedPatristicQuoteSlugs = cache(async () => {
    const serverSanity = await createServerSanity();
    return serverSanity.getPatristicQuoteSlugs();
});
