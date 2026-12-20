import type { PageServerLoad } from './$types';
import type { Theme } from '$lib/types/theme';
import { error } from '@sveltejs/kit';
import {
  allThemes,
  findThemeBySlug,
  getBaseThemes,
} from '$lib/server/theme-catalog';
import { getThemeInheritance } from '$lib/utils/theme-inheritance';

export const prerender = true;

export const entries = () => {
  const entries: { slug: string; version: string }[] = [];

  for (const theme of allThemes) {
    for (const version of theme.versions) {
      entries.push({ slug: theme.slug, version: version.version });
    }
  }

  return entries;
};

export const load: PageServerLoad = ({ params }) => {
  const theme = findThemeBySlug(params.slug);

  if (!theme) {
    error(404, 'Theme not found');
  }

  const version = theme.versions.find((v) => v.version === params.version);

  if (!version) {
    error(404, 'Version not found');
  }

  return {
    theme,
    version,
    inheritance: getThemeInheritance(version, getBaseThemes(theme, [version])),
  };
};
