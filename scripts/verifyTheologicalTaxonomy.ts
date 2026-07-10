/**
 * Verify that the theological taxonomy in Sanity matches the canonical
 * definition in scripts/data/theologicalTaxonomy.ts, field by field
 * (titles, slugs, aliases, kinds, topic/parent refs, additionalParents,
 * related, concerns, tags, order).
 *
 *   yarn verify:theological-taxonomy          # full diff + design checks
 *   yarn verify:theological-taxonomy --tree   # also print the full tree
 */
import { createSanityMigrationClient } from './lib/sanityMigrationClient';
import { buildTaxonomyDocs, type TaxonomyDoc } from './lib/theologicalTaxonomyDocs';

const PRINT_TREE = process.argv.includes('--tree');
const COMPARED_FIELDS = [
    'title',
    'slug',
    'aliases',
    'kind',
    'topic',
    'parent',
    'additionalParents',
    'related',
    'concerns',
    'tags',
    'description',
    'order'
] as const;

function normalize(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(normalize);
    if (value && typeof value === 'object') {
        const obj = value as Record<string, unknown>;
        if (obj._type === 'reference') return { _ref: obj._ref };
        if (obj._type === 'slug') return { current: obj.current };
        return Object.fromEntries(
            Object.entries(obj)
                .filter(([k]) => !k.startsWith('_'))
                .map(([k, v]) => [k, normalize(v)])
        );
    }
    return value;
}

function diffDoc(expected: TaxonomyDoc, actual: Record<string, unknown>): string[] {
    const diffs: string[] = [];
    for (const field of COMPARED_FIELDS) {
        const e = normalize(expected[field]);
        const a = normalize(actual[field]);
        if (JSON.stringify(e ?? null) !== JSON.stringify(a ?? null)) {
            diffs.push(
                `${field}: expected ${JSON.stringify(e ?? null)}, got ${JSON.stringify(a ?? null)}`
            );
        }
    }
    return diffs;
}

async function main() {
    const { docs: expectedDocs, errors, subtopics, stats } = buildTaxonomyDocs();
    if (errors.length) {
        console.error('Local taxonomy definition is invalid; fix before verifying:');
        for (const error of errors) console.error(`  ✗ ${error}`);
        process.exit(1);
    }

    const client = await createSanityMigrationClient();
    const actualDocs = await client.fetch<Array<Record<string, unknown> & { _id: string }>>(
        '*[_type in ["topic", "subtopic", "tag"] && !(_id in path("drafts.**"))]'
    );
    const actualById = new Map(actualDocs.map((d) => [d._id, d]));
    const expectedIds = new Set(expectedDocs.map((d) => d._id));

    const problems: string[] = [];

    for (const expected of expectedDocs) {
        const actual = actualById.get(expected._id);
        if (!actual) {
            problems.push(`MISSING in Sanity: ${expected._id}`);
            continue;
        }
        for (const diff of diffDoc(expected, actual)) {
            problems.push(`MISMATCH ${expected._id} — ${diff}`);
        }
    }
    for (const actual of actualDocs) {
        if (!expectedIds.has(actual._id)) {
            problems.push(`EXTRA in Sanity (not in repo definition): ${actual._id}`);
        }
    }

    console.log('Document diff (repo definition ↔ Sanity):');
    console.log(`  expected: ${expectedDocs.length} docs`);
    console.log(`  found:    ${actualDocs.length} docs`);
    if (problems.length === 0) {
        console.log('  ✓ All documents match field-by-field.\n');
    } else {
        console.log(`  ✗ ${problems.length} problem(s):`);
        for (const p of problems) console.log(`    ${p}`);
        console.log('');
    }

    // Design-level checks against the agreed reorganized taxonomy.
    const checks: Array<[string, boolean]> = [];
    const bySlug = new Map(subtopics.map((s) => [s.slug, s]));

    checks.push(['11 topics', stats.topics === 11]);
    checks.push([`${stats.heresies} heresies, all with concerns links`, stats.heresies === 19]);
    checks.push([
        'All heresies live under Heresies & Schisms',
        subtopics
            .filter((s) => (s.node.kind ?? 'doctrine') === 'heresy')
            .every((s) => s.topicSlug === 'heresies-and-schisms')
    ]);
    checks.push([
        'Session of Christ: primary parent Exaltation, additional parent Eschatology',
        bySlug.get('the-session-of-christ')?.parentSlug === 'the-exaltation-of-christ' &&
            (bySlug.get('the-session-of-christ')?.node.additionalParents ?? []).includes(
                'eschatology'
            )
    ]);
    checks.push([
        'Second Coming & Final Judgment: primary home Eschatology, additional parent Exaltation',
        (['the-second-coming-of-christ', 'the-final-judgment'] as const).every(
            (slug) =>
                bySlug.get(slug)?.topicSlug === 'eschatology' &&
                bySlug.get(slug)?.parentSlug === null &&
                (bySlug.get(slug)?.node.additionalParents ?? []).includes(
                    'the-exaltation-of-christ'
                )
        )
    ]);
    checks.push([
        'Trinity absorbs Persons of God and parents Holy Spirit / Eternal Generation / Filioque / Nicene Creed',
        (bySlug.get('the-trinity')?.node.aliases ?? []).includes('The Persons of God') &&
            (['the-holy-spirit', 'eternal-generation', 'the-filioque', 'the-nicene-creed'] as const).every(
                (slug) => bySlug.get(slug)?.parentSlug === 'the-trinity'
            )
    ]);
    checks.push([
        'Nicene Creed kind=creed, Woman Caught in Adultery kind=passage, Infant Salvation kind=question',
        bySlug.get('the-nicene-creed')?.node.kind === 'creed' &&
            bySlug.get('the-woman-caught-in-adultery')?.node.kind === 'passage' &&
            bySlug.get('infant-salvation')?.node.kind === 'question'
    ]);
    checks.push([
        'Covenant of Redemption → Christ, Covenant of Grace → Salvation (related links)',
        (bySlug.get('the-covenant-of-redemption')?.node.related ?? []).includes('christ') &&
            (bySlug.get('the-covenant-of-grace')?.node.related ?? []).includes('salvation')
    ]);
    checks.push([
        'Baptismal Regeneration → Regeneration + Ordo Salutis (related links)',
        ['regeneration', 'the-ordo-salutis'].every((slug) =>
            (bySlug.get('baptismal-regeneration')?.node.related ?? []).includes(slug)
        )
    ]);
    checks.push([
        'Ordo Salutis chain intact (15 children)',
        subtopics.filter((s) => s.parentSlug === 'the-ordo-salutis').length === 15
    ]);
    checks.push([
        'Humiliation of Christ chain intact (9 children incl. Atonement)',
        subtopics.filter((s) => s.parentSlug === 'the-humiliation-of-christ').length === 9 &&
            bySlug.get('the-atonement-of-christ')?.parentSlug === 'the-humiliation-of-christ'
    ]);
    checks.push(['Tags: 3 editorial tags', stats.tags === 3]);

    console.log('Design checks (agreed reorganized taxonomy):');
    let failed = 0;
    for (const [label, ok] of checks) {
        console.log(`  ${ok ? '✓' : '✗'} ${label}`);
        if (!ok) failed++;
    }

    if (PRINT_TREE) {
        console.log('\nFull tree (as stored in Sanity-matching repo definition):');
        const byParent = new Map<string, typeof subtopics>();
        for (const s of subtopics) {
            const key = s.parentSlug ?? `topic:${s.topicSlug}`;
            if (!byParent.has(key)) byParent.set(key, []);
            byParent.get(key)!.push(s);
        }
        const { TOPICS } = await import('./data/theologicalTaxonomy');
        const { slugify } = await import('./data/theologicalTaxonomy');
        const printChildren = (key: string, indent: string) => {
            for (const s of byParent.get(key) ?? []) {
                const kind = (s.node.kind ?? 'doctrine') !== 'doctrine' ? ` [${s.node.kind}]` : '';
                const aliases = s.node.aliases?.length ? ` (= ${s.node.aliases.join(', ')})` : '';
                console.log(`${indent}• ${s.node.title}${aliases}${kind}`);
                printChildren(s.slug, indent + '    ');
            }
        };
        for (const topic of TOPICS) {
            const slug = topic.slug ?? slugify(topic.title);
            const aliases = topic.aliases?.length ? ` (= ${topic.aliases.join(', ')})` : '';
            console.log(`\n${topic.title.toUpperCase()}${aliases}`);
            printChildren(`topic:${slug}`, '  ');
        }
    }

    if (problems.length || failed) {
        process.exit(1);
    }
    console.log('\n✓ Sanity dataset matches the reorganized taxonomy.');
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
