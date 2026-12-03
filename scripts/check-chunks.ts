import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const MAX_BYTES = 350 * 1024; // 350 KB

interface ChunkInfo {
  file: string;
  bytes: number;
  kb: number;
}

function walkJsFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkJsFiles(full, out);
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      out.push(full);
    }
  }
  return out;
}

const files = walkJsFiles(DIST_DIR);
if (files.length === 0) {
  console.error('❌ No .js chunks found in dist/. Run `npm run build` first.');
  process.exit(1);
}

const chunks: ChunkInfo[] = files
  .map(full => {
    const bytes = fs.statSync(full).size;
    return {
      file: path.relative(DIST_DIR, full).replace(/\\/g, '/'),
      bytes,
      kb: Number((bytes / 1024).toFixed(2)),
    };
  })
  .sort((a, b) => b.bytes - a.bytes);

const oversized = chunks.filter(c => c.bytes >= MAX_BYTES);

console.log(`📦 Checked ${chunks.length} JS chunks in dist/ (limit: 350.00 KB)`);
console.log('Top 10 largest JS chunks:');
for (const c of chunks.slice(0, 10)) {
  const flag = c.bytes >= MAX_BYTES ? '❌' : '✅';
  console.log(`  ${flag} ${c.kb.toFixed(2).padStart(8)} KB  ${c.file}`);
}

if (oversized.length > 0) {
  console.error(`\n❌ ${oversized.length} chunk(s) >= 350 KB!`);
  process.exit(1);
}

console.log('\n✅ All emitted JS chunks are under 350 KB.');
