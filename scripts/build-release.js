import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');
const keyPath = path.join(rootDir, '.updater.key');

if (!fs.existsSync(keyPath)) {
  console.error("❌ ERROR: Missing .updater.key file.");
  console.error("You cannot run the 'build:release' script without the private updater key.");
  console.error("If you are just contributing, please run 'bun run build' or 'bun tauri build' instead.");
  process.exit(1);
}

console.log("🔑 Loaded updater private key...");
const privateKey = fs.readFileSync(keyPath, 'utf8').trim();

// Setup environment variables for Tauri build
const env = { 
  ...process.env, 
  TAURI_SIGNING_PRIVATE_KEY: privateKey,
  TAURI_SIGNING_PRIVATE_KEY_PASSWORD: '' 
};

try {
  console.log("🚀 Starting Tauri release build with updater artifacts...");
  // Use --config to merge tauri.release.conf.json which enables createUpdaterArtifacts
  execSync('bun tauri build --config src-tauri/tauri.release.conf.json', { 
    stdio: 'inherit', 
    env,
    cwd: rootDir
  });

  console.log("📦 Preparing release files...");
  execSync('node scripts/prepare-release.js', { 
    stdio: 'inherit',
    cwd: rootDir
  });

} catch (error) {
  console.error("❌ Build failed!");
  process.exit(1);
}
