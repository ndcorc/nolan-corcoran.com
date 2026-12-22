/**
 * Imports data/patristic_quotes_complete.csv into Sanity, with each quote's
 * page address and subtopics from data/patristic_quotes_taxonomy.csv, and any
 * approved positions from data/patristic_quotes_positions.csv.
 *
 *   yarn migrate:patristic-quotes           # dry run: count and sample, writes nothing
 *   yarn migrate:patristic-quotes --apply   # write to Sanity
 *
 * Each quote document is replaced whole, so edits made in the Studio are lost,
 * and so is the old single `position` field. Run it only once the code that reads
 * `positions` is live.
 * Back up the dataset first: yarn backup:sanity
 */
import type { SanityClient } from '@sanity/client';
import { plainTextToPatristicQuoteBlocks } from '../src/lib/apologetics/patristicQuoteText';
import { QUOTE_POSITIONS, type QuotePosition } from '../src/lib/apologetics/patristicQuotePositions';
import { resolvePatristicEra } from '../src/lib/apologetics/patristicQuotesEras';
import { normalizePatristicFatherTitle } from '../src/lib/apologetics/patristicFatherAliases';
import { parseDiedSort, readPatristicQuotesCsv, type PatristicQuoteCsvRow } from './lib/patristicQuotesCsv';
import {
    patristicVocabularyDocument,
    patristicVocabularyReference,
    type PatristicVocabularyType
} from './lib/patristicVocabulary';
import {
    loadPatristicQuoteTaxonomy,
    taxonomySubtopicReferences,
    type PatristicQuoteTaxonomyEntry
} from './lib/patristicQuoteTaxonomyCsv';
import {
    loadQuotePositionReviews,
    parseQuotePositions,
    positionReferences,
    quotePositionId
} from './lib/patristicQuotePositionsCsv';
import { createSanityMigrationClient } from './lib/sanityMigrationClient';

const APPLY = process.argv.includes('--apply');

function uniqueValues(values: string[]): string[] {
    return [...new Set(values.map((value) => value.trim()).filter(Boolean))].sort();
}

function collectVocabulary(rows: PatristicQuoteCsvRow[]) {
    const eras = uniqueValues(rows.map((row) => resolvePatristicEra(row.Father, row.Era)));
    const fathers = uniqueValues(rows.map((row) => normalizePatristicFatherTitle(row.Father)));
    const sources = uniqueValues(rows.map((row) => row.Book));
    const works = uniqueValues(rows.map((row) => row.Source_Work));

    return {
        patristicEra: eras,
        patristicFather: fathers,
        patristicSource: sources,
        patristicWork: works,
        patristicPosition: [...QUOTE_POSITIONS]
    } satisfies Record<PatristicVocabularyType, string[]>;
}

/** The approved positions of a reviewed quote, and the CSV's Position column for the rest. */
function resolvePositions(rows: PatristicQuoteCsvRow[]): Map<string, QuotePosition[]> {
    const reviews = loadQuotePositionReviews(rows);
    const errors: string[] = [];
    const positions = new Map(
        rows.map((row) => {
            const id = row.ID.trim();
            return [id, reviews.get(id)?.approved ?? parseQuotePositions(row.Position, id, errors)] as const;
        })
    );
    if (errors.length > 0) throw new Error(errors.join('\n'));
    return positions;
}

function toSanityDocument(
    row: PatristicQuoteCsvRow,
    placement: PatristicQuoteTaxonomyEntry,
    positions: QuotePosition[]
) {
    const legacyId = row.ID.trim();
    const father = normalizePatristicFatherTitle(row.Father);
    const era = resolvePatristicEra(father, row.Era);

    return {
        _id: `patristicQuote-${legacyId.toLowerCase()}`,
        _type: 'patristicQuote' as const,
        legacyId,
        slug: { _type: 'slug' as const, current: placement.slug },
        father: patristicVocabularyReference('patristicFather', father),
        died: row.Died_AD.trim(),
        diedSort: parseDiedSort(row.Died_AD),
        era: patristicVocabularyReference('patristicEra', era),
        sourceWork: patristicVocabularyReference('patristicWork', row.Source_Work),
        sourceRef: row.Source_Ref.trim(),
        quoteText: plainTextToPatristicQuoteBlocks(row.Quote_Text.trim()),
        taxonomySubtopics: taxonomySubtopicReferences(placement.subtopics),
        positions: positionReferences(positions.map(quotePositionId)),
        book: patristicVocabularyReference('patristicSource', row.Book),
        section: row.Section.trim(),
        notes: row.Notes.trim()
    };
}

async function commitInBatches(
    client: SanityClient,
    label: string,
    documents: Array<{ _id: string; _type: string }>,
    batchSize = 50
) {
    for (let i = 0; i < documents.length; i += batchSize) {
        const batch = documents.slice(i, i + batchSize);
        const transaction = client.transaction();
        batch.forEach((doc) => transaction.createOrReplace(doc));
        await transaction.commit();
        console.log(`  ✓ ${label}: ${Math.min(i + batchSize, documents.length)} / ${documents.length}`);
    }
}

async function migrate() {
    const rows = readPatristicQuotesCsv();
    const taxonomy = loadPatristicQuoteTaxonomy(rows);
    const vocabulary = collectVocabulary(rows);
    const vocabularyDocuments = Object.entries(vocabulary).flatMap(([type, titles]) =>
        titles.map((title) => patristicVocabularyDocument(type as PatristicVocabularyType, title))
    );
    const positions = resolvePositions(rows);
    const documents = rows.map((row) => {
        const id = row.ID.trim();
        return toSanityDocument(row, taxonomy.get(id)!, positions.get(id)!);
    });

    if (!APPLY) {
        console.log(`Would replace ${documents.length} quotes and ${vocabularyDocuments.length} label documents.`);
        console.log('\nSample:');
        documents
            .filter((_, index) => index % Math.ceil(documents.length / 8) === 0)
            .forEach((doc) => {
                const subtopics = doc.taxonomySubtopics.map((ref) => ref._ref).join(', ');
                console.log(`  ${doc.legacyId}  ${doc.slug.current}: ${subtopics}`);
            });
        console.log('\nDry run: nothing was written. Add --apply to write.');
        return;
    }

    const client = await createSanityMigrationClient();

    console.log(`Seeding ${vocabularyDocuments.length} patristic vocabulary documents…`);
    await commitInBatches(client, 'vocabulary', vocabularyDocuments);

    console.log(`Migrating ${documents.length} patristic quotes to Sanity…`);
    await commitInBatches(client, 'quotes', documents);

    console.log('Migration complete.');
}

migrate().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
