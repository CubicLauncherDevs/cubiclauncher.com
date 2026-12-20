import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderMarkdown } from '../src/lib/utils/markdown.ts';

const COMMIT_BASE = 'https://github.com/CubicLauncherDevs/CubicLauncher/commit';
const PULL_BASE = 'https://github.com/CubicLauncherDevs/CubicLauncher/pull';
const OPTIONS = { commitBaseUrl: COMMIT_BASE, pullRequestBaseUrl: PULL_BASE };
const FULL_SHA = 'a0f4a73a123dcdc6bb48459f3459a34004957977';

test('collapses a short SHA followed by its full commit URL into one link', () => {
  const html = renderMarkdown(`Actualizaciones (a0f4a73 (${COMMIT_BASE}/${FULL_SHA}))`, OPTIONS);

  assert.equal(
    html,
    `<p>Actualizaciones (<a href="${COMMIT_BASE}/${FULL_SHA}" target="_blank" rel="noopener noreferrer">a0f4a73</a>)</p>`,
  );
});

test('collapses every malformed reference in the same line', () => {
  const html = renderMarkdown(
    `Uno (ff472d5 (${COMMIT_BASE}/ff472d5512f094b49a7281595825973af4ef4bc9)), dos (3b89f84 (${COMMIT_BASE}/3b89f84c5cdb5c2ce700959d2e8292805d483623))`,
    OPTIONS,
  );

  assert.equal((html.match(/<a\b/g) ?? []).length, 2);
  assert.ok(html.includes('>ff472d5</a>'));
  assert.ok(html.includes('>3b89f84</a>'));
  assert.ok(!html.includes('>ff472d5512f094b49a7281595825973af4ef4bc9</a>'));
});

test('links bare SHAs and PR references in plain text', () => {
  const html = renderMarkdown('Cambios (abc1234) y PR #65', OPTIONS);

  assert.ok(html.includes(`<a href="${COMMIT_BASE}/abc1234" target="_blank" rel="noopener noreferrer">abc1234</a>`));
  assert.ok(html.includes(`<a href="${PULL_BASE}/65" target="_blank" rel="noopener noreferrer">PR #65</a>`));
});

test('does not link references inside existing links, code or bare URLs', () => {
  const html = renderMarkdown(
    '[abc1234](https://example.com/x) `abc1234` https://example.com/abc1234',
    OPTIONS,
  );

  assert.equal((html.match(/<a\b/g) ?? []).length, 1);
  assert.ok(html.includes('<code>abc1234</code>'));
  assert.ok(!html.includes(`href="${COMMIT_BASE}/abc1234"`));
});

test('leaves malformed references pointing to other URLs untouched', () => {
  const html = renderMarkdown('abc1234 (https://example.com/abc1234)', OPTIONS);

  assert.ok(html.includes(`<a href="${COMMIT_BASE}/abc1234" target="_blank" rel="noopener noreferrer">abc1234</a>`));
  assert.ok(html.includes('(https://example.com/abc1234)'));
});
