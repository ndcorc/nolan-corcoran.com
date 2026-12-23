import type { PatristicFilterOptions } from '@/lib/apologetics/patristicQuotes';
import type { PatristicQuoteFilters } from '@/types/apologetics/patristicQuote';

export interface PatristicQuoteQuickFilter {
    label: string;
    /** Subtopic slugs the button selects. Each one also brings in its child subtopics. */
    subtopics: string[];
}

/**
 * One-click filters above the quote list, in display order. To change a button,
 * edit its label or its slugs (from scripts/data/theologicalTaxonomy.ts).
 *
 * Justification lists two of its children, not `justification` itself, because
 * Sola Scriptura is also a child of `justification` in the taxonomy.
 */
export const PATRISTIC_QUOTE_QUICK_FILTERS: PatristicQuoteQuickFilter[] = [
    { label: 'Sola Scriptura', subtopics: ['sola-scriptura'] },
    { label: 'Canon', subtopics: ['the-canon-of-scripture'] },
    { label: 'Justification', subtopics: ['sola-fide', 'imputed-righteousness'] },
    { label: 'Penal Substitution', subtopics: ['penal-substitutionary-atonement'] },
    { label: 'Predestination', subtopics: ['predestination'] },
    { label: 'Perseverance', subtopics: ['perseverance'] },
    { label: 'Original Sin', subtopics: ['original-sin'] },
    { label: 'Baptism', subtopics: ['baptism'] },
    { label: 'Eucharist', subtopics: ['the-lords-supper'] },
    { label: 'Papacy', subtopics: ['the-papacy', 'the-rock-of-matthew-16-18'] }
];

/** Drops slugs that no quote uses, so a button never leads to an empty list on its own. */
export function getAvailableQuickFilters(filterOptions: PatristicFilterOptions): PatristicQuoteQuickFilter[] {
    const available = new Set(filterOptions.subtopics.map((option) => option.value));

    return PATRISTIC_QUOTE_QUICK_FILTERS.map((quickFilter) => ({
        ...quickFilter,
        subtopics: quickFilter.subtopics.filter((slug) => available.has(slug))
    })).filter(({ subtopics }) => subtopics.length > 0);
}

export function isQuickFilterActive(quickFilter: PatristicQuoteQuickFilter, filters: PatristicQuoteFilters): boolean {
    return quickFilter.subtopics.every((slug) => filters.subtopics.includes(slug));
}

/** Adds or removes the button's subtopics and leaves every other subtopic as it is. */
export function toggleQuickFilter(
    quickFilter: PatristicQuoteQuickFilter,
    filters: PatristicQuoteFilters,
    filterOptions: PatristicFilterOptions
): PatristicQuoteFilters {
    if (isQuickFilterActive(quickFilter, filters)) {
        return {
            ...filters,
            subtopics: filters.subtopics.filter((slug) => !quickFilter.subtopics.includes(slug))
        };
    }

    // The Topic filter only allows its own subtopics, so clear it when the button reaches outside it.
    const fitsTopic = quickFilter.subtopics.every((slug) =>
        filterOptions.subtopics.some((option) => option.value === slug && option.topicSlug === filters.topic)
    );

    return {
        ...filters,
        topic: fitsTopic ? filters.topic : null,
        subtopics: [...new Set([...filters.subtopics, ...quickFilter.subtopics])]
    };
}
