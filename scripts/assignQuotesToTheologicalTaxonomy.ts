/**
 * Links every patristic quote in Sanity to its subtopics in the theological
 * taxonomy, as listed in data/patristic_quotes_taxonomy.csv.
 *
 *   yarn assign:quote-taxonomy           # dry run: count and sample, writes nothing
 *   yarn assign:quote-taxonomy --apply   # write to Sanity
 *
 * Only `taxonomySubtopics` is changed, and only on quotes where it differs, so
 * it is safe to re-run. It overwrites links that were edited in the Studio.
 */
import { createSanityMigrationClient, createSanityReadClient } from './lib/sanityMigrationClient';
import { readPatristicQuotesCsv } from './lib/patristicQuotesCsv';
import { loadPatristicQuoteTaxonomy, taxonomySubtopicReferences } from './lib/patristicQuoteTaxonomyCsv';
import { subtopicId } from './lib/theologicalTaxonomyDocs';

const APPLY = process.argv.includes('--apply');
const BATCH_SIZE = 100;
const SAMPLE_SIZE = 12;

interface QuoteDoc {
    _id: string;
    legacyId: string;
    father: string | null;
    current: string[] | null;
}

async function main() {
    const taxonomy = loadPatristicQuoteTaxonomy(readPatristicQuotesCsv());

    const { client: reader, seesDrafts } = createSanityReadClient();
    const client = APPLY ? await createSanityMigrationClient() : reader;

    const existingSubtopics = new Set(await client.fetch<string[]>('*[_type == "subtopic"]._id'));
    const needed = new Set([...taxonomy.values()].flatMap((e) => e.subtopics.map(subtopicId)));
    const missingSubtopics = [...needed].filter((id) => !existingSubtopics.has(id)).sort();
    if (missingSubtopics.length > 0) {
        throw new Error(
            `Subtopics missing in Sanity; run \`yarn seed:theological-taxonomy\` first:\n` +
                missingSubtopics.map((id) => `  ✗ ${id}`).join('\n')
        );
    }

    const quotes = await client.fetch<QuoteDoc[]>(
        `*[_type == "patristicQuote"] | order(legacyId asc) {
            _id, legacyId, "father": father->title, "current": taxonomySubtopics[]._ref
        }`
    );

    const changes = quotes.flatMap((quote) => {
        const entry = taxonomy.get(quote.legacyId);
        if (!entry) return [];
        const next = entry.subtopics.map(subtopicId);
        const same = next.join() === (quote.current ?? []).join();
        return same ? [] : [{ quote, subtopics: entry.subtopics }];
    });

    const inSanity = new Set(quotes.map((quote) => quote.legacyId));
    const notInSanity = [...taxonomy.keys()].filter((id) => !inSanity.has(id));
    const notInCsv = quotes.filter((quote) => !taxonomy.has(quote.legacyId));

    console.log(`Quotes in Sanity:  ${quotes.length}${seesDrafts ? ' (with drafts)' : ''}`);
    console.log(`Already right:     ${quotes.length - changes.length - notInCsv.length}`);
    console.log(`To link:           ${changes.length}`);
    if (!seesDrafts) console.log('No token found, so unpublished drafts are not counted.');
    if (notInSanity.length) console.warn(`In the CSV but not in Sanity: ${notInSanity.join(', ')}`);
    if (notInCsv.length) {
        console.warn(`In Sanity but not in the CSV: ${notInCsv.map((q) => q._id).join(', ')}`);
    }

    if (changes.length > 0) {
        console.log('\nSample:');
        const step = Math.max(1, Math.floor(changes.length / SAMPLE_SIZE));
        changes
            .filter((_, index) => index % step === 0)
            .slice(0, SAMPLE_SIZE)
            .forEach(({ quote, subtopics }) =>
                console.log(`  ${quote.legacyId}  ${quote.father}: ${subtopics.join(', ')}`)
            );
    }

    if (!APPLY) {
        console.log('\nDry run: nothing was written. Add --apply to write.');
        return;
    }

    for (let i = 0; i < changes.length; i += BATCH_SIZE) {
        const transaction = client.transaction();
        for (const { quote, subtopics } of changes.slice(i, i + BATCH_SIZE)) {
            transaction.patch(quote._id, (patch) =>
                patch.set({ taxonomySubtopics: taxonomySubtopicReferences(subtopics) })
            );
        }
        await transaction.commit();
        console.log(`  linked ${Math.min(i + BATCH_SIZE, changes.length)} / ${changes.length}`);
    }

    console.log(`\n✓ Linked ${changes.length} quotes.`);
}

main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
