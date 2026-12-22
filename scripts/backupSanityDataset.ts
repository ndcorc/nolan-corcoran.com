/**
 * Saves every document in the Sanity dataset to a file in your home folder.
 *
 *   yarn backup:sanity
 *
 * Read-only. It uses the token in .env.local, so it also works when the Sanity
 * CLI's own login has no access to the dataset. Image files are not downloaded;
 * they stay in Sanity.
 *
 * To restore: npx sanity dataset import <file> <dataset> --replace
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createSanityReadClient } from './lib/sanityMigrationClient';

async function main() {
    const { client, seesDrafts } = createSanityReadClient();
    const { projectId, dataset, apiVersion, token } = client.config();

    const response = await fetch(
        `https://${projectId}.api.sanity.io/v${apiVersion.replace(/^v/, '')}/data/export/${dataset}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
    );
    if (!response.ok) throw new Error(`Sanity answered ${response.status}: ${await response.text()}`);

    const body = await response.text();
    const counts = new Map<string, number>();
    let drafts = 0;
    for (const line of body.split('\n').filter(Boolean)) {
        // Throws on a line that was cut off or is an error from Sanity.
        const doc = JSON.parse(line) as { _id?: string; _type?: string };
        if (!doc._id || !doc._type) throw new Error(`Unexpected line in the export: ${line.slice(0, 200)}`);
        counts.set(doc._type, (counts.get(doc._type) ?? 0) + 1);
        if (doc._id.startsWith('drafts.')) drafts++;
    }

    const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
    const expected = await client.fetch<number>('count(*[!(_id in path("_.**"))])');
    if (total < expected) {
        throw new Error(`Only ${total} of ${expected} documents came back. Nothing was saved.`);
    }

    const folder = path.join(os.homedir(), 'sanity-backups');
    fs.mkdirSync(folder, { recursive: true });
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    const file = path.join(folder, `${dataset}-${stamp}.ndjson`);
    fs.writeFileSync(file, body, { flag: 'wx' });

    for (const [type, count] of [...counts].sort((a, b) => b[1] - a[1])) {
        console.log(`  ${String(count).padStart(5)}  ${type}`);
    }
    console.log(`\n✓ Saved ${total} documents (${drafts} drafts) to ${file}`);
    if (!seesDrafts) console.warn('No token found, so unpublished drafts are not in this backup.');
}

main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
