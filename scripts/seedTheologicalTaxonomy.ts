/**
 * Seed the theological taxonomy (topic / subtopic / tag documents) from
 * scripts/data/theologicalTaxonomy.ts. Idempotent: deterministic IDs derived
 * from slugs, createOrReplace in a single transaction.
 *
 *   yarn seed:theological-taxonomy            # validate + write
 *   yarn seed:theological-taxonomy --dry-run  # validate + print, no writes
 */
import { createSanityMigrationClient } from './lib/sanityMigrationClient';
import { buildTaxonomyDocs } from './lib/theologicalTaxonomyDocs';

const DRY_RUN = process.argv.includes('--dry-run');

async function main() {
    const { docs, errors, stats } = buildTaxonomyDocs();

    if (errors.length) {
        console.error(`Taxonomy validation failed (${errors.length} error(s)):\n`);
        for (const error of errors) console.error(`  ✗ ${error}`);
        process.exit(1);
    }

    console.log('Taxonomy validated:');
    console.log(`  topics:    ${stats.topics}`);
    console.log(`  subtopics: ${stats.subtopics}`);
    console.log(`  tags:      ${stats.tags}`);
    console.log(`  max depth: ${stats.maxDepth}`);
    console.log(`  heresies:  ${stats.heresies}`);

    if (DRY_RUN) {
        console.log(`\nDry run: ${docs.length} documents would be written.`);
        for (const doc of docs) {
            console.log(`  ${doc._type}  ${doc._id}`);
        }
        return;
    }

    const client = await createSanityMigrationClient();
    const transaction = client.transaction();
    for (const doc of docs) {
        transaction.createOrReplace(doc);
    }
    await transaction.commit();

    console.log(`\n✓ Seeded ${docs.length} documents (committed).`);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
