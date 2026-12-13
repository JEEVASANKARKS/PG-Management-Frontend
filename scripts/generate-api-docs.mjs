import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const HANDLER_FILES = [
  join(ROOT, 'src/app/mocks/http/core-handlers.ts'),
  ...readdirSync(join(ROOT, 'src/app/mocks/handlers'))
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.spec.ts') && file !== 'index.ts')
    .sort()
    .map((file) => join(ROOT, 'src/app/mocks/handlers', file)),
];

function extractBlocks(source, filePath) {
  const endpoints = [];
  const regex = /registry\.register\(\s*'([A-Z]+)'\s*,\s*'([^']+)'\s*,\s*(?:\([^)]*\)|[a-zA-Z0-9_]+)\s*=>\s*\{/g;
  let match;
  while ((match = regex.exec(source)) !== null) {
    const method = match[1];
    const path = match[2];
    const startIdx = match.index + match[0].length;
    let depth = 1;
    let idx = startIdx;
    while (idx < source.length && depth > 0) {
      const ch = source[idx];
      if (ch === '{') depth++;
      else if (ch === '}') depth--;
      idx++;
    }
    const body = source.slice(startIdx, idx - 1);
    const line = source.slice(0, match.index).split('\n').length;
    endpoints.push(analyzeEndpoint({ method, path, body, file: relative(ROOT, filePath).replace(/\\/g, '/'), line }));
  }
  return endpoints;
}

function uniqueMatches(text, regex, group = 1) {
  const values = new Set();
  let match;
  while ((match = regex.exec(text)) !== null) {
    values.add(match[group]);
  }
  return [...values];
}

function analyzeEndpoint({ method, path, body, file, line }) {
  const queryParams = uniqueMatches(body, /request\.params\.get\('([^']+)'\)/g);
  const usesListQuery = /applyListQuery\(/.test(body);
  if (usesListQuery) {
    ['page', 'pageSize', 'sort', 'dir', 'search'].forEach((p) => {
      if (!queryParams.includes(p)) queryParams.push(p);
    });
  }

  const bodyFields = uniqueMatches(body, /body\['([^']+)'\]/g);

  const errors = [];
  const errorRegex = /failure\(\{\s*code:\s*'([^']+)'\s*,\s*message:\s*'([^']+)'[^}]*\}\)\s*,\s*status:\s*(\d+)/g;
  let errMatch;
  while ((errMatch = errorRegex.exec(body)) !== null) {
    const entry = `${errMatch[3]} \`${errMatch[1]}\` — ${errMatch[2]}`;
    if (!errors.includes(entry)) errors.push(entry);
  }
  if (/featureGate\(/.test(body) && !errors.some((e) => e.includes('FEATURE_DISABLED'))) {
    errors.push('404 `FEATURE_DISABLED` — Feature is disabled for the workspace or property.');
  }
  if (/requiredUser\(/.test(body) && !errors.some((e) => e.includes('UNAUTHENTICATED'))) {
    errors.push('401 `UNAUTHENTICATED` — Valid Bearer session required.');
  }

  const roles = [];
  if (/role\s*!==\s*'admin'\s*&&\s*user\.role\s*!==\s*'manager'/.test(body) || /\['admin',\s*'manager'\]\.includes/.test(body)) {
    roles.push('admin', 'manager');
  } else if (/role\s*!==\s*'admin'/.test(body)) {
    roles.push('admin');
  } else if (/role\s*!==\s*'tenant'/.test(body)) {
    roles.push('tenant');
  } else if (path === '/api/v1/auth/login') {
    roles.push('public');
  } else {
    roles.push('authenticated');
  }

  const scopeNotes = [];
  if (/assignedPropertyIds|scopedPropertyIds|inPropertyScope|isPropertyInScope/.test(body)) {
    scopeNotes.push('Manager scoped to `assignedPropertyIds`; Admin sees all properties.');
  }
  if (/tenantId/.test(body) && (roles.includes('tenant') || roles.includes('authenticated'))) {
    scopeNotes.push('Tenant scoped to own `user.tenantId`.');
  }
  if (/recipientUserId/.test(body)) {
    scopeNotes.push('Scoped to `recipientUserId === user.id`.');
  }
  const flagMatch = body.match(/featureGate\([^,]+,\s*'([^']+)'/) || body.match(/features\.([a-z]+)/);
  if (flagMatch) {
    scopeNotes.push(`Gated by feature flag \`${flagMatch[1]}\`.`);
  }

  let responseType = 'JSON `{ data: T }`';
  if (/text\/csv/.test(body)) responseType = 'CSV (`text/csv`)';
  else if (usesListQuery) responseType = 'JSON `{ data: T[], meta: { page, pageSize, total } }`';
  else if (/status:\s*201/.test(body)) responseType = 'JSON `{ data: T }` (201 Created)';
  else if (/status:\s*202/.test(body)) responseType = 'JSON `{ data: ChangeRequest | T }` (202 Accepted for manager approval)';

  const segments = path.replace(/^\/api\/v1\//, '').split('/');
  const group = segments[0] === 'tenant' && segments[1] === 'bills' ? 'tenant-bills' : segments[0];

  return { method, path, group, file, line, queryParams, bodyFields, errors, roles, scopeNotes, responseType };
}

const allEndpoints = HANDLER_FILES.flatMap((file) => extractBlocks(readFileSync(file, 'utf8'), file));
const groups = [...new Set(allEndpoints.map((e) => e.group))];

const lines = [
  '# PG Management — API Contract',
  '',
  '> Generated automatically from the mock route registry (`src/app/mocks/http/core-handlers.ts` and `src/app/mocks/handlers/*.ts`) via `npm run docs:api`.',
  '',
  '## Conventions',
  '',
  '- **Base path:** `/api/v1`',
  '- **Authentication:** `Authorization: Bearer mock.<userId>` (except `POST /api/v1/auth/login`).',
  '- **Success envelope:** `{ "data": T, "meta"?: { "page": number, "pageSize": number, "total": number } }`',
  '- **Error envelope:** `{ "error": { "code": string, "message": string, "fields"?: Record<string, string> } }`',
  '- **Error status codes:** `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 NOT_FOUND` / `FEATURE_DISABLED`, `409 CONFLICT`, `422 VALIDATION_FAILED`.',
  '- **Mock dev query params:** `?latency=0` disables simulated latency; `?fail=0.2` simulates transient failures.',
  '',
  `## Endpoint Index (${allEndpoints.length} endpoints)`,
  '',
  '| Method | Path | Roles | Response | Source |',
  '|---|---|---|---|---|',
  ...allEndpoints.map((e) => `| \`${e.method}\` | \`${e.path}\` | ${e.roles.join(', ')} | ${e.responseType} | \`${e.file}:${e.line}\` |`),
  '',
  '## Endpoints by Resource',
  '',
];

for (const group of groups) {
  lines.push(`### ${group}`, '');
  for (const e of allEndpoints.filter((item) => item.group === group)) {
    lines.push(`#### \`${e.method} ${e.path}\``);
    lines.push(`- **Source:** \`${e.file}:${e.line}\``);
    lines.push(`- **Access:** ${e.roles.join(', ')}`);
    if (e.scopeNotes.length) lines.push(`- **Scope & feature gates:** ${e.scopeNotes.join(' ')}`);
    if (e.queryParams.length) lines.push(`- **Query params:** ${e.queryParams.map((q) => `\`${q}\``).join(', ')}`);
    if (e.bodyFields.length) lines.push(`- **Request body fields:** ${e.bodyFields.map((b) => `\`${b}\``).join(', ')}`);
    lines.push(`- **Response:** ${e.responseType}`);
    if (e.errors.length) lines.push(`- **Errors:** ${e.errors.join('; ')}`);
    lines.push('');
  }
}

writeFileSync(join(ROOT, 'docs/api-contract.md'), lines.join('\n'), 'utf8');
console.log(`Generated docs/api-contract.md with ${allEndpoints.length} endpoints across ${groups.length} resources.`);
