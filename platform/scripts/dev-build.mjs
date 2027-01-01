// Builds the app for `npm run dev`. The running server, queue worker, and scheduler start from a copy of the last build
// that compiled, so a half-finished change does not take the site down.
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, renameSync } from 'node:fs';

const folder = 'storage/framework/dev';
const run = (command, ...args) => spawnSync(command, args, { stdio: 'inherit' }).status === 0;

if (!run('cargo', 'build', '--quiet')) {
    console.error('The build failed. The last working version keeps running.');
    process.exit(1);
}

const metadata = execFileSync('cargo', ['metadata', '--no-deps', '--format-version=1'], { maxBuffer: 1 << 26 });
const { target_directory, packages } = JSON.parse(metadata);

mkdirSync(folder, { recursive: true });
copyFileSync(`${target_directory}/debug/${packages[0].name}`, `${folder}/next`);

if (!run(`${folder}/next`, 'migrate')) {
    console.error('The migrations failed. The last working version keeps running.');
    process.exit(1);
}

renameSync(`${folder}/next`, `${folder}/app`);
