#!/usr/bin/env node
/**
 * Deterministic Developer Guide & Documentation Auto-Sync Engine (aniket-living-cv)
 *
 * Extracts verified, code-derived facts directly from repository source files,
 * configs, Firestore rules, Edge Worker definitions, and GitHub Actions workflows,
 * and updates <!-- AUTO-SYNC:START:<id> --> blocks across DEVELOPER_GUIDE.md and docs/*.md.
 *
 * Security Invariant: NEVER reads `.env`, `.env.local`, `.dev.vars`, or any secret file.
 * Determinism Invariant: Emits zero wall-clock timestamps or HEAD hashes so `--check`
 * is strictly idempotent across local pre-commit hooks and CI.
 *
 * Usage:
 *   node scripts/sync-docs.mjs          # Regenerate auto-synced blocks in place
 *   node scripts/sync-docs.mjs --check  # Exit 1 if any doc block has drifted
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const CHECK_ONLY = process.argv.includes('--check');

function readText(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return '';
  return fs.readFileSync(full, 'utf8');
}

function stripJsonComments(input) {
  let out = '';
  let inString = false;
  let escaped = false;
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    const next = input[i + 1];
    if (inString) {
      out += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      i += 1;
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ch;
      i += 1;
      continue;
    }
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < input.length && input[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < input.length && !(input[i] === '*' && input[i + 1] === '/')) i += 1;
      i += 2;
      continue;
    }
    out += ch;
    i += 1;
  }
  // Remove trailing commas before } or ]
  return out.replace(/,\s*([}\]])/g, '$1');
}

function readJson(relPath) {
  const raw = readText(relPath);
  if (!raw.trim()) return {};
  return JSON.parse(stripJsonComments(raw));
}

function escapeCell(value) {
  return String(value ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
    .trim();
}

function markdownTable(headers, rows) {
  const head = `| ${headers.map(escapeCell).join(' | ')} |`;
  const sep = `| ${headers.map(() => '---').join(' | ')} |`;
  const body = rows.map((row) => `| ${row.map(escapeCell).join(' | ')} |`);
  return [head, sep, ...body].join('\n');
}

function walkFiles(relDir, options = {}) {
  const { extRegex = null, excludeTests = false } = options;
  const start = path.join(ROOT, relDir);
  if (!fs.existsSync(start)) return [];
  const results = [];
  function visit(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (
        entry.name.startsWith('._') ||
        entry.name === '.DS_Store' ||
        entry.name === 'node_modules' ||
        entry.name === 'dist' ||
        entry.name === '.git'
      ) {
        continue;
      }
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        visit(full);
      } else if (entry.isFile()) {
        const rel = path.relative(ROOT, full).split(path.sep).join('/');
        if (extRegex && !extRegex.test(rel)) continue;
        if (excludeTests && /(__tests__|\.test\.|\.spec\.)/.test(rel)) continue;
        results.push(rel);
      }
    }
  }
  visit(start);
  return results;
}

function extractExports(source) {
  const names = new Set();
  const re = /^export\s+(?:default\s+)?(?:async\s+)?(?:function|const|let|var|class|interface|type|enum)\s+([A-Za-z0-9_]+)/gm;
  let m;
  while ((m = re.exec(source)) !== null) {
    names.add(m[1]);
  }
  return Array.from(names);
}

function lineCount(source) {
  if (!source) return 0;
  return source.replace(/\r?\n$/, '').split(/\r?\n/).length;
}

function buildMetaSnapshot() {
  const pkg = readJson('package.json');
  const workerPkg = readJson('workers/aniket-cv-edge/package.json');
  const wrangler = readJson('workers/aniket-cv-edge/wrangler.jsonc');
  const components = walkFiles('src/components', { extRegex: /\.(ts|tsx)$/, excludeTests: true });
  const hooks = walkFiles('src/hooks', { extRegex: /\.(ts|tsx)$/, excludeTests: true });
  const libs = walkFiles('src/lib', { extRegex: /\.(ts|tsx)$/, excludeTests: true });
  const services = walkFiles('src/services', { extRegex: /\.(ts|tsx)$/, excludeTests: true });
  const workerSrc = walkFiles('workers/aniket-cv-edge/src', { extRegex: /\.ts$/, excludeTests: true });
  const workerTests = walkFiles('workers/aniket-cv-edge/src/__tests__', { extRegex: /\.test\.ts$/ });
  const publicAssets = walkFiles('public');
  const workflows = walkFiles('.github/workflows', { extRegex: /\.ya?ml$/ });

  return markdownTable(
    ['Metric', 'Verified Value'],
    [
      ['Package / Version', `\`${pkg.name}\` v\`${pkg.version}\``],
      ['Core Frontend Stack', `React \`${pkg.dependencies?.react}\` · Vite \`${pkg.dependencies?.vite}\` · Tailwind \`${pkg.dependencies?.['@tailwindcss/vite']}\` · Three.js \`${pkg.dependencies?.three}\` · Firebase \`${pkg.dependencies?.firebase}\``],
      ['Edge Worker', `\`${wrangler.name}\` v\`${workerPkg.version}\` (compat \`${wrangler.compatibility_date}\`, Wrangler \`${workerPkg.devDependencies?.wrangler}\`)`],
      ['Frontend Modules (`src/`)', `${components.length} components · ${hooks.length} hooks · ${libs.length} lib helpers · ${services.length} services`],
      ['Worker Source & Tests', `${workerSrc.length} source modules · ${workerTests.length} Vitest test suite(s)`],
      ['Public Assets (`public/`)', `${publicAssets.length} static files`],
      ['CI/CD Workflows (`.github/workflows/`)', `${workflows.length} active workflow files`],
    ]
  );
}

function buildComponentInventory() {
  const groups = [
    ...walkFiles('src/components', { extRegex: /\.(ts|tsx)$/, excludeTests: true }),
    ...walkFiles('src/hooks', { extRegex: /\.(ts|tsx)$/, excludeTests: true }),
    ...walkFiles('src/lib', { extRegex: /\.(ts|tsx)$/, excludeTests: true }),
    ...walkFiles('src/services', { extRegex: /\.(ts|tsx)$/, excludeTests: true }),
  ];

  const rows = groups.map((rel) => {
    const src = readText(rel);
    const exportsList = extractExports(src);
    const formattedExports = exportsList.length
      ? exportsList.slice(0, 5).map((e) => `\`${e}\``).join(', ') + (exportsList.length > 5 ? `, +${exportsList.length - 5} more` : '')
      : '_default / side-effect_';
    return [`\`${rel}\``, String(lineCount(src)), formattedExports];
  });

  return markdownTable(['Module Path', 'Lines', 'Exported Symbols'], rows);
}

function buildScriptsTable() {
  const rootPkg = readJson('package.json');
  const workerPkg = readJson('workers/aniket-cv-edge/package.json');
  const rows = [];
  for (const [k, v] of Object.entries(rootPkg.scripts || {})) {
    rows.push(['Root (`package.json`)', `\`npm run ${k}\``, `\`${v}\``]);
  }
  for (const [k, v] of Object.entries(workerPkg.scripts || {})) {
    rows.push(['Edge Worker (`workers/aniket-cv-edge/package.json`)', `\`npm run ${k}\``, `\`${v}\``]);
  }
  return markdownTable(['Package', 'Script', 'Command'], rows);
}

function buildDepsTable() {
  const rootPkg = readJson('package.json');
  const workerPkg = readJson('workers/aniket-cv-edge/package.json');
  const rows = [];
  for (const [pkgName, ver] of Object.entries(rootPkg.dependencies || {})) {
    rows.push(['Root', 'dependency', `\`${pkgName}\``, `\`${ver}\``]);
  }
  for (const [pkgName, ver] of Object.entries(rootPkg.devDependencies || {})) {
    rows.push(['Root', 'devDependency', `\`${pkgName}\``, `\`${ver}\``]);
  }
  for (const [pkgName, ver] of Object.entries(workerPkg.devDependencies || {})) {
    rows.push(['Edge Worker', 'devDependency', `\`${pkgName}\``, `\`${ver}\``]);
  }
  return markdownTable(['Package', 'Scope', 'Dependency', 'Version Spec'], rows);
}

function stripLineComment(line) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '\\' && (inSingle || inDouble)) {
      i += 1;
      continue;
    }
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble && ch === '/' && line[i + 1] === '/') {
      return line.slice(0, i);
    }
  }
  return line;
}

function parseRulesMatchBlocks(rulesText) {
  const rows = [];
  const lines = rulesText.split(/\r?\n/).map(stripLineComment);
  const stack = []; // { path, depth }
  let depth = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const m = line.match(/^\s*match\s+(\/\S+)\s*\{/);
    if (m) {
      const segment = m[1];
      const opensBefore = depth;
      depth += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
      const isWrapper = segment.startsWith('/databases/') || segment.startsWith('/b/');
      stack.push({ segment, isWrapper, targetDepth: opensBefore + 1, allows: [] });
      continue;
    }

    const am = line.match(/^\s*allow\s+([^:]+):\s*if\s+(.+)/);
    if (am && stack.length > 0) {
      let expr = am[2].trim();
      let j = i;
      while (!expr.endsWith(';') && j + 1 < lines.length) {
        j += 1;
        expr += ' ' + lines[j].trim();
      }
      const top = stack[stack.length - 1];
      top.allows.push(`\`${am[1].trim()}\`: \`${expr.replace(/;$/, '').replace(/\s+/g, ' ')}\``);
      // Adjust depth across consumed continuation lines
      for (let k = i; k <= j; k += 1) {
        depth += (lines[k].match(/\{/g) || []).length - (lines[k].match(/\}/g) || []).length;
      }
      i = j;
    } else {
      depth += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
    }

    while (stack.length > 0 && depth < stack[stack.length - 1].targetDepth) {
      const closed = stack.pop();
      if (!closed.isWrapper && closed.allows.length > 0) {
        const prefix = stack
          .filter((s) => !s.isWrapper)
          .map((s) => s.segment.replace(/\/$/, ''))
          .join('');
        const fullPath = `${prefix}${closed.segment}`;
        rows.push([`\`${fullPath}\``, closed.allows.join(' ; ')]);
      }
    }
  }
  return rows;
}

function buildFirestoreRulesMatrix() {
  const rulesText = readText('firestore.rules');
  const indexesJson = readJson('firestore.indexes.json');

  const helpers = [];
  const fnRe = /function\s+([A-Za-z0-9_]+)\s*\(([^)]*)\)/g;
  let fm;
  while ((fm = fnRe.exec(rulesText)) !== null) {
    helpers.push(`\`${fm[1]}(${fm[2].trim()})\``);
  }

  const matchRows = parseRulesMatchBlocks(rulesText);

  const indexCount = Array.isArray(indexesJson.indexes) ? indexesJson.indexes.length : 0;
  const overrideCount = Array.isArray(indexesJson.fieldOverrides) ? indexesJson.fieldOverrides.length : 0;

  return [
    `**Validator Helper Functions (\`firestore.rules\`):** ${helpers.join(', ') || '_none_'}`,
    '',
    markdownTable(['Firestore Match Path', 'Access Policy'], matchRows),
    '',
    `**Composite Indexes (\`firestore.indexes.json\`):** ${indexCount} composite index(es), ${overrideCount} field override(s).`,
  ].join('\n');
}

function buildApiRoutesMatrix() {
  const wrangler = readJson('workers/aniket-cv-edge/wrangler.jsonc');
  const indexTs = readText('workers/aniket-cv-edge/src/index.ts');
  const secTs = readText('workers/aniket-cv-edge/src/security.ts');

  const modelsMatch = indexTs.match(/const\s+GEMINI_MODELS\s*=\s*\[([\s\S]*?)\]\s*as\s+const/);
  const models = modelsMatch
    ? Array.from(modelsMatch[1].matchAll(/'([^']+)'/g)).map((m) => `\`${m[1]}\``)
    : [];

  const timeoutMatch = indexTs.match(/const\s+UPSTREAM_TIMEOUT_MS\s*=\s*([0-9_]+)/);
  const maxBodyMatch = secTs.match(/const\s+MAX_BODY_BYTES\s*=\s*([^;]+)/);
  const maxPromptMatch = secTs.match(/const\s+MAX_PROMPT_LENGTH\s*=\s*([0-9_]+)/);
  const maxTurnsMatch = secTs.match(/const\s+MAX_HISTORY_TURNS\s*=\s*([0-9_]+)/);
  const maxTurnLenMatch = secTs.match(/const\s+MAX_HISTORY_TURN_LENGTH\s*=\s*([0-9_]+)/);
  const rateLimitMatch = secTs.match(/const\s+RATE_LIMIT_MAX_PER_MINUTE\s*=\s*([0-9_]+)/);

  const routes = (wrangler.routes || []).map((r) => `\`${r.pattern}\` (zone \`${r.zone_name}\`)`).join(', ');
  const allowedOrigins = String(wrangler.vars?.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((o) => `\`${o}\``)
    .join(', ');

  return markdownTable(
    ['Setting / Constant', 'Verified Value (from Source)'],
    [
      ['Worker Name & Main', `\`${wrangler.name}\` -> \`${wrangler.main}\``],
      ['Mounted Route(s)', routes || '_none_'],
      ['`workers_dev` / `preview_urls`', `\`${String(wrangler.workers_dev)}\` / \`${String(wrangler.preview_urls)}\``],
      ['Compatibility Date & Flags', `\`${wrangler.compatibility_date}\` · ${(wrangler.compatibility_flags || []).map((f) => `\`${f}\``).join(', ')}`],
      ['`GEMINI_MODELS` Fallback Chain', models.join(' -> ') || '_not parsed_'],
      ['Upstream Timeout (`UPSTREAM_TIMEOUT_MS`)', timeoutMatch ? `\`${timeoutMatch[1]}\` ms` : '_unknown_'],
      ['Max Body / Prompt / History', `Body \`${maxBodyMatch?.[1]?.trim()}\` bytes · Prompt \`${maxPromptMatch?.[1]}\` chars · History \`${maxTurnsMatch?.[1]}\` turns × \`${maxTurnLenMatch?.[1]}\` chars`],
      ['Rate Limit (`RATE_LIMIT_MAX_PER_MINUTE`)', rateLimitMatch ? `\`${rateLimitMatch[1]}\` req/min/IP (via \`caches.default\`)` : '_unknown_'],
      ['`ALLOWED_ORIGINS` (`wrangler.jsonc`)', allowedOrigins || '_default_'],
    ]
  );
}

function buildHostingHeadersMatrix() {
  const fb = readJson('firebase.json');
  const hosting = fb.hosting || {};
  const rewriteRows = (hosting.rewrites || []).map((r) => [`\`${r.source}\``, `\`${r.destination}\``]);
  const headerRows = [];
  for (const rule of hosting.headers || []) {
    for (const h of rule.headers || []) {
      headerRows.push([`\`${rule.source}\``, `\`${h.key}\``, `\`${h.value}\``]);
    }
  }
  return [
    '### Hosting Rewrites (`firebase.json`)',
    markdownTable(['Source Glob', 'Destination'], rewriteRows),
    '',
    '### Security & Caching Headers (`firebase.json`)',
    markdownTable(['Source Glob', 'Header', 'Value'], headerRows),
  ].join('\n');
}

function buildEnvInventory() {
  const rows = [];
  const seen = new Set();

  // 1. .env.example (NEVER reads .env or .env.local!)
  const envExample = readText('.env.example');
  for (const line of envExample.split(/\r?\n/)) {
    const m = line.match(/^\s*#?\s*([A-Z][A-Z0-9_]+)\s*=/);
    if (!m) continue;
    const name = m[1];
    if (seen.has(name)) continue;
    seen.add(name);
    const scope = name.startsWith('VITE_') ? 'Public Client (`VITE_*`)' : 'Server / Build';
    rows.push([`\`${name}\``, scope, '`.env.example`']);
  }

  // 2. Scan src/ for import.meta.env.VITE_*
  for (const rel of walkFiles('src', { extRegex: /\.(ts|tsx)$/, excludeTests: true })) {
    const text = readText(rel);
    for (const m of text.matchAll(/import\.meta\.env\.(VITE_[A-Z0-9_]+)/g)) {
      const name = m[1];
      if (!seen.has(name)) {
        seen.add(name);
        rows.push([`\`${name}\``, 'Public Client (`VITE_*`)', `\`${rel}\``]);
      }
    }
  }

  // 3. vite.config.ts process.env.*
  const viteCfg = readText('vite.config.ts');
  for (const m of viteCfg.matchAll(/process\.env\.([A-Z0-9_]+)/g)) {
    const name = m[1];
    if (!seen.has(name)) {
      seen.add(name);
      rows.push([`\`${name}\``, 'Build / Dev Tooling', '`vite.config.ts`']);
    }
  }

  // 4. Worker wrangler.jsonc vars + WorkerEnv interface
  const wrangler = readJson('workers/aniket-cv-edge/wrangler.jsonc');
  for (const k of Object.keys(wrangler.vars || {})) {
    if (!seen.has(k)) {
      seen.add(k);
      rows.push([`\`${k}\``, 'Cloudflare Worker Var (`wrangler.jsonc`)', '`workers/aniket-cv-edge/wrangler.jsonc`']);
    }
  }
  const secTs = readText('workers/aniket-cv-edge/src/security.ts');
  const envIface = secTs.match(/interface\s+WorkerEnv\s*\{([\s\S]*?)\}/);
  if (envIface) {
    for (const m of envIface[1].matchAll(/^\s*([A-Z0-9_]+)\??:/gm)) {
      const k = m[1];
      if (!seen.has(k)) {
        seen.add(k);
        rows.push([`\`${k}\``, 'Cloudflare Worker Secret (Server-Only)', '`workers/aniket-cv-edge/src/security.ts`']);
      }
    }
  }

  // 5. GitHub Actions secrets.*
  for (const rel of walkFiles('.github/workflows', { extRegex: /\.ya?ml$/ })) {
    const wf = readText(rel);
    for (const m of wf.matchAll(/secrets\.([A-Z0-9_]+)/g)) {
      const name = m[1];
      if (!seen.has(name)) {
        seen.add(name);
        const scope = name === 'GITHUB_TOKEN' ? 'GitHub Actions Built-in Token' : 'GitHub Actions Secret';
        rows.push([`\`${name}\``, scope, `\`${rel}\``]);
      }
    }
  }

  rows.sort((a, b) => a[0].localeCompare(b[0]));
  return markdownTable(['Variable / Secret Name', 'Scope', 'Primary Declaration'], rows);
}

function buildWorkflowsMatrix() {
  const workflows = walkFiles('.github/workflows', { extRegex: /\.ya?ml$/ });
  const rows = workflows.map((rel) => {
    const text = readText(rel);
    const nameMatch = text.match(/^name:\s*['"]?(.+?)['"]?\s*$/m);
    const triggers = [];
    if (/^\s*push:/m.test(text) || /^on:\s*\[.*push/m.test(text)) triggers.push('`push`');
    if (/^\s*pull_request:/m.test(text) || /^on:\s*\[.*pull_request/m.test(text)) triggers.push('`pull_request`');
    if (/^\s*workflow_dispatch:/m.test(text)) triggers.push('`workflow_dispatch`');
    if (/^\s*schedule:/m.test(text)) triggers.push('`schedule`');
    if (/^\s*workflow_run:/m.test(text)) triggers.push('`workflow_run`');

    const jobsSection = text.split(/^jobs:\s*$/m)[1] || '';
    const jobs = [];
    for (const line of jobsSection.split(/\r?\n/)) {
      const jm = line.match(/^  ([A-Za-z0-9_-]+):\s*$/);
      if (jm) jobs.push(`\`${jm[1]}\``);
    }
    return [`\`${rel}\``, nameMatch ? nameMatch[1].trim() : '_unnamed_', triggers.join(', ') || '_custom_', jobs.join(', ') || '_none_'];
  });
  return markdownTable(['Workflow File', 'Name', 'Triggers', 'Jobs'], rows);
}

const GENERATORS = {
  'meta-snapshot': buildMetaSnapshot,
  'component-inventory': buildComponentInventory,
  'scripts-table': buildScriptsTable,
  'deps-table': buildDepsTable,
  'firestore-rules-matrix': buildFirestoreRulesMatrix,
  'api-routes-matrix': buildApiRoutesMatrix,
  'hosting-headers-matrix': buildHostingHeadersMatrix,
  'env-inventory': buildEnvInventory,
  'workflows-matrix': buildWorkflowsMatrix,
};

const TARGET_FILES = [
  'DEVELOPER_GUIDE.md',
  'docs/architecture.md',
  'docs/database.md',
  'docs/api.md',
  'docs/security.md',
  'docs/operations.md',
];

function syncFile(relPath) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) return { relPath, changed: false, missing: true };
  const original = fs.readFileSync(fullPath, 'utf8');
  let updated = original;
  const touchedBlocks = [];

  const blockRe = /<!-- AUTO-SYNC:START:([a-z0-9-]+) -->[\s\S]*?<!-- AUTO-SYNC:END:\1 -->/g;
  updated = updated.replace(blockRe, (fullMatch, id) => {
    const gen = GENERATORS[id];
    if (!gen) {
      throw new Error(`Unknown AUTO-SYNC block id "${id}" in ${relPath}`);
    }
    const content = gen().trim();
    const replacement = `<!-- AUTO-SYNC:START:${id} -->\n${content}\n<!-- AUTO-SYNC:END:${id} -->`;
    if (replacement !== fullMatch) touchedBlocks.push(id);
    return replacement;
  });

  const changed = updated !== original;
  if (changed && !CHECK_ONLY) {
    fs.writeFileSync(fullPath, updated, 'utf8');
  }
  return { relPath, changed, touchedBlocks };
}

function main() {
  const results = TARGET_FILES.map(syncFile);
  const drifted = results.filter((r) => r.changed);

  if (CHECK_ONLY) {
    if (drifted.length > 0) {
      console.error('✖ docs:check failed — auto-synced documentation is out of date:');
      for (const d of drifted) {
        console.error(`  - ${d.relPath} (blocks: ${d.touchedBlocks.join(', ')})`);
      }
      console.error('Run `npm run docs:sync` to update.');
      process.exit(1);
    }
    console.log('✔ docs:check passed — all Developer Guide & docs/* auto-sync blocks match live source.');
    return;
  }

  if (drifted.length === 0) {
    console.log('✔ docs:sync: all Developer Guide & docs/* files are already up to date.');
  } else {
    console.log(`✔ docs:sync updated ${drifted.length} file(s):`);
    for (const d of drifted) {
      console.log(`  - ${d.relPath} (${d.touchedBlocks.join(', ')})`);
    }
  }
}

main();
