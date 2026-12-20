import type { PageLoad } from './$types';
import type { ThemeSummary, ThemePackage } from '$lib/types/theme';
import themesData from '$lib/data/themes-index.json';
import packagesData from '$lib/data/packages.json';

export const prerender = true;

export const load: PageLoad = () => {
  const themes = themesData as ThemeSummary[];
  const packages = packagesData as ThemePackage[];

  return {
    themes,
    packages
  };
};
