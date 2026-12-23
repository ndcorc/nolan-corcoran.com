/**
 * Adds the quotes that are in data/patristic_quotes_complete.csv but not yet in Sanity.
 *
 *   yarn add:quotes           # preview: count and sample, writes nothing
 *   yarn add:quotes --apply   # write to Sanity
 *
 * Add --all to print every new quote instead of a sample.
 *
 * Quotes that are already in Sanity are never touched, so Studio edits are safe.
 * It is one transaction, so either every new quote is added or none is. Safe to
 * re-run. To back up, preview and write in one go: yarn update:quotes.
 */
import { normalizePatristicFatherTitle } from '../src/lib/apologetics/patristicFatherAliases';
import { resolvePatristicEra } from '../src/lib/apologetics/patristicQuotesEras';
import { resolvePositions, toSanityDocument } from './lib/patristicQuoteDocument';
import { loadPatristicQuoteTaxonomy } from './lib/patristicQuoteTaxonomyCsv';
import { readPatristicQuotesCsv } from './lib/patristicQuotesCsv';
import {
    patristicVocabularyDocument,
    resolvePatristicVocabulary,
    type PatristicVocabularyType
} from './lib/patristicVocabulary';
import { createSanityMigrationClient, createSanityReadClient } from './lib/sanityMigrationClient';

const APPLY = process.argv.includes('--apply');
const SHOW_ALL = process.argv.includes('--all');
const SAMPLE_SIZE = 12;

interface LiveQuote {
    _id: string;
    legacyId: string | null;
    slug: string | null;
}

async function main() {
    const rows = readPatristicQuotesCsv();
    const taxonomy = loadPatristicQuoteTaxonomy(rows);
    const positions = resolvePositions(rows);

    const { client: reader, seesDrafts } = createSanityReadClient();
    const client = APPLY ? (await createSanityMigrationClient()).withConfig({ perspective: 'raw' }) : reader;

    const live = await client.fetch<LiveQuote[]>(
        '*[_type == "patristicQuote"] { _id, legacyId, "slug": slug.current }'
    );
    if (live.length === 0) throw new Error('No quotes found in Sanity, so nothing was changed.');
    const liveIds = new Set(live.map((quote) => quote.legacyId));
    const newRows = rows.filter((row) => !liveIds.has(row.ID.trim()));

    const labels = newRows.flatMap((row) => {
        const father = normalizePatristicFatherTitle(row.Father);
        const titles: Array<[PatristicVocabularyType, string]> = [
            ['patristicFather', father],
            ['patristicEra', resolvePatristicEra(father, row.Era)],
            ['patristicWork', row.Source_Work],
            ['patristicSource', row.Book]
        ];
        return titles
            .filter(([, title]) => title.trim())
            .map(([type, title]) => patristicVocabularyDocument(type, title));
    });
    const vocabulary = await resolvePatristicVocabulary(client, labels);
    const problems = [...vocabulary.problems];

    const documents = newRows.map((row) => {
        const id = row.ID.trim();
        const doc = toSanityDocument(row, taxonomy.get(id)!, positions.get(id)!);
        for (const label of [doc.father, doc.era, doc.sourceWork, doc.book]) {
            if (label) label._ref = vocabulary.refs.get(label._ref) ?? label._ref;
        }
        return doc;
    });

    const usedIds = new Set(live.map((quote) => quote._id));
    const usedSlugs = new Map(live.map((quote) => [quote.slug, quote._id]));
    for (const doc of documents) {
        if (usedIds.has(doc._id)) problems.push(`${doc._id} already exists under another quote ID`);
        const other = usedSlugs.get(doc.slug.current);
        if (other) problems.push(`${doc.legacyId}: ${other} already has the address ${doc.slug.current}`);
    }

    const pointedTo = documents.flatMap((doc) =>
        [...doc.taxonomySubtopics, ...doc.positions].map((reference) => reference._ref)
    );
    const needed = [...new Set(pointedTo)];
    const found = new Set(await client.fetch<string[]>('*[_id in $ids]._id', { ids: needed }));
    for (const id of needed) {
        if (!found.has(id)) problems.push(`${id}: this subtopic or position is not in Sanity`);
    }

    console.log(`Quotes in Sanity:  ${liveIds.size}`);
    console.log(`Quotes to add:     ${documents.length}`);
    if (vocabulary.toCreate.length > 0) {
        console.log(`New labels:        ${vocabulary.toCreate.map((doc) => doc.title).join('; ')}`);
    }
    if (!seesDrafts) console.log('No token found, so unpublished drafts are not counted.');

    if (documents.length > 0) {
        console.log(SHOW_ALL ? '\nQuotes:' : '\nSample (--all shows every quote):');
        const step = SHOW_ALL ? 1 : Math.max(1, Math.floor(newRows.length / SAMPLE_SIZE));
        newRows
            .filter((_, index) => index % step === 0)
            .slice(0, SHOW_ALL ? undefined : SAMPLE_SIZE)
            .forEach((row) => {
                const text = row.Quote_Text.length > 110 ? `${row.Quote_Text.slice(0, 110)}…` : row.Quote_Text;
                console.log(`  ${row.ID}  ${row.Father}, ${row.Source_Work}: ${text}`);
            });
    }

    if (problems.length > 0) {
        throw new Error(
            `\nStopped, nothing was written. ${problems.length} problem(s):\n` +
                problems.map((problem) => `  ✗ ${problem}`).join('\n')
        );
    }
    if (!APPLY) {
        console.log('\nDry run: nothing was written. Add --apply to write.');
        return;
    }
    if (documents.length === 0) return;

    const transaction = client.transaction();
    vocabulary.toCreate.forEach((doc) => transaction.createIfNotExists(doc));
    documents.forEach((doc) => transaction.create(doc));
    await transaction.commit();
    console.log(`\n✓ Added ${documents.length} quotes.`);
}

main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
