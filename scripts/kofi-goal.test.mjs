import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  KOFI_GOAL_ID,
  isKofiGoalSnapshot,
  parseKofiGoalHtml,
} from '../src/lib/utils/kofi-goal.ts';
import { syncKofiGoal } from './fetch-kofi-goal.mjs';

function goalHtml({
  percentage = 20,
  label = 'of goal',
  title = 'Mantener el proyecto',
  includeScript = true,
} = {}) {
  return `<!doctype html><html><body>
    <div class="mb-4 ds-order" name="Goal Widget">
      <div id="profileGoalTitle" class="text-left">${title}</div>
      <div class="progress">
        <div class="progress-bar" role="progressbar" aria-valuenow="0" style="width: 0%"></div>
      </div>
      <div class="text-left">
        <span class="kfds-font-bold">${percentage}% </span><span class="goal-label" id="profileGoalTotal">${label}</span>
      </div>
    </div>
    ${includeScript ? `<script>$('.progress-bar').css('width', ${percentage} + '%').attr('aria-valuenow', ${percentage});</script>` : ''}
  </body></html>`;
}

function snapshot(percentage = 20, extra = {}) {
  return {
    goalId: KOFI_GOAL_ID,
    percentage,
    title: 'Mantener el proyecto',
    target: null,
    updatedAt: '2026-01-02T00:00:00.000Z',
    ...extra,
  };
}

test('parses percentage when the target amount is hidden', () => {
  assert.deepEqual(parseKofiGoalHtml(goalHtml()), {
    percentage: 20,
    title: 'Mantener el proyecto',
    target: null,
  });
});

test('parses target amount, currency and title entities when shown', () => {
  const parsed = parseKofiGoalHtml(
    goalHtml({
      percentage: 13,
      label: 'of $8,000 goal',
      title: 'Ayuda &amp; servidores',
    }),
  );
  assert.deepEqual(parsed, {
    percentage: 13,
    title: 'Ayuda & servidores',
    target: { amount: 8000, symbol: '$', text: '$8,000' },
  });
});

test('supports other currencies and goals over 100%', () => {
  const gbp = parseKofiGoalHtml(goalHtml({ percentage: 184, label: 'of £100 goal' }));
  assert.equal(gbp.percentage, 184);
  assert.deepEqual(gbp.target, { amount: 100, symbol: '£', text: '£100' });

  const eur = parseKofiGoalHtml(goalHtml({ percentage: 50, label: 'of 1.500 € goal' }));
  assert.deepEqual(eur.target, { amount: 1500, symbol: '', text: '1.500 €' });
});

test('falls back to the progress script when markup changes', () => {
  const html = goalHtml({ includeScript: true }).replace(
    /<span class="kfds-font-bold">20% <\/span>/,
    '',
  );
  assert.equal(parseKofiGoalHtml(html).percentage, 20);
});

test('rejects challenge pages and invalid percentages', () => {
  assert.throws(() => parseKofiGoalHtml(''), /Empty/);
  assert.throws(() => parseKofiGoalHtml('<html>Just a moment...</html>'), /not found/);
  assert.throws(
    () => parseKofiGoalHtml(goalHtml({ includeScript: false }).replace('20%', 'abc%')),
    /percentage/,
  );
});

test('validates snapshots', () => {
  assert.equal(isKofiGoalSnapshot(snapshot()), true);
  assert.equal(isKofiGoalSnapshot(snapshot(20, { goalId: 21 })), false);
  assert.equal(isKofiGoalSnapshot(snapshot(20, { percentage: -1 })), false);
  assert.equal(isKofiGoalSnapshot(snapshot(20, { updatedAt: 'invalid' })), false);
  assert.equal(
    isKofiGoalSnapshot(
      snapshot(20, { target: { amount: 100, symbol: '$', text: '$100' } }),
    ),
    true,
  );
});

test('sync writes updates and keeps the previous snapshot on failure', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'kofi-goal-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const outputPath = join(directory, 'kofi-goal.json');

  const liveFetch = async () =>
    new Response(goalHtml({ percentage: 25, label: 'of $100 goal' }), { status: 200 });
  const updated = await syncKofiGoal({ outputPath, fetchImpl: liveFetch });
  assert.equal(updated.status, 'updated');
  const original = await readFile(outputPath, 'utf8');
  const saved = JSON.parse(original);
  assert.equal(saved.percentage, 25);
  assert.deepEqual(saved.target, { amount: 100, symbol: '$', text: '$100' });

  const unchanged = await syncKofiGoal({ outputPath, fetchImpl: liveFetch });
  assert.equal(unchanged.status, 'unchanged');
  assert.equal(await readFile(outputPath, 'utf8'), original);

  const failingFetch = async () => new Response('', { status: 503 });
  const stale = await syncKofiGoal({ outputPath, fetchImpl: failingFetch });
  assert.equal(stale.status, 'stale');
  assert.equal(await readFile(outputPath, 'utf8'), original);
});

test('sync fails without a valid previous snapshot', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'kofi-goal-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const outputPath = join(directory, 'kofi-goal.json');
  await writeFile(outputPath, '{invalid', 'utf8');
  await assert.rejects(
    syncKofiGoal({
      outputPath,
      fetchImpl: async () => new Response('<html>challenge</html>', { status: 200 }),
    }),
    /not found/,
  );
});
