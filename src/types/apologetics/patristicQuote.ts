import type { PortableTextBlock } from '@portabletext/types';
import type { QuotePosition } from '@/lib/apologetics/patristicQuotePositions';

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
    /** Topic title of the primary (first) subtopic. */
    topic: string;
    /** Topic slug of the primary subtopic (null when no subtopic is assigned). */
    topicSlug: string | null;
    /** All topic slugs covered by assigned subtopics. */
    topicSlugs: string[];
    /** Subtopic display titles, primary first. */
    subtopics: string[];
    /** Subtopic slugs for filtering, primary first. */
    subtopicSlugs: string[];
    /** Every tradition the quote supports, in display order. Empty when none is set. */
    positions: QuotePosition[];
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
    /** A quote must carry all of these. */
    positions: string[];
}

export interface PatristicQuoteStats {
    byEra: Record<string, number>;
    /** A quote counts once under each of its positions, so these can add up to more than the total. */
    byPosition: Array<{ position: QuotePosition; count: number }>;
    /** Whether any quote carries more than one position. */
    hasSharedPositions: boolean;
}

export interface BadgeStyle {
    bg: string;
    text: string;
    border?: string;
}
