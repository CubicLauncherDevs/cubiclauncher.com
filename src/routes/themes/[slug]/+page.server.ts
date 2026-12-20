import type { PageServerLoad } from './$types';
import type { Theme } from '$lib/types/theme';
import { error } from '@sveltejs/kit';
import {
  allThemes,
  findThemeBySlug,
  getBaseThemes,
  getRelatedThemeSummaries,
} from '$lib/server/theme-catalog';
import { slugify, compareVersionsDesc } from '$lib/utils/theme-search';

export const prerender = true;

export const entries = () => allThemes.map((theme) => ({ slug: theme.slug }));

function getSortedVersions(theme: Theme) {
  return [...theme.versions].sort((a, b) => compareVersionsDesc(a.version, b.version));
}

export const load: PageServerLoad = ({ params }) => {
  const theme = findThemeBySlug(params.slug);

  if (!theme) {
    error(404, 'Theme not found');
  }

  return {
    theme,
    relatedThemes: getRelatedThemeSummaries(theme, 4),
    sortedVersions: getSortedVersions(theme),
    baseThemes: getBaseThemes(theme),
    authorUrl: `/themes/author/${slugify(theme.author)}`
  };
};
