import themesData from '$lib/data/themes.json';
import packagesData from '$lib/data/packages.json';
import type { Theme, ThemePackage, ThemeSummary } from '$lib/types/theme';
import { toThemeSummary } from '$lib/utils/theme-summary';
import { findThemeByCatalogId } from '$lib/utils/theme-inheritance';

export const allThemes = themesData as Theme[];
export const allPackages = packagesData as ThemePackage[];

export function findThemeBySlug(slug: string): Theme | null {
  return allThemes.find((theme) => theme.slug === slug) ?? null;
}

export function getRelatedThemeSummaries(theme: Theme, limit = 4): ThemeSummary[] {
  return allThemes
    .filter((candidate) => candidate.author === theme.author && candidate.slug !== theme.slug)
    .slice(0, limit)
    .map(toThemeSummary);
}

export function getBaseThemes(theme: Theme, versions: Theme['versions'] = theme.versions): Theme[] {
  const refs = new Set<string>();
  for (const version of versions) {
    if (typeof version.extendsTheme === 'string') {
      const id = version.extendsTheme.trim();
      if (id) refs.add(id);
    }
  }

  const result: Theme[] = [];
  const seen = new Set<string>();
  for (const ref of refs) {
    const base = findThemeByCatalogId(allThemes, ref);
    if (base && !seen.has(base.id)) {
      seen.add(base.id);
      result.push(base);
    }
  }
  return result;
}
