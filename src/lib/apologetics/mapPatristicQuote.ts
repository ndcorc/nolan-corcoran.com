import { canonicalizePatristicSubtopics } from '@/lib/apologetics/canonicalizePatristicSubtopics';
import { normalizePatristicQuoteText } from '@/lib/apologetics/patristicQuoteText';
import { resolvePatristicEra } from '@/lib/apologetics/patristicQuotesEras';
import type { PatristicQuote } from '@/types/apologetics/patristicQuote';
import type { SanityPatristicQuote, SanityTaxonomySubtopic } from '@/types/sanity';

function sortTaxonomySubtopics(subtopics: SanityTaxonomySubtopic[]): SanityTaxonomySubtopic[] {
    return [...subtopics].sort((a, b) => {
        if (a.topicOrder !== b.topicOrder) return a.topicOrder - b.topicOrder;
        return a.order - b.order;
    });
}

function mapTaxonomyFields(doc: SanityPatristicQuote) {
    const assigned = sortTaxonomySubtopics(doc.taxonomySubtopics ?? []);
    if (assigned.length === 0) return null;

    return {
        topic: assigned[0].topicTitle,
        topicSlug: assigned[0].topicSlug,
        topicSlugs: [...new Set(assigned.map((subtopic) => subtopic.topicSlug))],
        subtopics: assigned.map((subtopic) => subtopic.title),
        subtopicSlugs: assigned.map((subtopic) => subtopic.slug)
    };
}

export function mapSanityPatristicQuote(doc: SanityPatristicQuote): PatristicQuote {
    const rawSubtopics = doc.subtopics?.length
        ? doc.subtopics
        : doc.subtopic
          ? [doc.subtopic]
          : [];

    const { blocks, plain } = normalizePatristicQuoteText(doc.quoteText);
    const taxonomy = mapTaxonomyFields(doc);
    const legacySubtopics = canonicalizePatristicSubtopics(rawSubtopics);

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
        topic: taxonomy?.topic ?? doc.topic,
        topicSlug: taxonomy?.topicSlug ?? null,
        topicSlugs: taxonomy?.topicSlugs ?? [],
        subtopics: taxonomy?.subtopics ?? legacySubtopics,
        subtopicSlugs: taxonomy?.subtopicSlugs ?? [],
        position: doc.position ?? '',
        book: doc.book ?? '',
        section: doc.section ?? '',
        notes: doc.notes ?? ''
    };
}

export function mapSanityPatristicQuotes(docs: SanityPatristicQuote[]): PatristicQuote[] {
    return docs.map(mapSanityPatristicQuote);
}
