export const KOFI_GOAL_ID = 20;
export const KOFI_GOAL_URL = `https://ko-fi.com/cubiclauncher/goal?g=${KOFI_GOAL_ID}`;
export const KOFI_GOAL_API_PATH = '/api/kofi-goal';

export const KOFI_GOAL_FALLBACK_TARGET: KofiGoalTarget = {
  amount: 100,
  symbol: '$',
  text: '$100',
};

export const KOFI_GOAL_REQUEST_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
  'Cache-Control': 'no-cache',
};

export interface KofiGoalTarget {
  amount: number;
  symbol: string;
  text: string;
}

export interface KofiGoalSnapshot {
  goalId: number;
  percentage: number;
  title: string | null;
  target: KofiGoalTarget | null;
  updatedAt: string;
}

export interface ParsedKofiGoal {
  percentage: number;
  title: string | null;
  target: KofiGoalTarget | null;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function decodeHtmlEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi, (entity, code: string) => {
    const lower = code.toLowerCase();
    if (lower === 'amp') return '&';
    if (lower === 'quot') return '"';
    if (lower === 'apos') return "'";
    if (lower === 'lt') return '<';
    if (lower === 'gt') return '>';
    if (lower === 'nbsp') return ' ';
    if (lower.startsWith('#x')) return String.fromCodePoint(Number.parseInt(lower.slice(2), 16));
    if (lower.startsWith('#')) return String.fromCodePoint(Number.parseInt(lower.slice(1), 10));
    return entity;
  });
}

function cleanText(value: string): string {
  return decodeHtmlEntities(value.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/[\s\u00a0]/g, '');
  if (!cleaned) return null;

  const lastComma = cleaned.lastIndexOf(',');
  const lastDot = cleaned.lastIndexOf('.');
  let normalized = cleaned;

  if (lastComma !== -1 && lastDot !== -1) {
    normalized = lastComma > lastDot
      ? cleaned.replace(/\./g, '').replace(',', '.')
      : cleaned.replace(/,/g, '');
  } else if (lastComma !== -1) {
    normalized = /^\d{1,3}(,\d{3})+$/.test(cleaned)
      ? cleaned.replace(/,/g, '')
      : cleaned.replace(',', '.');
  } else if (lastDot !== -1) {
    normalized = /^\d{1,3}(\.\d{3})+$/.test(cleaned)
      ? cleaned.replace(/\./g, '')
      : cleaned;
  }

  const amount = Number(normalized);
  return Number.isFinite(amount) ? amount : null;
}

function parseTarget(labelText: string): KofiGoalTarget | null {
  const match = labelText.match(/^of\s+(.+?)\s+goal$/i);
  if (!match) return null;

  const text = match[1].replace(/\s+/g, ' ').trim();
  const numberMatch = text.match(/\d[\d.,]*/);
  if (!numberMatch) return null;

  const amount = parseAmount(numberMatch[0]);
  if (amount === null || amount <= 0) return null;

  const symbol = text.slice(0, numberMatch.index ?? 0).trim();
  return { amount, symbol, text };
}

export function parseKofiGoalHtml(html: string): ParsedKofiGoal {
  if (typeof html !== 'string' || !html.trim()) {
    throw new Error('Empty Ko-fi goal response');
  }

  const labelMatch = html.match(
    /<span[^>]*class="[^"]*\bgoal-label\b[^"]*"[^>]*>([\s\S]*?)<\/span>/i,
  );
  if (!labelMatch || labelMatch.index === undefined) {
    throw new Error('Ko-fi goal widget not found');
  }

  const labelText = cleanText(labelMatch[1]);
  const beforeLabel = html.slice(Math.max(0, labelMatch.index - 500), labelMatch.index);
  const boldPercentMatches = [
    ...beforeLabel.matchAll(
      /<span[^>]*class="[^"]*\bkfds-font-bold\b[^"]*"[^>]*>\s*(\d+(?:[.,]\d+)?)\s*%/gi,
    ),
  ];
  let percentageRaw: string | null = boldPercentMatches.length
    ? boldPercentMatches[boldPercentMatches.length - 1][1]
    : null;

  if (!percentageRaw) {
    const scriptMatch = html.match(
      /\$\('\.progress-bar'\)\.css\('width',\s*(\d+(?:\.\d+)?)\s*\+\s*'%'\)/,
    );
    percentageRaw = scriptMatch?.[1] ?? null;
  }
  if (!percentageRaw) throw new Error('Ko-fi goal percentage not found');

  const percentage = Number(percentageRaw.replace(',', '.'));
  if (!Number.isFinite(percentage) || percentage < 0) {
    throw new Error('Invalid Ko-fi goal percentage');
  }

  const titleMatch = html.match(
    /<div[^>]*id="profileGoalTitle"[^>]*>([\s\S]*?)<\/div>/i,
  );
  const title = titleMatch ? cleanText(titleMatch[1]) || null : null;

  return { percentage, title, target: parseTarget(labelText) };
}

export function isKofiGoalSnapshot(value: unknown): value is KofiGoalSnapshot {
  if (!isObject(value)) return false;
  if (value.goalId !== KOFI_GOAL_ID) return false;
  if (
    typeof value.percentage !== 'number' ||
    !Number.isFinite(value.percentage) ||
    value.percentage < 0
  ) {
    return false;
  }
  if (value.title !== null && typeof value.title !== 'string') return false;
  if (value.target !== null) {
    if (
      !isObject(value.target) ||
      typeof value.target.amount !== 'number' ||
      !Number.isFinite(value.target.amount) ||
      value.target.amount <= 0 ||
      typeof value.target.symbol !== 'string' ||
      typeof value.target.text !== 'string'
    ) {
      return false;
    }
  }
  return (
    typeof value.updatedAt === 'string' &&
    Number.isFinite(Date.parse(value.updatedAt))
  );
}

export function clampPercentage(percentage: number): number {
  if (!Number.isFinite(percentage) || percentage <= 0) return 0;
  return Math.min(100, percentage);
}

export async function fetchKofiGoalSnapshot(
  fetchImpl: typeof fetch = fetch,
): Promise<KofiGoalSnapshot> {
  const response = await fetchImpl(KOFI_GOAL_URL, {
    headers: KOFI_GOAL_REQUEST_HEADERS,
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Ko-fi goal: HTTP ${response.status}`);

  const html = await response.text();
  const parsed = parseKofiGoalHtml(html);
  return {
    goalId: KOFI_GOAL_ID,
    ...parsed,
    updatedAt: new Date().toISOString(),
  };
}
