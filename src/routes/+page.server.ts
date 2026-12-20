import type { PageServerLoad } from './$types';
import themesData from '$lib/data/themes-index.json';
import type { ThemePreview, ThemeSummary } from '$lib/types/theme';

const FEATURED_POOL_SIZE = 18;

export const load: PageServerLoad = () => {
  const pool = [...(themesData as ThemeSummary[])];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const featuredThemes: ThemePreview[] = pool.slice(0, FEATURED_POOL_SIZE).map((theme) => ({
    id: theme.id,
    slug: theme.slug,
    name: theme.name,
    author: theme.author,
    previewUrl: theme.previewUrl,
    verified: theme.verified,
  }));

  return { featuredThemes };
};
