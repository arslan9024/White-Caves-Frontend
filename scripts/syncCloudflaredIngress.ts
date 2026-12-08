import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

interface PortsManifest {
  ports?: {
    server?: number;
  };
}

interface SyncResult {
  configFound: boolean;
  configPath: string;
  updatedCount: number;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Reads the canonical server port from `ports.manifest.json`.
 */
function readCanonicalServerPort(): number {
  const candidates = [
    path.resolve(process.cwd(), 'ports.manifest.json'),
    path.resolve(__dirname, '..', 'ports.manifest.json'),
  ];

  for (const manifestPath of candidates) {
    if (!fs.existsSync(manifestPath)) continue;
    const raw = fs.readFileSync(manifestPath, 'utf8');
    const parsed = JSON.parse(raw) as PortsManifest;
    const port = parsed.ports?.server;
    if (typeof port === 'number' && Number.isInteger(port) && port > 0 && port <= 65535) {
      return port;
    }
  }

  throw new Error('Unable to resolve valid ports.server from ports.manifest.json');
}

/**
 * Resolves the local Cloudflare tunnel config path (`~/.cloudflared/config.yml`).
 */
function getCloudflaredConfigPath(): string {
  const home = process.env.USERPROFILE || os.homedir();
  return path.join(home, '.cloudflared', 'config.yml');
}

/**
 * Rewrites non-canonical localhost/127.0.0.1 ingress service ports in `config.yml`
 * while preserving YAML structure, comments, and `http_status:404` catch-all rules.
 */
function syncIngressConfig(canonicalPort: number): SyncResult {
  const configPath = getCloudflaredConfigPath();
  if (!fs.existsSync(configPath)) {
    return { configFound: false, configPath, updatedCount: 0 };
  }

  const original = fs.readFileSync(configPath, 'utf8');
  const lines = original.split(/\r?\n/);
  const servicePattern =
    /^(\s*(?:-\s*)?service:\s*)(https?:\/\/(?:127\.0\.0\.1|localhost):(\d+))(.*)$/i;

  let updatedCount = 0;
  const updatedLines = lines.map(line => {
    const match = line.match(servicePattern);
    if (!match) return line;

    const [, prefix, , currentPortStr, suffix] = match;
    const currentPort = Number(currentPortStr);
    if (currentPort === canonicalPort) return line;

    updatedCount += 1;
    return `${prefix}http://127.0.0.1:${canonicalPort}${suffix}`;
  });

  if (updatedCount > 0) {
    const eol = original.includes('\r\n') ? '\r\n' : '\n';
    fs.writeFileSync(configPath, updatedLines.join(eol), 'utf8');
  }

  return { configFound: true, configPath, updatedCount };
}

/**
 * Probes `http://127.0.0.1:<port>/api/aegis/health` to verify White-Caves-Server is listening.
 */
async function probeServerHealth(canonicalPort: number): Promise<boolean> {
  const healthUrl = `http://127.0.0.1:${canonicalPort}/api/aegis/health`;
  try {
    const response = await fetch(healthUrl, {
      method: 'GET',
      signal: AbortSignal.timeout(2500),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function main(): Promise<void> {
  const canonicalPort = readCanonicalServerPort();
  console.log(
    `[tunnel:sync-port] Canonical server port from ports.manifest.json: ${canonicalPort}`
  );

  const { configFound, configPath, updatedCount } = syncIngressConfig(canonicalPort);
  if (!configFound) {
    console.warn(
      `[tunnel:sync-port] WARNING: No local config found at ${configPath}. ` +
        `If tunnel white-caves-server is remotely managed via Cloudflare Zero Trust dashboard, ` +
        `ensure its Public Hostname service points to http://127.0.0.1:${canonicalPort}.`
    );
  } else if (updatedCount > 0) {
    console.log(
      `[tunnel:sync-port] Updated ${updatedCount} ingress rule(s) in ${configPath} -> http://127.0.0.1:${canonicalPort}`
    );
  } else {
    console.log(
      `[tunnel:sync-port] All local ingress rules in ${configPath} already target :${canonicalPort}.`
    );
  }

  const healthy = await probeServerHealth(canonicalPort);
  if (healthy) {
    console.log(
      `[tunnel:sync-port] Health probe OK: http://127.0.0.1:${canonicalPort}/api/aegis/health`
    );
  } else {
    console.warn(
      `[tunnel:sync-port] WARNING: White-Caves-Server is not responding at ` +
        `http://127.0.0.1:${canonicalPort}/api/aegis/health. Start the backend before restarting cloudflared.`
    );
  }
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[tunnel:sync-port] Fatal error: ${message}`);
  process.exitCode = 1;
});
