import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_CORE_LOC = 500;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const coreDir = path.join(projectRoot, 'src', 'core');

const FORBIDDEN_SPECIFIER_RE = /^(?:(?:\.\.\/)+(?:apps|ui)(?:$|\/)|react)/;
const REGEX_PREV_KEYWORDS = new Set([
  'return',
  'throw',
  'case',
  'default',
  'in',
  'instanceof',
  'typeof',
  'void',
  'delete',
  'new',
  'await',
  'yield',
  'else',
  'do',
]);
const REGEX_PREV_PUNCT = new Set(['(', '[', '{', ',', ';', ':', '=', '!', '&', '|', '?', '+', '-', '*', '%', '~', '^', '<', '>', '=>', '...']);

function collectCoreFiles(dir) {
  if (!fs.existsSync(dir)) {
    return { tsFiles: [], forbiddenJsxFiles: [] };
  }

  const tsFiles = [];
  const forbiddenJsxFiles = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const nested = collectCoreFiles(fullPath);
      tsFiles.push(...nested.tsFiles);
      forbiddenJsxFiles.push(...nested.forbiddenJsxFiles);
    } else if (entry.isFile()) {
      if (entry.name.endsWith('.ts')) {
        tsFiles.push(fullPath);
      } else if (entry.name.endsWith('.tsx') || entry.name.endsWith('.jsx')) {
        forbiddenJsxFiles.push(fullPath);
      }
    }
  }
  tsFiles.sort((a, b) => a.localeCompare(b));
  forbiddenJsxFiles.sort((a, b) => a.localeCompare(b));
  return { tsFiles, forbiddenJsxFiles };
}

function tokenizeCode(content) {
  const tokens = [];
  const templateBraceDepths = [];
  let i = 0;
  let line = 1;
  const len = content.length;

  function canStartRegex() {
    const prev = tokens[tokens.length - 1];
    if (!prev) return true;
    if (prev.type === 'punct') return REGEX_PREV_PUNCT.has(prev.value);
    if (prev.type === 'ident') return REGEX_PREV_KEYWORDS.has(prev.value);
    return false;
  }

  function readTemplatePart() {
    while (i < len) {
      const ch = content[i];
      if (ch === '\\') {
        if (content[i + 1] === '\n') line += 1;
        i += 2;
        continue;
      }
      if (ch === '`') {
        i += 1;
        return;
      }
      if (ch === '$' && content[i + 1] === '{') {
        i += 2;
        templateBraceDepths.push(0);
        return;
      }
      if (ch === '\n') line += 1;
      i += 1;
    }
  }

  while (i < len) {
    const ch = content[i];

    if (ch === ' ' || ch === '\t' || ch === '\r') {
      i += 1;
      continue;
    }
    if (ch === '\n') {
      line += 1;
      i += 1;
      continue;
    }

    if (ch === '/' && content[i + 1] === '/') {
      i += 2;
      while (i < len && content[i] !== '\n') i += 1;
      continue;
    }

    if (ch === '/' && content[i + 1] === '*') {
      i += 2;
      while (i < len && !(content[i] === '*' && content[i + 1] === '/')) {
        if (content[i] === '\n') line += 1;
        i += 1;
      }
      i += 2;
      continue;
    }

    if (ch === '/' && canStartRegex()) {
      i += 1;
      let inClass = false;
      while (i < len) {
        const rc = content[i];
        if (rc === '\\') {
          i += 2;
          continue;
        }
        if (rc === '[') {
          inClass = true;
        } else if (rc === ']') {
          inClass = false;
        } else if (rc === '/' && !inClass) {
          i += 1;
          while (i < len && /[a-z]/i.test(content[i])) i += 1;
          break;
        } else if (rc === '\n') {
          line += 1;
          i += 1;
          break;
        }
        i += 1;
      }
      tokens.push({ type: 'regex', value: '//', line });
      continue;
    }

    if (ch === '\'' || ch === '"') {
      const quote = ch;
      const startLine = line;
      let value = '';
      i += 1;
      while (i < len) {
        const sc = content[i];
        if (sc === '\\') {
          if (content[i + 1] === '\n') line += 1;
          value += content.slice(i, i + 2);
          i += 2;
          continue;
        }
        if (sc === quote) {
          i += 1;
          break;
        }
        if (sc === '\n') {
          line += 1;
        }
        value += sc;
        i += 1;
      }
      tokens.push({ type: 'string', value, line: startLine });
      continue;
    }

    if (ch === '`') {
      const startLine = line;
      i += 1;
      readTemplatePart();
      tokens.push({ type: 'template', value: '`', line: startLine });
      continue;
    }

    if (templateBraceDepths.length > 0) {
      if (ch === '{') {
        templateBraceDepths[templateBraceDepths.length - 1] += 1;
      } else if (ch === '}') {
        const top = templateBraceDepths[templateBraceDepths.length - 1];
        if (top === 0) {
          templateBraceDepths.pop();
          i += 1;
          readTemplatePart();
          continue;
        }
        templateBraceDepths[templateBraceDepths.length - 1] = top - 1;
      }
    }

    if (/[A-Za-z_$]/.test(ch)) {
      const startLine = line;
      let end = i + 1;
      while (end < len && /[A-Za-z0-9_$]/.test(content[end])) end += 1;
      tokens.push({ type: 'ident', value: content.slice(i, end), line: startLine });
      i = end;
      continue;
    }

    if (/[0-9]/.test(ch)) {
      const startLine = line;
      let end = i + 1;
      while (end < len && /[0-9A-Za-z_.]/.test(content[end])) end += 1;
      tokens.push({ type: 'number', value: content.slice(i, end), line: startLine });
      i = end;
      continue;
    }

    if (content.startsWith('=>', i)) {
      tokens.push({ type: 'punct', value: '=>', line });
      i += 2;
      continue;
    }
    if (content.startsWith('...', i)) {
      tokens.push({ type: 'punct', value: '...', line });
      i += 3;
      continue;
    }

    tokens.push({ type: 'punct', value: ch, line });
    i += 1;
  }

  return tokens;
}

function classifySpecifier(specifier) {
  if (/^(?:\.\.\/)+(?:apps|ui)(?:$|\/)/.test(specifier)) {
    return 'forbidden relative import from ../apps or ../ui';
  }
  if (specifier.startsWith('react')) {
    return 'forbidden import from react';
  }
  return null;
}

function analyzeFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);
  let loc = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed !== '' && !trimmed.startsWith('//')) {
      loc += 1;
    }
  }

  const violations = [];
  const tokens = tokenizeCode(content);

  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    const prev = i > 0 ? tokens[i - 1] : null;
    if (tok.type !== 'ident' || (prev && prev.type === 'punct' && prev.value === '.')) {
      continue;
    }

    let specifierTok = null;
    let kind = null;

    if (tok.value === 'from' && tokens[i + 1]?.type === 'string') {
      specifierTok = tokens[i + 1];
      kind = classifySpecifier(specifierTok.value);
    } else if (tok.value === 'import') {
      if (tokens[i + 1]?.type === 'string') {
        specifierTok = tokens[i + 1];
        kind = classifySpecifier(specifierTok.value) && 'forbidden side-effect import';
      } else if (
        tokens[i + 1]?.type === 'punct' &&
        tokens[i + 1].value === '(' &&
        tokens[i + 2]?.type === 'string'
      ) {
        specifierTok = tokens[i + 2];
        kind = classifySpecifier(specifierTok.value) && 'forbidden dynamic import';
      }
    } else if (
      tok.value === 'require' &&
      tokens[i + 1]?.type === 'punct' &&
      tokens[i + 1].value === '(' &&
      tokens[i + 2]?.type === 'string'
    ) {
      specifierTok = tokens[i + 2];
      kind = classifySpecifier(specifierTok.value) && 'forbidden require import';
    }

    if (specifierTok && kind && FORBIDDEN_SPECIFIER_RE.test(specifierTok.value)) {
      const lineNumber = specifierTok.line;
      const snippet = (lines[lineNumber - 1] ?? '').trim();
      violations.push({
        lineNumber,
        label: kind,
        text: snippet,
      });
    }
  }

  return { loc, violations };
}

function main() {
  const { tsFiles, forbiddenJsxFiles } = collectCoreFiles(coreDir);

  if (tsFiles.length === 0 && forbiddenJsxFiles.length === 0) {
    console.log(`0 / ${MAX_CORE_LOC} LOC (PASS)`);
    process.exit(0);
  }

  const rows = [];
  let totalLoc = 0;
  const allViolations = [];

  for (const jsxPath of forbiddenJsxFiles) {
    const relPath = path.relative(projectRoot, jsxPath).split(path.sep).join('/');
    allViolations.push({
      relPath,
      lineNumber: 1,
      label: 'forbidden JSX file inside src/core/',
      text: path.basename(jsxPath),
    });
  }

  for (const filePath of tsFiles) {
    const relPath = path.relative(projectRoot, filePath).split(path.sep).join('/');
    const { loc, violations } = analyzeFile(filePath);
    rows.push({ relPath, loc });
    totalLoc += loc;
    for (const violation of violations) {
      allViolations.push({ relPath, ...violation });
    }
  }

  if (rows.length > 0) {
    const pathWidth = Math.max('File'.length, ...rows.map((r) => r.relPath.length));
    const locWidth = Math.max('LOC'.length, String(totalLoc).length, ...rows.map((r) => String(r.loc).length));
    const separator = `${'-'.repeat(pathWidth)}-+-${'-'.repeat(locWidth)}`;

    console.log(`${'File'.padEnd(pathWidth)} | ${'LOC'.padStart(locWidth)}`);
    console.log(separator);
    for (const row of rows) {
      console.log(`${row.relPath.padEnd(pathWidth)} | ${String(row.loc).padStart(locWidth)}`);
    }
    console.log(separator);
    console.log(`${'Total'.padEnd(pathWidth)} | ${String(totalLoc).padStart(locWidth)}`);
    console.log('');
  }

  let hasFailure = false;

  if (totalLoc > MAX_CORE_LOC) {
    hasFailure = true;
    console.error(
      `ERROR: Core LOC budget exceeded (${totalLoc} / ${MAX_CORE_LOC} LOC). Reduce src/core/ by ${totalLoc - MAX_CORE_LOC} lines.`
    );
  }

  if (allViolations.length > 0) {
    hasFailure = true;
    console.error(`ERROR: Found ${allViolations.length} architectural boundary violation(s) in src/core/:`);
    for (const v of allViolations) {
      console.error(`  - ${v.relPath}:${v.lineNumber} [${v.label}]: ${v.text}`);
    }
  }

  if (hasFailure) {
    process.exit(1);
  }

  console.log(`PASS: Core is ${totalLoc}/${MAX_CORE_LOC} LOC with 0 boundary violations`);
  process.exit(0);
}

main();
