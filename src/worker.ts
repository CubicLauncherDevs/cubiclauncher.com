import {
  KOFI_GOAL_API_PATH,
  fetchKofiGoalSnapshot,
  isKofiGoalSnapshot,
  type KofiGoalSnapshot,
} from './lib/utils/kofi-goal';
import kofiGoalSnapshot from './lib/data/kofi-goal.json';

const CACHE_TTL_SECONDS = 300;
const CACHE_STALE_SECONDS = 3600;

interface Env {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

function jsonResponse(
  data: KofiGoalSnapshot | { error: string },
  init: ResponseInit = {},
): Response {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...init.headers,
    },
  });
}

async function handleGoalRequest(
  request: Request,
  ctx: ExecutionContext,
): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { Allow: 'GET, HEAD' },
    });
  }

  const cache = (caches as unknown as { default: Cache }).default;
  const cacheKey = new Request(new URL(KOFI_GOAL_API_PATH, request.url).toString(), {
    method: 'GET',
  });
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  try {
    const goal = await fetchKofiGoalSnapshot();
    const response = jsonResponse(goal, {
      headers: {
        'Cache-Control': `public, max-age=${CACHE_TTL_SECONDS}, stale-while-revalidate=${CACHE_STALE_SECONDS}`,
        'X-Kofi-Goal-Source': 'live',
      },
    });
    ctx.waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  } catch {
    if (isKofiGoalSnapshot(kofiGoalSnapshot)) {
      return jsonResponse(kofiGoalSnapshot, {
        headers: {
          'Cache-Control': 'public, max-age=60',
          'X-Kofi-Goal-Source': 'snapshot',
        },
      });
    }
    return jsonResponse(
      { error: 'Ko-fi goal unavailable' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === KOFI_GOAL_API_PATH) {
      return handleGoalRequest(request, ctx);
    }
    return env.ASSETS.fetch(request);
  },
};
