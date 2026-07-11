import { ERA_ORDER } from '@/lib/apologetics/patristicQuotesTheme';
import {
    buildSubtopicChildrenMap,
    buildTaxonomyFilterOptions,
    collectFilterableSubtopicSlugs,
    expandSubtopicFilterSlugs,
    filterSubtopicOptionsForTopic,
    type TheologicalTaxonomy
} from '@/lib/apologetics/theologicalTaxonomy';
import type {
    PatristicQuote,
    PatristicQuoteFilters,
    PatristicQuoteSortField,
    PatristicQuoteStats,
    SortDirection
} from '@/types/apologetics/patristicQuote';

export function computePatristicQuoteStats(quotes: PatristicQuote[]): PatristicQuoteStats {
    const byEra: Record<string, number> = {};
    const byPosition: Record<string, number> = {};

    quotes.forEach((quote) => {
        byEra[quote.era] = (byEra[quote.era] || 0) + 1;
        if (quote.position) {
            byPosition[quote.position] = (byPosition[quote.position] || 0) + 1;
        }
    });

    return { byEra, byPosition };
}

function quoteMatchesTopic(quote: PatristicQuote, topicSlug: string): boolean {
    if (quote.topicSlug === topicSlug) return true;
    return quote.topicSlugs.includes(topicSlug);
}

function buildSubtopicSearchText(
    taxonomy: TheologicalTaxonomy,
    subtopicSlugs: string[]
): string[] {
    const subtopicBySlug = new Map(taxonomy.subtopics.map((subtopic) => [subtopic.slug, subtopic]));
    const titles = new Set<string>();

    for (const slug of subtopicSlugs) {
        let currentSlug: string | null = slug;
        const seen = new Set<string>();

        while (currentSlug && !seen.has(currentSlug)) {
            seen.add(currentSlug);
            const subtopic = subtopicBySlug.get(currentSlug);
            if (!subtopic) break;

            titles.add(subtopic.title);
            subtopic.aliases.forEach((alias) => titles.add(alias));
            currentSlug = subtopic.parentSlug;
        }
    }

    return [...titles];
}

export function filterAndSortPatristicQuotes(
    quotes: PatristicQuote[],
    filters: PatristicQuoteFilters,
    sortBy: PatristicQuoteSortField,
    sortDir: SortDirection,
    taxonomy: TheologicalTaxonomy
): PatristicQuote[] {
    const search = filters.search.toLowerCase();
    const childrenMap = buildSubtopicChildrenMap(taxonomy);
    const expandedSubtopicSlugs =
        filters.subtopics.length > 0
            ? expandSubtopicFilterSlugs(filters.subtopics, childrenMap)
            : null;

    const filtered = quotes.filter((quote) => {
        const searchableSubtopics = buildSubtopicSearchText(taxonomy, quote.subtopicSlugs);

        const matchesSearch =
            !search ||
            quoteMatchesFatherSearch(quote, search) ||
            quote.quote.toLowerCase().includes(search) ||
            quote.source.toLowerCase().includes(search) ||
            quote.topic.toLowerCase().includes(search) ||
            quote.subtopics.some((subtopic) => subtopic.toLowerCase().includes(search)) ||
            searchableSubtopics.some((subtopic) => subtopic.toLowerCase().includes(search)) ||
            quote.section.toLowerCase().includes(search) ||
            quote.notes.toLowerCase().includes(search);

        const matchesTopic =
            !filters.topic ||
            (quote.topicSlug ? quoteMatchesTopic(quote, filters.topic) : quote.topic === filters.topic);

        const matchesSubtopics =
            !expandedSubtopicSlugs ||
            quote.subtopicSlugs.some((subtopicSlug) => expandedSubtopicSlugs.has(subtopicSlug));

        return (
            matchesSearch &&
            matchesTopic &&
            matchesSubtopics &&
            (!filters.father || quote.father === filters.father) &&
            (!filters.era || quote.era === filters.era) &&
            (!filters.source || quote.source === filters.source) &&
            (!filters.position || quote.position === filters.position)
        );
    });

    return [...filtered].sort((a, b) => {
        let valueA: string | number;
        let valueB: string | number;

        if (sortBy === 'died') {
            valueA = a.diedSort;
            valueB = b.diedSort;
        } else if (sortBy === 'era') {
            valueA = ERA_ORDER[a.era] ?? 99;
            valueB = ERA_ORDER[b.era] ?? 99;
        } else {
            valueA = a[sortBy];
            valueB = b[sortBy];
        }

        if (valueA < valueB) return sortDir === 'asc' ? -1 : 1;
        if (valueA > valueB) return sortDir === 'asc' ? 1 : -1;
        return 0;
    });
}

export function hasActivePatristicFilters(filters: PatristicQuoteFilters): boolean {
    return Boolean(
        filters.search ||
            filters.topic ||
            filters.father ||
            filters.era ||
            filters.source ||
            filters.subtopics.length > 0 ||
            filters.position
    );
}

const unique = (values: string[]) => [...new Set(values)].sort();

export interface FatherFilterOption {
    value: string;
    label: string;
    aliases: string[];
}

function buildFatherFilterOptions(quotes: PatristicQuote[]): FatherFilterOption[] {
    const aliasesByFather = new Map<string, Set<string>>();

    quotes.forEach((quote) => {
        if (!aliasesByFather.has(quote.father)) {
            aliasesByFather.set(quote.father, new Set(quote.fatherAliases));
        } else {
            quote.fatherAliases.forEach((alias) => aliasesByFather.get(quote.father)!.add(alias));
        }
    });

    return [...aliasesByFather.keys()]
        .sort((a, b) => a.localeCompare(b))
        .map((father) => ({
            value: father,
            label: father,
            aliases: [...(aliasesByFather.get(father) ?? [])].sort()
        }));
}

function quoteMatchesFatherSearch(quote: PatristicQuote, search: string): boolean {
    if (quote.father.toLowerCase().includes(search)) return true;
    return quote.fatherAliases.some((alias) => alias.toLowerCase().includes(search));
}

export function getPatristicFilterOptions(
    quotes: PatristicQuote[],
    taxonomy: TheologicalTaxonomy
) {
    const usedTopicSlugs = new Set(quotes.flatMap((quote) => quote.topicSlugs));
    const filterableSubtopicSlugs = collectFilterableSubtopicSlugs(
        quotes.flatMap((quote) => quote.subtopicSlugs),
        taxonomy
    );

    const { topics, subtopics } = buildTaxonomyFilterOptions(taxonomy, usedTopicSlugs);

    return {
        topics,
        subtopics: subtopics.filter((subtopic) => filterableSubtopicSlugs.has(subtopic.value)),
        fathers: buildFatherFilterOptions(quotes),
        eras: unique(quotes.map((q) => q.era)),
        sources: unique(quotes.map((q) => q.source).filter(Boolean)),
        positions: unique(quotes.map((q) => q.position).filter(Boolean))
    };
}

export function getVisibleSubtopicFilterOptions(
    filterOptions: ReturnType<typeof getPatristicFilterOptions>,
    topicSlug: string | null
) {
    return filterSubtopicOptionsForTopic(filterOptions.subtopics, topicSlug);
}

export type PatristicFilterOptions = ReturnType<typeof getPatristicFilterOptions>;

export function sanitizeSubtopicFilters(
    filters: PatristicQuoteFilters,
    filterOptions: PatristicFilterOptions
): PatristicQuoteFilters {
    if (!filters.topic || filters.subtopics.length === 0) return filters;

    const allowed = new Set(
        getVisibleSubtopicFilterOptions(filterOptions, filters.topic).map((option) => option.value)
    );
    const subtopics = filters.subtopics.filter((slug) => allowed.has(slug));
    if (subtopics.length === filters.subtopics.length) return filters;
    return { ...filters, subtopics };
}
