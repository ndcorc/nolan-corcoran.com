/**
 * Removes the old single `position` field from patristic quotes in Sanity, now
 * that `positions` replaces it.
 *
 *   yarn remove:legacy-quote-position           # dry run
 *   yarn remove:legacy-quote-position --apply   # remove the field
 *
 * Before --apply: back up the dataset (yarn backup:sanity), run
 * `yarn migrate:quote-positions --apply` and deploy the code that reads
 * `positions`. It cannot be undone without the backup.
 *
 * It refuses to run while any quote would be left without its label.
 */
import { createSanityMigrationClient, createSanityReadClient } from './lib/sanityMigrationClient';

const APPLY = process.argv.includes('--apply');
const BATCH_SIZE = 100;
const SAMPLE_SIZE = 12;

interface QuoteDoc {
    _id: string;
    legacyId: string;
    father: string | null;
    old: string;
    positions: (string | null)[] | null;
}

async function main() {
    const { client: reader, seesDrafts } = createSanityReadClient();
    const client = APPLY ? await createSanityMigrationClient() : reader;
    if (!seesDrafts) console.log('No token found, so unpublished drafts are not counted.\n');

    const total = await client.fetch<number>('count(*[_type == "patristicQuote"])');
    const targets = await client.fetch<QuoteDoc[]>(
        `*[_type == "patristicQuote" && defined(position)] | order(legacyId asc) {
            _id,
            legacyId,
            "father": father->title,
            "old": coalesce(position->title, position),
            "positions": positions[]->title
        }`
    );
    const unmoved = targets.filter((quote) => !quote.positions?.length || quote.positions.includes(null));

    console.log(`Quotes in Sanity:         ${total}`);
    console.log(`Still have the old field: ${targets.length}`);
    console.log(`Without new positions:    ${unmoved.length}`);

    if (targets.length > 0) {
        console.log('\nSample (old label to remove → what stays):');
        const step = Math.max(1, Math.floor(targets.length / SAMPLE_SIZE));
        targets
            .filter((_, index) => index % step === 0)
            .slice(0, SAMPLE_SIZE)
            .forEach(({ legacyId, father, old, positions }) =>
                console.log(`  ${legacyId}  ${father}: ${old} → ${positions?.join(' + ') || 'NOTHING'}`)
            );
    }

    if (unmoved.length > 0) {
        throw new Error(
            `\nStopped: ${unmoved.length} quote(s) would lose their label, e.g. ` +
                `${unmoved
                    .slice(0, 10)
                    .map((quote) => quote._id)
                    .join(', ')}.\n` +
                'Run `yarn migrate:quote-positions --apply` first.'
        );
    }
    if (!APPLY) {
        console.log('\nDry run: nothing was written. Add --apply to write.');
        return;
    }

    for (let i = 0; i < targets.length; i += BATCH_SIZE) {
        const transaction = client.transaction();
        for (const quote of targets.slice(i, i + BATCH_SIZE)) {
            transaction.patch(quote._id, (patch) => patch.unset(['position']));
        }
        await transaction.commit();
        console.log(`  cleaned ${Math.min(i + BATCH_SIZE, targets.length)} / ${targets.length}`);
    }
    console.log(`\n✓ Removed the old field from ${targets.length} quotes.`);
}

main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
