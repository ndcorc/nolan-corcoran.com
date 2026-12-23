/**
 * Brings the quotes in Sanity up to date with the CSV files, in one go:
 *
 *   yarn update:quotes
 *
 *   1. saves a backup of the whole dataset (yarn backup:sanity)
 *   2. previews the new quotes, the corrections and the subtopics
 *   3. asks you to type "yes", and writes nothing without it
 *   4. writes the three, then previews again, which should find nothing left
 *
 * It never deletes anything. If a step fails, the steps after it don't run.
 * Safe to re-run.
 */
import { spawnSync } from 'child_process';
import readline from 'readline';
import { createSanityReadClient } from './lib/sanityMigrationClient';

// New quotes come first, because the subtopics step needs them to be there.
const STEPS = [
    { title: 'New quotes', command: 'add:quotes' },
    { title: 'Corrections', command: 'correct:quotes' },
    { title: 'Subtopics', command: 'assign:quote-taxonomy' }
];

function run(title: string, command: string, args: string[] = []) {
    console.log(`\n── ${title} ${'─'.repeat(Math.max(3, 60 - title.length))}`);
    const { status } = spawnSync('yarn', ['--silent', command, ...args], {
        stdio: 'inherit',
        shell: process.platform === 'win32'
    });
    if (status !== 0) throw new Error(`\n"yarn ${[command, ...args].join(' ')}" failed, so the rest did not run.`);
}

function ask(question: string): Promise<string> {
    const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
    return new Promise((resolve) => {
        prompt.on('close', () => resolve(''));
        prompt.question(question, (answer) => {
            resolve(answer);
            prompt.close();
        });
    });
}

async function main() {
    const { projectId, dataset } = createSanityReadClient().client.config();

    run('Backup', 'backup:sanity');
    for (const { title, command } of STEPS) run(`Preview: ${title}`, command);

    const answer = await ask(`\nWrite all of this to Sanity, dataset "${dataset}" of project ${projectId}? Type yes: `);
    if (answer.trim().toLowerCase() !== 'yes') {
        console.log('Nothing was written.');
        return;
    }

    for (const { title, command } of STEPS) run(`Writing: ${title}`, command, ['--apply']);
    for (const { title, command } of STEPS) run(`Check: ${title}`, command);
    console.log('\n✓ Done. The check above should show nothing left to add, correct or link.');
}

main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
