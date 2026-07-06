import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');
const keyPath = path.join(rootDir, '.updater.key');

if (!fs.existsSync(keyPath)) {
	process.exit(1);
}
const privateKey = fs.readFileSync(keyPath, 'utf8').trim();

// Setup environment variables for Tauri build
const env = {
	...process.env,
	TAURI_SIGNING_PRIVATE_KEY: privateKey,
	TAURI_SIGNING_PRIVATE_KEY_PASSWORD: '',
};

try {
	// Use --config to merge tauri.release.conf.json which enables createUpdaterArtifacts
	execSync('bun tauri build --config src-tauri/tauri.release.conf.json', {
		stdio: 'inherit',
		env,
		cwd: rootDir,
	});
	execSync('node scripts/prepare-release.js', {
		stdio: 'inherit',
		cwd: rootDir,
	});
} catch (_error) {
	process.exit(1);
}
