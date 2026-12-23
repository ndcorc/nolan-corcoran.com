/**
 * data/patristic_quotes_corrections.csv records corrections and removals of
 * quotes that are already in Sanity, one row per field, for scripts/correctPatristicQuotes.ts.
 *
 *   ID          legacy quote ID (FC001)
 *   Action      correct: set Field to New
 *               remove:  delete the quote; Old is its text, checked first
 *   Field       column name in data/patristic_quotes_complete.csv
 *   Old         the value expected in Sanity
 *   Old_In_CSV  only where the quotes CSV had something else, also accepted
 *   New         the corrected value, the same as in the quotes CSV now
 *   Status, Reason  for reading only
 */
import fs from 'fs';
import path from 'path';
import { parseCsv, type PatristicQuoteCsvRow } from './patristicQuotesCsv';

const CORRECTIONS_CSV_PATH = 'data/patristic_quotes_corrections.csv';

export const CORRECTABLE_FIELDS = [
    'Father',
    'Died_AD',
    'Era',
    'Source_Work',
    'Source_Ref',
    'Quote_Text',
    'Notes'
] as const;

export type CorrectableField = (typeof CORRECTABLE_FIELDS)[number];

export interface PatristicQuoteCorrection {
    id: string;
    field: CorrectableField;
    /** Values that may be replaced. Anything else in Sanity stops the script. */
    expected: string[];
    next: string;
}

export interface PatristicQuoteRemoval {
    id: string;
    expectedTexts: string[];
}

function isCorrectableField(value: string): value is CorrectableField {
    return (CORRECTABLE_FIELDS as readonly string[]).includes(value);
}

/** Reads the file and stops if it disagrees with the quotes CSV, so the two can't drift apart. */
export function loadPatristicQuoteCorrections(quotes: PatristicQuoteCsvRow[]): {
    corrections: PatristicQuoteCorrection[];
    removals: PatristicQuoteRemoval[];
} {
    const csv = fs.readFileSync(path.join(process.cwd(), CORRECTIONS_CSV_PATH), 'utf8');
    const quoteById = new Map(quotes.map((quote) => [quote.ID.trim(), quote]));
    const corrections: PatristicQuoteCorrection[] = [];
    const removals: PatristicQuoteRemoval[] = [];
    const errors: string[] = [];

    for (const row of parseCsv(csv)) {
        const id = row.ID.trim();
        const next = row.New.trim();
        const expected = [row.Old.trim()];
        if (row.Old_In_CSV.trim()) expected.push(row.Old_In_CSV.trim());

        if (row.Action === 'remove') {
            if (quoteById.has(id)) errors.push(`${id}: to be removed, but still in the quotes CSV`);
            removals.push({ id, expectedTexts: expected });
        } else if (row.Action === 'correct' && isCorrectableField(row.Field)) {
            const quote = quoteById.get(id);
            if (!quote) errors.push(`${id}: to be corrected, but not in the quotes CSV`);
            else if (quote[row.Field].trim() !== next) {
                errors.push(`${id}: ${row.Field} differs from the quotes CSV`);
            }
            if (!next && ['Father', 'Era', 'Source_Work', 'Quote_Text'].includes(row.Field)) {
                errors.push(`${id}: ${row.Field} can't be emptied`);
            }
            corrections.push({ id, field: row.Field, expected, next });
        } else {
            errors.push(`${id}: unknown action or field "${row.Action} ${row.Field}"`);
        }
    }

    if (errors.length > 0) {
        throw new Error(
            `${CORRECTIONS_CSV_PATH} has ${errors.length} problem(s):\n` +
                errors.map((error) => `  ✗ ${error}`).join('\n')
        );
    }
    return { corrections, removals };
}
