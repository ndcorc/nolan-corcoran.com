/**
 * Copies each patristic quote's single `position` in Sanity into the new
 * `positions` list, and adds the "Eastern Orthodox" position.
 *
 *   yarn migrate:quote-positions           # dry run: counts and sample, writes nothing
 *   yarn migrate:quote-positions --apply   # write to Sanity
 *
 * Every quote keeps the label it has, except where the Approved column of
 * data/patristic_quotes_positions.csv says otherwise.
 *
 * The old field is left alone, so the site keeps working before and after the
 * new code is live. Safe to re-run: a quote that already has `positions` is only
 * changed when an approved row differs from it.
 */
import { createSanityMigrationClient, createSanityReadClient } from './lib/sanityMigrationClient';
import { readPatristicQuotesCsv } from './lib/patristicQuotesCsv';
import { patristicVocabularyDocument } from './lib/patristicVocabulary';
import { loadQuotePositionReviews, positionReferences, quotePositionId } from './lib/patristicQuotePositionsCsv';

const APPLY = process.argv.includes('--apply');
const BATCH_SIZE = 100;
const SAMPLE_SIZE = 8;
const NEW_POSITION = 'Eastern Orthodox';

interface QuoteDoc {
    _id: string;
    legacyId: string;
    father: string | null;
    old: string | null;
    current: string[] | null;
}

function countBy(labels: string[]): string {
    const counts = new Map<string, number>();
    labels.forEach((label) => counts.set(label, (counts.get(label) ?? 0) + 1));
    return [...counts]
        .sort((a, b) => b[1] - a[1])
        .map(([label, count]) => `  ${String(count).padStart(5)}  ${label}`)
        .join('\n');
}

async function main() {
    const reviews = loadQuotePositionReviews(readPatristicQuotesCsv());
    const approved = [...reviews.values()].filter((review) => review.approved);

    const { client: reader, seesDrafts } = createSanityReadClient();
    const client = APPLY ? await createSanityMigrationClient() : reader;

    const positions = await client.fetch<Array<{ _id: string; title: string }>>(
        '*[_type == "patristicPosition"]{ _id, title }'
    );
    const titleById = new Map(positions.map(({ _id, title }) => [_id, title]));
    const createsPosition = !titleById.has(quotePositionId(NEW_POSITION));
    if (createsPosition) titleById.set(quotePositionId(NEW_POSITION), NEW_POSITION);
    const label = (ids: string[]) => ids.map((id) => titleById.get(id) ?? `? ${id}`).join(' + ') || '(none)';

    const quotes = await client.fetch<QuoteDoc[]>(
        `*[_type == "patristicQuote"] | order(legacyId asc) {
            _id, legacyId, "father": father->title, "old": position._ref, "current": positions[]._ref
        }`
    );
    if (quotes.length === 0) throw new Error('No quotes found, so nothing was changed.');

    const errors: string[] = [];
    const planned = quotes.map((quote) => {
        const review = reviews.get(quote.legacyId);
        const kept = quote.current ?? (quote.old ? [quote.old] : []);
        const next = review?.approved ? review.approved.map(quotePositionId) : kept;

        // The proposal was made against another label, so it needs a second look.
        if (review?.approved && !quote.current && label(kept) !== (review.current.join(' + ') || '(none)')) {
            errors.push(`${quote._id}: is ${label(kept)} in Sanity, but was reviewed as ${review.current.join(' + ')}`);
        }
        next.filter((id) => !titleById.has(id)).forEach((id) => errors.push(`${quote._id}: ${id} is not in Sanity`));

        return { quote, kept, next, isApproved: Boolean(review?.approved) };
    });
    if (errors.length > 0) {
        throw new Error(`Stopped, nothing was written:\n${errors.map((error) => `  ✗ ${error}`).join('\n')}`);
    }

    const changes = planned.filter(
        ({ quote, next }) => next.length > 0 && next.join() !== (quote.current ?? []).join()
    );
    const relabelled = changes.filter(({ kept, next }) => next.join() !== kept.join());
    const carried = changes.filter((change) => !relabelled.includes(change));
    const empty = planned.filter(({ next }) => next.length === 0);
    const inSanity = new Set(quotes.map((quote) => quote.legacyId));
    const missing = approved.filter(({ id }) => !inSanity.has(id));

    console.log(`Quotes in Sanity:              ${quotes.length}${seesDrafts ? ' (with drafts)' : ''}`);
    console.log(`Already right:                 ${quotes.length - changes.length - empty.length}`);
    console.log(`To write, same label:          ${carried.length}`);
    console.log(`To write, approved new labels: ${relabelled.length}`);
    console.log(`Proposed but not approved:     ${reviews.size - approved.length}`);
    console.log(`"${NEW_POSITION}" position:   ${createsPosition ? 'to be added' : 'already there'}`);
    if (!seesDrafts) console.log('No token found, so unpublished drafts are not counted.');
    if (empty.length) console.warn(`No position at all: ${empty.map(({ quote }) => quote._id).join(', ')}`);
    if (missing.length) console.warn(`Approved but not in Sanity: ${missing.map(({ id }) => id).join(', ')}`);

    console.log(`\nLabels now:\n${countBy(planned.map(({ kept }) => label(kept)))}`);
    console.log(`\nLabels after:\n${countBy(planned.map(({ next }) => label(next)))}`);

    if (relabelled.length > 0) {
        console.log('\nApproved new labels:');
        relabelled.forEach(({ quote, kept, next }) =>
            console.log(`  ${quote.legacyId}  ${quote.father}: ${label(kept)} → ${label(next)}`)
        );
    }
    if (carried.length > 0) {
        console.log('\nSample of the rest:');
        const step = Math.max(1, Math.floor(carried.length / SAMPLE_SIZE));
        carried
            .filter((_, index) => index % step === 0)
            .slice(0, SAMPLE_SIZE)
            .forEach(({ quote, next }) => console.log(`  ${quote.legacyId}  ${quote.father}: ${label(next)}`));
    }

    if (!APPLY) {
        console.log('\nDry run: nothing was written. Add --apply to write.');
        return;
    }

    if (createsPosition) {
        await client.createIfNotExists(patristicVocabularyDocument('patristicPosition', NEW_POSITION));
        console.log(`\n  added the "${NEW_POSITION}" position`);
    }
    for (let i = 0; i < changes.length; i += BATCH_SIZE) {
        const transaction = client.transaction();
        for (const { quote, next } of changes.slice(i, i + BATCH_SIZE)) {
            transaction.patch(quote._id, (patch) => patch.set({ positions: positionReferences(next) }));
        }
        await transaction.commit();
        console.log(`  wrote ${Math.min(i + BATCH_SIZE, changes.length)} / ${changes.length}`);
    }

    console.log(`\n✓ Set positions on ${changes.length} quotes. The old field is still there.`);
}

main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
