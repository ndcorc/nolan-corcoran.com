/**
 * Applies data/patristic_quotes_corrections.csv to Sanity.
 *
 *   yarn correct:quotes                    # preview the corrections, writes nothing
 *   yarn correct:quotes --apply            # write the corrections
 *   yarn correct:quotes --remove           # preview the removals, writes nothing
 *   yarn correct:quotes --remove --apply   # delete the removed quotes
 *
 * Add --all to print every change instead of a sample.
 *
 * Back up the dataset first: yarn backup:sanity. A deleted quote can only come
 * back from the backup.
 *
 * Only the listed fields are changed, never the page address or the position.
 * It stops, and writes nothing, if a live value is neither the expected one nor
 * already the corrected one. Each run is one transaction, so either everything
 * in it is written or nothing is. Safe to re-run.
 */
import type { SanityClient } from '@sanity/client';
import {
    normalizePatristicQuoteText,
    plainTextToPatristicQuoteBlocks,
    type PatristicQuoteTextInput
} from '../src/lib/apologetics/patristicQuoteText';
import {
    loadPatristicQuoteCorrections,
    type CorrectableField,
    type PatristicQuoteCorrection,
    type PatristicQuoteRemoval
} from './lib/patristicQuoteCorrectionsCsv';
import { parseDiedSort, readPatristicQuotesCsv } from './lib/patristicQuotesCsv';
import { patristicVocabularyDocument, type PatristicVocabularyType } from './lib/patristicVocabulary';
import { createSanityMigrationClient, createSanityReadClient } from './lib/sanityMigrationClient';

const APPLY = process.argv.includes('--apply');
const REMOVE = process.argv.includes('--remove');
const SHOW_ALL = process.argv.includes('--all');
const SAMPLE_SIZE = 12;

const VOCABULARY_FIELDS: Partial<Record<CorrectableField, { name: string; type: PatristicVocabularyType }>> = {
    Father: { name: 'father', type: 'patristicFather' },
    Era: { name: 'era', type: 'patristicEra' },
    Source_Work: { name: 'sourceWork', type: 'patristicWork' }
};

interface QuoteDoc {
    _id: string;
    _rev: string;
    legacyId: string;
    slug: string | null;
    father: string | null;
    died: string | null;
    era: string | null;
    sourceWork: string | null;
    sourceRef: string | null;
    quoteText: PatristicQuoteTextInput;
    notes: string | null;
}

/** Text with its bold and italics, so that a lost or added mark counts as a difference. */
function textSignature(value: PatristicQuoteTextInput): string {
    const spans: Array<{ marks: string; text: string }> = [];
    for (const block of normalizePatristicQuoteText(value).blocks) {
        for (const child of block.children as Array<{ text?: string; marks?: string[] }>) {
            const marks = [...(child.marks ?? [])].sort().join('+');
            const last = spans[spans.length - 1];
            if (last && last.marks === marks) last.text += child.text ?? '';
            else spans.push({ marks, text: child.text ?? '' });
        }
        spans.push({ marks: 'end of block', text: '' });
    }
    return JSON.stringify(spans);
}

function plainText(value: PatristicQuoteTextInput): string {
    return normalizePatristicQuoteText(value).plain;
}

function liveValue(quote: QuoteDoc, field: CorrectableField): string {
    switch (field) {
        case 'Father':
            return quote.father ?? '';
        case 'Died_AD':
            return quote.died ?? '';
        case 'Era':
            return quote.era ?? '';
        case 'Source_Work':
            return quote.sourceWork ?? '';
        case 'Source_Ref':
            return quote.sourceRef ?? '';
        case 'Notes':
            return quote.notes ?? '';
        case 'Quote_Text':
            return plainText(quote.quoteText);
    }
}

function matches(quote: QuoteDoc, field: CorrectableField, value: string): boolean {
    return field === 'Quote_Text'
        ? textSignature(quote.quoteText) === textSignature(value)
        : liveValue(quote, field).trim() === value;
}

function shorten(value: string): string {
    const text = value || '(empty)';
    return SHOW_ALL || text.length <= 160 ? text : `${text.slice(0, 100)} … ${text.slice(-50)}`;
}

function sample<T>(items: T[]): T[] {
    if (SHOW_ALL) return items;
    const step = Math.max(1, Math.floor(items.length / SAMPLE_SIZE));
    return items.filter((_, index) => index % step === 0).slice(0, SAMPLE_SIZE);
}

function stop(problems: string[]): never {
    throw new Error(
        `\nStopped, nothing was written. ${problems.length} problem(s):\n` +
            problems.map((problem) => `  ✗ ${problem}`).join('\n')
    );
}

async function fetchQuotes(client: SanityClient, ids: string[]): Promise<Map<string, QuoteDoc[]>> {
    const docs = await client.fetch<QuoteDoc[]>(
        `*[_type == "patristicQuote" && legacyId in $ids] | order(legacyId asc, _id asc) {
            _id, _rev, legacyId,
            "slug": slug.current,
            "father": father->title,
            died,
            "era": era->title,
            "sourceWork": coalesce(sourceWork->title, sourceWork),
            sourceRef, quoteText, notes
        }`,
        { ids }
    );
    const byId = new Map<string, QuoteDoc[]>();
    for (const doc of docs) byId.set(doc.legacyId, [...(byId.get(doc.legacyId) ?? []), doc]);
    return byId;
}

/** Finds the label documents the corrected quotes will point to, and which must be created. */
async function resolveVocabulary(client: SanityClient, corrections: PatristicQuoteCorrection[]) {
    const wanted = new Map<string, ReturnType<typeof patristicVocabularyDocument>>();
    for (const { field, next } of corrections) {
        const vocabulary = VOCABULARY_FIELDS[field];
        if (!vocabulary || !next) continue;
        wanted.set(`${field}|${next}`, patristicVocabularyDocument(vocabulary.type, next));
    }

    const existing = await client.fetch<Array<{ _id: string; _type: string; title: string }>>(
        `*[_type in ["patristicFather", "patristicEra", "patristicWork"] && !(_id in path("drafts.**"))] {
            _id, _type, title
        }`
    );
    const refs = new Map<string, string>();
    const toCreate = new Map<string, ReturnType<typeof patristicVocabularyDocument>>();
    const problems: string[] = [];

    for (const [key, doc] of wanted) {
        const sameTitle = existing.filter((e) => e._type === doc._type && e.title === doc.title);
        const match = sameTitle.find((e) => e._id === doc._id) ?? sameTitle[0];
        const sameId = existing.find((e) => e._id === doc._id);
        if (match) refs.set(key, match._id);
        else if (sameId) problems.push(`${doc._id} exists as "${sameId.title}", not "${doc.title}"`);
        else {
            refs.set(key, doc._id);
            toCreate.set(doc._id, doc);
        }
    }
    return { refs, toCreate: [...toCreate.values()], problems };
}

async function correct(client: SanityClient, corrections: PatristicQuoteCorrection[]) {
    const quotes = await fetchQuotes(client, [...new Set(corrections.map((c) => c.id))]);
    const vocabulary = await resolveVocabulary(client, corrections);
    const problems = [...vocabulary.problems];
    const pending: Array<{ quote: QuoteDoc; correction: PatristicQuoteCorrection }> = [];
    let alreadyRight = 0;

    for (const id of new Set(corrections.map((c) => c.id))) {
        if (!quotes.has(id)) problems.push(`${id}: not in Sanity`);
    }
    for (const correction of corrections) {
        for (const quote of quotes.get(correction.id) ?? []) {
            const { field, expected, next } = correction;
            if (matches(quote, field, next)) alreadyRight++;
            else if (expected.some((value) => matches(quote, field, value))) {
                pending.push({ quote, correction });
            } else {
                problems.push(
                    `${quote._id}: ${field} is "${shorten(liveValue(quote, field))}", ` +
                        `not the expected "${shorten(expected[0])}"`
                );
            }
        }
    }

    const documents = new Set(pending.map(({ quote }) => quote._id));
    console.log(`Quotes to correct:   ${documents.size} (${pending.length} fields)`);
    console.log(`Fields already right: ${alreadyRight}`);
    const creating = pending.length > 0 ? vocabulary.toCreate : [];
    if (creating.length > 0) {
        console.log(`New labels:          ${creating.map((doc) => doc.title).join('; ')}`);
    }
    if (pending.length > 0) console.log(SHOW_ALL ? '\nChanges:' : '\nSample (--all shows every change):');
    for (const { quote, correction } of sample(pending)) {
        console.log(`  ${quote._id}  ${correction.field}`);
        console.log(`    - ${shorten(liveValue(quote, correction.field))}`);
        console.log(
            `    + ${shorten(correction.field === 'Quote_Text' ? plainText(correction.next) : correction.next)}`
        );
    }

    if (problems.length > 0) stop(problems);
    if (!APPLY || pending.length === 0) return;

    const transaction = client.transaction();
    creating.forEach((doc) => transaction.createIfNotExists(doc));
    for (const documentId of documents) {
        const changes = pending.filter(({ quote }) => quote._id === documentId);
        const set: Record<string, unknown> = {};
        for (const { correction } of changes) {
            const { field, next } = correction;
            const label = VOCABULARY_FIELDS[field];
            if (label) set[label.name] = { _type: 'reference', _ref: vocabulary.refs.get(`${field}|${next}`) };
            else if (field === 'Quote_Text') set.quoteText = plainTextToPatristicQuoteBlocks(next);
            else if (field === 'Source_Ref') set.sourceRef = next;
            else if (field === 'Notes') set.notes = next;
            else if (field === 'Died_AD') {
                set.died = next;
                set.diedSort = parseDiedSort(next);
            }
        }
        // The revision check fails the whole transaction if someone edited the quote meanwhile.
        transaction.patch(documentId, (patch) => patch.ifRevisionId(changes[0].quote._rev).set(set));
    }
    await transaction.commit();
    console.log(`\n✓ Corrected ${documents.size} quotes.`);
}

/** Lists everything else in the dataset that points to a quote or names its page. */
async function findUses(client: SanityClient, quotes: QuoteDoc[]): Promise<string[]> {
    const ids = [...new Set(quotes.map((quote) => quote._id.replace(/^drafts\./, '')))];
    const others = await client.fetch<Array<{ _id: string; _type: string }>>(
        `*[!(_type in ["patristicQuote", "patristicFather", "patristicEra", "patristicSource",
            "patristicWork", "patristicPosition"]) && !(_type match "system.*") && !(_id in path("_.**"))]`
    );
    const quotesThatRefer = await client.fetch<Array<{ _id: string; _type: string }>>(
        '*[_type == "patristicQuote" && references($ids) && !(legacyId in $legacyIds)]',
        { ids, legacyIds: quotes.map((quote) => quote.legacyId) }
    );

    return [...others, ...quotesThatRefer].flatMap((doc) => {
        const content = JSON.stringify(doc);
        return quotes
            .filter((quote) => content.includes(`"${quote._id}"`) || (quote.slug && content.includes(quote.slug)))
            .map((quote) => `${quote.legacyId} is used by ${doc._type} ${doc._id}`);
    });
}

async function remove(client: SanityClient, removals: PatristicQuoteRemoval[]) {
    const quotes = await fetchQuotes(
        client,
        removals.map((removal) => removal.id)
    );
    const targets = [...quotes.values()].flat();
    const problems: string[] = [];

    for (const { id, expectedTexts } of removals) {
        for (const quote of quotes.get(id) ?? []) {
            if (!expectedTexts.some((text) => plainText(quote.quoteText).trim() === plainText(text))) {
                problems.push(
                    `${quote._id}: its text is not the expected one: "${shorten(plainText(quote.quoteText))}"`
                );
            }
        }
    }
    if (targets.length > 0) problems.push(...new Set(await findUses(client, targets)));

    console.log(
        `Quotes to delete: ${quotes.size}${targets.length > quotes.size ? ` (${targets.length} documents with drafts)` : ''}`
    );
    console.log(`Already gone:     ${removals.length - quotes.size}`);
    if (targets.length > 0) console.log(SHOW_ALL ? '\nQuotes:' : '\nSample (--all shows every quote):');
    for (const quote of sample(targets)) {
        console.log(`  ${quote._id}  ${quote.father}: ${shorten(plainText(quote.quoteText))}`);
    }

    if (problems.length > 0) stop(problems);
    if (!APPLY || targets.length === 0) return;

    const transaction = client.transaction();
    targets.forEach((quote) => transaction.delete(quote._id));
    await transaction.commit();
    console.log(`\n✓ Deleted ${quotes.size} quotes. Deploy so that their pages redirect.`);
}

async function main() {
    const { corrections, removals } = loadPatristicQuoteCorrections(readPatristicQuotesCsv());

    const { client: reader, seesDrafts } = createSanityReadClient();
    const client = APPLY ? (await createSanityMigrationClient()).withConfig({ perspective: 'raw' }) : reader;
    if (!seesDrafts) console.log('No token found, so unpublished drafts are not counted.\n');

    await (REMOVE ? remove(client, removals) : correct(client, corrections));

    if (!APPLY) console.log('\nDry run: nothing was written. Add --apply to write.');
}

main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
