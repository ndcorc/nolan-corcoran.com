/**
 * data/patristic_quotes_taxonomy.csv says where each quote sits in the
 * theological taxonomy, and fixes its page address.
 *
 *   ID        legacy quote ID (FC001)
 *   Slug      page address under /apologetics/quotes. Never change it: the page
 *             is indexed there, whatever the quote is later tagged with.
 *   Subtopics subtopic slugs from scripts/data/theologicalTaxonomy.ts, joined
 *             with "|". The first is the primary placement.
 */
import fs from 'fs';
import path from 'path';
import { parseCsv, slugify, type PatristicQuoteCsvRow } from './patristicQuotesCsv';
import { buildTaxonomyDocs, subtopicId } from './theologicalTaxonomyDocs';

export interface PatristicQuoteTaxonomyEntry {
    id: string;
    slug: string;
    subtopics: string[];
}

const TAXONOMY_CSV_PATH = 'data/patristic_quotes_taxonomy.csv';

export function readPatristicQuoteTaxonomy(): PatristicQuoteTaxonomyEntry[] {
    const csv = fs.readFileSync(path.join(process.cwd(), TAXONOMY_CSV_PATH), 'utf8');
    return parseCsv(csv).map((row) => ({
        id: (row.ID ?? '').trim(),
        slug: (row.Slug ?? '').trim(),
        subtopics: (row.Subtopics ?? '')
            .split('|')
            .map((slug) => slug.trim())
            .filter(Boolean)
    }));
}

/** Returns every problem that would leave a quote unlinked, misfiled or at the wrong address. */
export function validatePatristicQuoteTaxonomy(
    entries: PatristicQuoteTaxonomyEntry[],
    quotes: PatristicQuoteCsvRow[]
): string[] {
    const taxonomy = buildTaxonomyDocs();
    const errors = [...taxonomy.errors];
    const parentBySlug = new Map(taxonomy.subtopics.map((s) => [s.slug, s.parentSlug]));

    const isAncestor = (candidate: string, slug: string) => {
        for (let parent = parentBySlug.get(slug); parent; parent = parentBySlug.get(parent)) {
            if (parent === candidate) return true;
        }
        return false;
    };

    const quoteIds = new Set(quotes.map((quote) => quote.ID.trim()));
    const seenIds = new Set<string>();
    const seenSlugs = new Map<string, string>();

    for (const { id, slug, subtopics } of entries) {
        if (!quoteIds.has(id)) errors.push(`${id}: not in patristic_quotes_complete.csv`);
        if (seenIds.has(id)) errors.push(`${id}: listed twice`);
        seenIds.add(id);

        if (!slug.endsWith(`-${id.toLowerCase()}`)) {
            errors.push(`${id}: slug "${slug}" must end with "-${id.toLowerCase()}"`);
        }
        if (seenSlugs.has(slug)) errors.push(`${id}: same slug as ${seenSlugs.get(slug)}`);
        seenSlugs.set(slug, id);

        if (subtopics.length === 0) errors.push(`${id}: no subtopic`);
        if (new Set(subtopics).size !== subtopics.length) errors.push(`${id}: repeated subtopic`);
        for (const subtopic of subtopics) {
            if (!parentBySlug.has(subtopic)) {
                errors.push(`${id}: unknown subtopic "${subtopic}"`);
            }
            // Filters and search already include everything under a subtopic's parents.
            for (const other of subtopics) {
                if (isAncestor(subtopic, other)) {
                    errors.push(`${id}: "${subtopic}" is redundant beside "${other}", which is under it`);
                }
            }
        }
    }

    for (const quote of quotes) {
        const id = quote.ID.trim();
        if (seenIds.has(id)) continue;
        const start = slugify(quote.Father);
        errors.push(
            `${id}: add a row to ${TAXONOMY_CSV_PATH}, e.g. ${id},${start}-<subtopic>-${id.toLowerCase()},<subtopic>`
        );
    }

    return errors;
}

/** Reads the file and stops the script if anything in it is wrong. */
export function loadPatristicQuoteTaxonomy(quotes: PatristicQuoteCsvRow[]): Map<string, PatristicQuoteTaxonomyEntry> {
    const entries = readPatristicQuoteTaxonomy();
    const errors = validatePatristicQuoteTaxonomy(entries, quotes);
    if (errors.length > 0) {
        throw new Error(
            `${TAXONOMY_CSV_PATH} has ${errors.length} problem(s):\n` + errors.map((error) => `  ✗ ${error}`).join('\n')
        );
    }
    return new Map(entries.map((entry) => [entry.id, entry]));
}

export function taxonomySubtopicReferences(subtopics: string[]) {
    return subtopics.map((slug) => ({
        _type: 'reference' as const,
        _ref: subtopicId(slug),
        _key: subtopicId(slug)
    }));
}
