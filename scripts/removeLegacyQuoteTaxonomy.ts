/**
 * Removes the old Topic and Subtopics fields from patristic quotes in Sanity,
 * now that `taxonomySubtopics` replaces them.
 *
 *   yarn remove:legacy-quote-taxonomy                       # dry run
 *   yarn remove:legacy-quote-taxonomy --apply               # remove the fields
 *   yarn remove:legacy-quote-taxonomy --old-lists           # dry run
 *   yarn remove:legacy-quote-taxonomy --old-lists --apply   # delete the old label documents
 *
 * Before --apply: back up the dataset (yarn backup:sanity), link the quotes
 * (yarn assign:quote-taxonomy --apply) and deploy the code that no longer reads
 * these fields. It cannot be undone without the backup.
 *
 * It refuses to run while any quote has no link to the new taxonomy, or, with
 * --old-lists, while anything still refers to an old label.
 */
import type { SanityClient } from '@sanity/client';
import { createSanityMigrationClient, createSanityReadClient } from './lib/sanityMigrationClient';

const APPLY = process.argv.includes('--apply');
const OLD_LISTS = process.argv.includes('--old-lists');
const BATCH_SIZE = 100;
const SAMPLE_SIZE = 12;

const LEGACY_FIELDS = ['topic', 'subtopics', 'subtopic'];

interface QuoteDoc {
    _id: string;
    legacyId: string;
    father: string | null;
    hasLegacy: boolean;
    topic: string | null;
    subtopics: string[] | null;
    linked: (string | null)[] | null;
}

function sample<T>(items: T[]): T[] {
    const step = Math.max(1, Math.floor(items.length / SAMPLE_SIZE));
    return items.filter((_, index) => index % step === 0).slice(0, SAMPLE_SIZE);
}

async function removeFields(client: SanityClient) {
    const quotes = await client.fetch<QuoteDoc[]>(
        `*[_type == "patristicQuote"] | order(legacyId asc) {
            _id,
            legacyId,
            "father": father->title,
            "hasLegacy": defined(topic) || defined(subtopics) || defined(subtopic),
            "topic": coalesce(topic->title, topic),
            "subtopics": coalesce(subtopics[]->title, subtopics),
            "linked": taxonomySubtopics[]->title
        }`
    );
    if (quotes.length === 0) throw new Error('No quotes found, so nothing was changed.');

    const unlinked = quotes.filter((quote) => !quote.linked?.length || quote.linked.includes(null));
    const targets = quotes.filter((quote) => quote.hasLegacy);

    console.log(`Quotes in Sanity:              ${quotes.length}`);
    console.log(`Still have the old fields:     ${targets.length}`);
    console.log(`Not linked to the new taxonomy: ${unlinked.length}`);

    if (targets.length > 0) {
        console.log('\nSample (old labels to remove → what stays):');
        for (const quote of sample(targets)) {
            const old = [quote.topic, ...(quote.subtopics ?? [])].filter(Boolean).join(' | ');
            const kept = (quote.linked ?? []).join(' | ') || 'NOTHING';
            console.log(`  ${quote.legacyId}  ${quote.father}: ${old} → ${kept}`);
        }
    }

    if (unlinked.length > 0) {
        throw new Error(
            `\nStopped: ${unlinked.length} quote(s) would be left with no topic, e.g. ` +
                `${unlinked
                    .slice(0, 10)
                    .map((quote) => quote._id)
                    .join(', ')}.\n` +
                'Run `yarn assign:quote-taxonomy --apply` first.'
        );
    }
    if (!APPLY) return;

    for (let i = 0; i < targets.length; i += BATCH_SIZE) {
        const transaction = client.transaction();
        for (const quote of targets.slice(i, i + BATCH_SIZE)) {
            transaction.patch(quote._id, (patch) => patch.unset(LEGACY_FIELDS));
        }
        await transaction.commit();
        console.log(`  cleaned ${Math.min(i + BATCH_SIZE, targets.length)} / ${targets.length}`);
    }
    console.log(`\n✓ Removed the old fields from ${targets.length} quotes.`);
}

async function removeOldLists(client: SanityClient) {
    const labels = await client.fetch<Array<{ _id: string; _type: string; title: string; users: number }>>(
        `*[_type in ["patristicTopic", "patristicSubtopic"]] | order(_type desc, title asc) {
            _id, _type, title, "users": count(*[references(^._id)])
        }`
    );
    const inUse = labels.filter((label) => label.users > 0);

    console.log(`Old label documents: ${labels.length}`);
    for (const type of ['patristicTopic', 'patristicSubtopic']) {
        const titles = labels.filter((label) => label._type === type).map((label) => label.title);
        console.log(`  ${type} (${titles.length}): ${titles.join('; ')}`);
    }

    if (inUse.length > 0) {
        throw new Error(
            `\nStopped: ${inUse.length} of them are still in use. ` + 'Remove the old fields from the quotes first.'
        );
    }
    if (!APPLY || labels.length === 0) return;

    const transaction = client.transaction();
    labels.forEach((label) => transaction.delete(label._id));
    await transaction.commit();
    console.log(`\n✓ Deleted ${labels.length} old label documents.`);
}

async function main() {
    const { client: reader, seesDrafts } = createSanityReadClient();
    const client = APPLY ? await createSanityMigrationClient() : reader;
    if (!seesDrafts) console.log('No token found, so unpublished drafts are not counted.\n');

    await (OLD_LISTS ? removeOldLists(client) : removeFields(client));

    if (!APPLY) console.log('\nDry run: nothing was written. Add --apply to write.');
}

main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
