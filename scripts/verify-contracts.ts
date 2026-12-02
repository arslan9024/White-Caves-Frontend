/**
 * verify-contracts.ts
 * Verifies shared/contracts/openapi.json and ports.manifest.json match White-Caves-Server.
 */
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();
const serverRoot = path.resolve(repoRoot, '../White-Caves-Server');

if (!fs.existsSync(serverRoot)) {
  console.log(
    '⚠️  Sibling White-Caves-Server not found (standalone CI mode) — skipping cross-repo diff.'
  );
  process.exit(0);
}

const filesToCheck = ['shared/contracts/openapi.json', 'ports.manifest.json'];
let driftCount = 0;

for (const relPath of filesToCheck) {
  const localPath = path.join(repoRoot, relPath);
  const serverPath = path.join(serverRoot, relPath);

  if (!fs.existsSync(localPath)) {
    console.error(`❌ Missing local contract file: ${relPath}`);
    driftCount++;
    continue;
  }
  if (!fs.existsSync(serverPath)) {
    console.error(`❌ Missing server contract file: ${relPath}`);
    driftCount++;
    continue;
  }

  const localContent = fs.readFileSync(localPath, 'utf8').replace(/\r\n/g, '\n').trim();
  const serverContent = fs.readFileSync(serverPath, 'utf8').replace(/\r\n/g, '\n').trim();

  if (localContent !== serverContent) {
    console.error(`❌ Contract drift detected in ${relPath} vs White-Caves-Server`);
    driftCount++;
  } else {
    console.log(`✅ ${relPath} matches White-Caves-Server`);
  }
}

if (driftCount > 0) {
  process.exit(1);
}
