/**
 * Assign every patristic quote to the new theological taxonomy.
 *
 * Reads data/patristic_quotes_complete.csv (source of truth for each quote's
 * legacy Topic/Subtopics), maps labels through legacyQuoteTaxonomyMapping,
 * and patches `taxonomySubtopics` on the matching patristicQuote documents
 * (matched by legacyId). Idempotent; safe to re-run.
 *
 *   yarn assign:quote-taxonomy            # validate + write
 *   yarn assign:quote-taxonomy --dry-run  # validate + report, no Sanity access
 *
 * Requires the taxonomy to be seeded first: yarn seed:theological-taxonomy
 */
import { createSanityMigrationClient } from './lib/sanityMigrationClient';
import { parseSubtopics, readPatristicQuotesCsv } from './lib/patristicQuotesCsv';
import { slugify, TOPICS, type SubtopicNode } from './data/theologicalTaxonomy';
import {
    LEGACY_SUBTOPIC_TO_SUBTOPIC,
    LEGACY_TOPIC_TO_SUBTOPIC
} from './data/legacyQuoteTaxonomyMapping';

const DRY_RUN = process.argv.includes('--dry-run');
const BATCH_SIZE = 100;

const SOLA_FIDE_LEGACY_TOPIC = 'Justification by Faith Alone';
const SOLA_FIDE_SLUG = 'sola-fide';
const JUSTIFICATION_SLUG = 'justification';

function isLegacySolaFideQuote(topic: string, subtopicLabels: string[]): boolean {
    if (topic === SOLA_FIDE_LEGACY_TOPIC) return true;
    return subtopicLabels.some(
        (label) => label === 'Sola Fide' || label === 'Justification by Faith Alone'
    );
}

/** Prefer the Sola Fide child over the parent Justification slug for legacy sola-fide quotes. */
function normalizeJustificationSlugs(
    slugs: string[],
    topic: string,
    subtopicLabels: string[]
): string[] {
    if (!isLegacySolaFideQuote(topic, subtopicLabels)) return slugs;

    const normalized = slugs.filter((slug) => slug !== JUSTIFICATION_SLUG);
    if (!normalized.includes(SOLA_FIDE_SLUG)) normalized.unshift(SOLA_FIDE_SLUG);
    return normalized;
}

function collectSubtopicSlugs(): Set<string> {
    const slugs = new Set<string>();
    const walk = (nodes: SubtopicNode[]) => {
        for (const node of nodes) {
            slugs.add(node.slug ?? slugify(node.title));
            if (node.children?.length) walk(node.children);
        }
    };
    for (const topic of TOPICS) walk(topic.subtopics);
    return slugs;
}

interface QuoteAssignment {
    legacyId: string;
    slugs: string[];
}

function buildAssignments(): { assignments: QuoteAssignment[]; errors: string[] } {
    const rows = readPatristicQuotesCsv();
    const knownSlugs = collectSubtopicSlugs();
    const errors: string[] = [];
    const assignments: QuoteAssignment[] = [];

    const unknownTopics = new Set<string>();
    const unknownSubtopics = new Set<string>();
    const unknownSlugs = new Set<string>();

    for (const row of rows) {
        const slugs: string[] = [];
        const push = (slug: string | undefined, label: string, kind: 'Topic' | 'Subtopic') => {
            if (!slug) {
                (kind === 'Topic' ? unknownTopics : unknownSubtopics).add(label);
                return;
            }
            if (!knownSlugs.has(slug)) {
                unknownSlugs.add(slug);
                return;
            }
            if (!slugs.includes(slug)) slugs.push(slug);
        };

        const topicLabel = row.Topic.trim();
        if (topicLabel) push(LEGACY_TOPIC_TO_SUBTOPIC[topicLabel], topicLabel, 'Topic');

        for (const label of parseSubtopics(row.Subtopics)) {
            push(LEGACY_SUBTOPIC_TO_SUBTOPIC[label], label, 'Subtopic');
        }

        const subtopicLabels = parseSubtopics(row.Subtopics);
        const normalizedSlugs = normalizeJustificationSlugs(slugs, topicLabel, subtopicLabels);

        if (normalizedSlugs.length === 0) {
            errors.push(`${row.ID}: no taxonomy assignment (Topic="${row.Topic}", Subtopics="${row.Subtopics}")`);
            continue;
        }
        assignments.push({ legacyId: row.ID, slugs: normalizedSlugs });
    }

    for (const t of unknownTopics) errors.push(`Unmapped legacy Topic: "${t}"`);
    for (const s of unknownSubtopics) errors.push(`Unmapped legacy Subtopic: "${s}"`);
    for (const s of unknownSlugs) errors.push(`Mapping points at unknown taxonomy slug: "${s}"`);

    return { assignments, errors };
}

async function main() {
    const { assignments, errors } = buildAssignments();

    if (errors.length) {
        console.error(`Assignment validation failed (${errors.length} error(s)):\n`);
        for (const error of errors) console.error(`  ✗ ${error}`);
        process.exit(1);
    }

    const slugCounts = new Map<string, number>();
    for (const a of assignments) {
        for (const slug of a.slugs) slugCounts.set(slug, (slugCounts.get(slug) ?? 0) + 1);
    }

    console.log(`Assignments built for ${assignments.length} quotes.`);
    console.log(`Distinct taxonomy subtopics used: ${slugCounts.size}\n`);
    const sorted = [...slugCounts.entries()].sort((a, b) => b[1] - a[1]);
    for (const [slug, count] of sorted) {
        console.log(`  ${String(count).padStart(4)}  ${slug}`);
    }

    if (DRY_RUN) {
        console.log('\nDry run: no documents patched.');
        return;
    }

    const client = await createSanityMigrationClient();

    const existingSubtopicIds = new Set(
        await client.fetch<string[]>('*[_type == "subtopic"]._id')
    );
    if (existingSubtopicIds.size === 0) {
        console.error('\n✗ No subtopic documents found. Run `yarn seed:theological-taxonomy` first.');
        process.exit(1);
    }

    const requiredSlugs = new Set(assignments.flatMap((assignment) => assignment.slugs));
    const missingSubtopics = [...requiredSlugs]
        .filter((slug) => !existingSubtopicIds.has(`subtopic-${slug}`))
        .sort();
    if (missingSubtopics.length) {
        console.error(
            `\n✗ ${missingSubtopics.length} referenced subtopic document(s) missing in Sanity.`
        );
        console.error('  Run `yarn seed:theological-taxonomy` first, then re-run this script.\n');
        for (const slug of missingSubtopics) {
            console.error(`  ✗ subtopic-${slug}`);
        }
        process.exit(1);
    }

    const quotes = await client.fetch<Array<{ _id: string; legacyId: string }>>(
        '*[_type == "patristicQuote" && !(_id in path("drafts.**"))]{ _id, legacyId }'
    );
    const quoteIdByLegacyId = new Map(quotes.map((q) => [q.legacyId, q._id]));

    const missingInSanity = assignments.filter((a) => !quoteIdByLegacyId.has(a.legacyId));
    if (missingInSanity.length) {
        console.warn(
            `\nWarning: ${missingInSanity.length} CSV quote(s) not found in Sanity (skipped): ` +
                missingInSanity.map((a) => a.legacyId).join(', ')
        );
    }

    const patchable = assignments.filter((a) => quoteIdByLegacyId.has(a.legacyId));
    let patched = 0;

    for (let i = 0; i < patchable.length; i += BATCH_SIZE) {
        const batch = patchable.slice(i, i + BATCH_SIZE);
        const transaction = client.transaction();
        for (const assignment of batch) {
            const refs = assignment.slugs.map((slug) => ({
                _type: 'reference' as const,
                _ref: `subtopic-${slug}`,
                _key: `subtopic-${slug}`
            }));
            transaction.patch(quoteIdByLegacyId.get(assignment.legacyId)!, (p) =>
                p.set({ taxonomySubtopics: refs })
            );
        }
        await transaction.commit();
        patched += batch.length;
        console.log(`  patched ${patched}/${patchable.length}`);
    }

    console.log(`\n✓ Assigned ${patched} quotes to the new taxonomy.`);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
