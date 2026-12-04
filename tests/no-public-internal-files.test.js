// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Fichiers de travail hors du site public.
 *
 * Pages publie la racine du dépôt (Jekyll). Jusqu’au 3 déc. 2026, AGENTS.md,
 * CHANTIERS.md, docs/, scripts/, tests/, fixtures/ et workers/ étaient en
 * ligne. Ce test reproduit le filtre d’exclusion de Jekyll 3 (File.fnmatch
 * sans FNM_PATHNAME, ou préfixe) et échoue si l’un d’eux redevient publiable.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');

test('les fichiers de travail ne sont pas publiés par Pages', () => {
  const config = readFileSync(join(root, '_config.yml'), 'utf8');
  const block = config.split(/^exclude:\s*$/m)[1] || '';
  const patterns = [];
  for (const line of block.split('\n')) {
    if (/^\S/.test(line)) break;
    const m = line.match(/^\s*-\s*["']?([^"'#]+?)["']?\s*(?:#.*)?$/);
    if (m) patterns.push(m[1]);
  }
  const toRegex = (p) => new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
  const excluded = (path) => patterns.some((p) => toRegex(p).test(path) || path.startsWith(p));

  const tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
  const INTERNAL = /^(AGENTS\.md|CHANTIERS\.md|e2e-report\.json|package(-lock)?\.json|(docs|scripts|tests|fixtures|workers)\/)/;
  const leaks = tracked.filter((f) => INTERNAL.test(f) && !excluded(f));
  assert.deepEqual(leaks, [], `fichiers internes publiables : ${leaks.join(', ')}`);

  for (const f of ['index.html', '404.html', 'web/assets/studio.css', 'public/registry.json', 'LICENSE', 'NOTICE']) {
    if (tracked.includes(f)) assert.ok(!excluded(f), `exclu par erreur : ${f}`);
  }
});
