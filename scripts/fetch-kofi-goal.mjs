import { execFile } from 'node:child_process';
import { readFile, writeFile, mkdir, rename, rm } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import {
  KOFI_GOAL_ID,
  fetchKofiGoalSnapshot,
  isKofiGoalSnapshot,
} from '../src/lib/utils/kofi-goal.ts';

const run = promisify(execFile);
const DEFAULT_OUTPUT = fileURLToPath(
  new URL('../src/lib/data/kofi-goal.json', import.meta.url),
);

async function curlFetch(url, init = {}) {
  const headers = new Headers(init.headers);
  const args = ['-sS', '--fail', '--location', '--max-time', '20', '--compressed'];
  for (const [key, value] of headers) args.push('-H', `${key}: ${value}`);
  args.push(String(url));
  const { stdout } = await run('curl', args, { maxBuffer: 8 * 1024 * 1024 });
  return new Response(stdout, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

async function fetchFromKoFi(fetchImpl) {
  try {
    return await fetchKofiGoalSnapshot(fetchImpl);
  } catch (error) {
    if (fetchImpl !== fetch) throw error;
    return await fetchKofiGoalSnapshot(curlFetch);
  }
}

async function readSnapshot(outputPath) {
  try {
    const data = JSON.parse(await readFile(outputPath, 'utf8'));
    return isKofiGoalSnapshot(data) ? data : null;
  } catch {
    return null;
  }
}

function sameGoal(a, b) {
  return (
    a.goalId === b.goalId &&
    a.percentage === b.percentage &&
    a.title === b.title &&
    JSON.stringify(a.target) === JSON.stringify(b.target)
  );
}

export async function syncKofiGoal({
  outputPath = DEFAULT_OUTPUT,
  fetchImpl = fetch,
} = {}) {
  const previous = await readSnapshot(outputPath);
  let goal;

  try {
    goal = await fetchFromKoFi(fetchImpl);
    if (!isKofiGoalSnapshot(goal)) throw new Error('Invalid Ko-fi goal snapshot');
  } catch (error) {
    if (!previous) throw error;
    console.warn(
      `Ko-fi goal sync failed; keeping snapshot from ${previous.updatedAt}.`,
      error instanceof Error ? error.message : error,
    );
    return { status: 'stale', goal: previous };
  }

  if (previous && sameGoal(previous, goal)) {
    return { status: 'unchanged', goal: previous };
  }

  await mkdir(dirname(outputPath), { recursive: true });
  const temporary = `${outputPath}.${process.pid}.tmp`;
  try {
    await writeFile(temporary, `${JSON.stringify(goal, null, 2)}\n`, 'utf8');
    await rename(temporary, outputPath);
  } finally {
    await rm(temporary, { force: true });
  }
  return { status: 'updated', goal };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  syncKofiGoal()
    .then(({ status, goal }) => {
      const target = goal.target ? ` / ${goal.target.text}` : '';
      console.log(
        `Ko-fi goal ${status}: ${goal.percentage}%${target} (goal ${KOFI_GOAL_ID}).`,
      );
    })
    .catch((error) => {
      console.error('Unable to sync Ko-fi goal:', error);
      process.exitCode = 1;
    });
}
