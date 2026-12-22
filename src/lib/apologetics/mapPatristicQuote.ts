import { normalizeQuotePositions } from '@/lib/apologetics/patristicQuotePositions';
import { normalizePatristicQuoteText } from '@/lib/apologetics/patristicQuoteText';
import { resolvePatristicEra } from '@/lib/apologetics/patristicQuotesEras';
import type { PatristicQuote } from '@/types/apologetics/patristicQuote';
import type { SanityPatristicQuote } from '@/types/sanity';

export function mapSanityPatristicQuote(doc: SanityPatristicQuote): PatristicQuote {
    // Kept in Sanity's order: editors put the primary subtopic first.
    const assigned = doc.taxonomySubtopics ?? [];
    const { blocks, plain } = normalizePatristicQuoteText(doc.quoteText);

    return {
        id: doc.legacyId,
        slug: doc.slug.current,
        father: doc.father,
        fatherAliases: doc.fatherAliases ?? [],
        died: doc.died,
        diedSort: doc.diedSort ?? 0,
        era: resolvePatristicEra(doc.father, doc.era),
        source: doc.sourceWork ?? '',
        ref: doc.sourceRef ?? '',
        quote: plain,
        quoteBlocks: blocks,
        topic: assigned[0]?.topicTitle ?? '',
        topicSlug: assigned[0]?.topicSlug ?? null,
        topicSlugs: [...new Set(assigned.map((subtopic) => subtopic.topicSlug))],
        subtopics: assigned.map((subtopic) => subtopic.title),
        subtopicSlugs: assigned.map((subtopic) => subtopic.slug),
        positions: normalizeQuotePositions(doc.positions),
        book: doc.book ?? '',
        section: doc.section ?? '',
        notes: doc.notes ?? ''
    };
}

export function mapSanityPatristicQuotes(docs: SanityPatristicQuote[]): PatristicQuote[] {
    return docs.map(mapSanityPatristicQuote);
}
