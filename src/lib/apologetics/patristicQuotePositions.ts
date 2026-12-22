/**
 * The traditions a quote can support, in the order they are shown. A quote can
 * carry several. `Nuanced` is for a quote that no tradition can claim as it
 * stands, so it is used alone.
 *
 * Each title has a `patristicPosition` document in Sanity.
 */
export const QUOTE_POSITIONS = ['Roman Catholic', 'Eastern Orthodox', 'Reformed', 'Nuanced'] as const;

export type QuotePosition = (typeof QUOTE_POSITIONS)[number];

export function isQuotePosition(value: unknown): value is QuotePosition {
    return QUOTE_POSITIONS.includes(value as QuotePosition);
}

/** Drops blanks, repeats and unknown labels, and puts the rest in display order. */
export function normalizeQuotePositions(values: Array<string | null> | null | undefined): QuotePosition[] {
    return QUOTE_POSITIONS.filter((position) => values?.includes(position));
}
