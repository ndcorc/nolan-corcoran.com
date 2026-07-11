import type { PortableTextBlock } from '@portabletext/types';

export type QuotePosition = 'Reformed' | 'Roman Catholic' | 'Nuanced';

export interface PatristicQuote {
    id: string;
    slug: string;
    father: string;
    fatherAliases: string[];
    died: string;
    diedSort: number;
    era: string;
    source: string;
    ref: string;
    /** Plain-text quote body (search, copy, SEO). */
    quote: string;
    /** Rich quote body with inline bold / italic marks from Sanity. */
    quoteBlocks: PortableTextBlock[];
    /** Primary topic display title (from new taxonomy when assigned). */
    topic: string;
    /** Primary topic slug for filtering (null when only legacy labels exist). */
    topicSlug: string | null;
    /** All topic slugs covered by assigned subtopics. */
    topicSlugs: string[];
    /** Subtopic display titles. */
    subtopics: string[];
    /** Subtopic slugs for filtering. */
    subtopicSlugs: string[];
    position: QuotePosition | '';
    book: string;
    section: string;
    notes: string;
}

export type PatristicQuoteSortField = 'father' | 'died' | 'era' | 'topic';
export type PatristicQuoteViewMode = 'cards' | 'table';
export type SortDirection = 'asc' | 'desc';

export interface PatristicQuoteFilters {
    search: string;
    topic: string | null;
    father: string | null;
    era: string | null;
    source: string | null;
    subtopics: string[];
    position: string | null;
}

export interface PatristicQuoteStats {
    byEra: Record<string, number>;
    byPosition: Record<string, number>;
}

export interface BadgeStyle {
    bg: string;
    text: string;
    border?: string;
}
