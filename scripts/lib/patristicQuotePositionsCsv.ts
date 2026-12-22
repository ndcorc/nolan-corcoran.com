/**
 * data/patristic_quotes_positions.csv holds position changes under review.
 *
 *   ID        legacy quote ID (FC001)
 *   Father    for reading only
 *   Current   the label the quote had when the change was proposed
 *   Proposed  suggested positions, joined with "|". Never used by itself.
 *   Approved  empty: keep the current label
 *             yes:   use Proposed
 *             or the positions to use instead, joined with "|"
 *   Reason    for reading only
 *
 * A quote that is not listed, or not approved, keeps the Position column of
 * data/patristic_quotes_complete.csv.
 */
import fs from 'fs';
import path from 'path';
import {
    isQuotePosition,
    normalizeQuotePositions,
    QUOTE_POSITIONS,
    type QuotePosition
} from '@/lib/apologetics/patristicQuotePositions';
import { parseCsv, type PatristicQuoteCsvRow } from './patristicQuotesCsv';
import { patristicVocabularyId } from './patristicVocabulary';

export interface QuotePositionReview {
    id: string;
    current: QuotePosition[];
    proposed: QuotePosition[];
    /** Null until it is approved. */
    approved: QuotePosition[] | null;
}

const POSITIONS_CSV_PATH = 'data/patristic_quotes_positions.csv';

export function loadQuotePositionReviews(quotes: PatristicQuoteCsvRow[]): Map<string, QuotePositionReview> {
    const csv = fs.readFileSync(path.join(process.cwd(), POSITIONS_CSV_PATH), 'utf8').replace(/^\uFEFF/, '');
    const quoteIds = new Set(quotes.map((quote) => quote.ID.trim()));
    const reviews = new Map<string, QuotePositionReview>();
    const errors: string[] = [];

    for (const row of parseCsv(csv)) {
        const id = (row.ID ?? '').trim();
        const parse = (column: string) => parseQuotePositions(row[column] ?? '', `${id} ${column}`, errors);
        const proposed = parse('Proposed');
        const answer = (row.Approved ?? '').trim();

        if (!id) errors.push('A row has no ID');
        // Harmless: the quote was removed, or the ID is mistyped.
        else if (!quoteIds.has(id)) console.warn(`${id}: in ${POSITIONS_CSV_PATH}, but not in the quotes CSV`);
        if (reviews.has(id)) errors.push(`${id}: listed twice`);
        if (/^yes$/i.test(answer) && proposed.length === 0) errors.push(`${id}: approved, but nothing is proposed`);

        const approved = !answer ? null : /^yes$/i.test(answer) ? proposed : parse('Approved');
        reviews.set(id, { id, current: parse('Current'), proposed, approved });
    }

    if (errors.length > 0) {
        throw new Error(
            `${POSITIONS_CSV_PATH} has ${errors.length} problem(s):\n` +
                errors.map((error) => `  ✗ ${error}`).join('\n')
        );
    }
    return reviews;
}

export function parseQuotePositions(value: string, where: string, errors: string[]): QuotePosition[] {
    const labels = value
        .split('|')
        .map((label) => label.trim())
        .filter(Boolean);
    for (const label of labels) {
        if (!isQuotePosition(label)) {
            errors.push(`${where}: unknown position "${label}". Use ${QUOTE_POSITIONS.join(', ')}.`);
        }
    }
    return normalizeQuotePositions(labels);
}

export function quotePositionId(position: QuotePosition): string {
    return patristicVocabularyId('patristicPosition', position);
}

export function positionReferences(ids: string[]) {
    return ids.map((id) => ({ _type: 'reference' as const, _ref: id, _key: id }));
}
