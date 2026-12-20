import type { Theme, ThemeSummary, ThemeVerification } from "$lib/types/theme";

/** Official author name that grants "golden" verification */
export const OFFICIAL_AUTHOR = "CubicLauncher";

/** Calculate the verification level for a theme based on its author.
 *  This is computed locally so the external themes.json repo doesn't need changes. */
export function getThemeVerification(theme: { author: string; verified?: boolean }): ThemeVerification {
  if (theme.author === OFFICIAL_AUTHOR) return "official";
  return theme.verified ? "verified" : "none";
}

export function toThemeSummary(theme: Theme | ThemeSummary): ThemeSummary {
  return {
    id: theme.id,
    slug: theme.slug,
    name: theme.name,
    author: theme.author,
    tags: theme.tags ?? [],
    description: theme.description ?? null,
    verified: theme.verified,
    latestVersion: theme.latestVersion,
    previewUrl: theme.previewUrl ?? null,
    date: theme.date ?? null,
  };
}

export function toThemeSummaries(themes: (Theme | ThemeSummary)[]): ThemeSummary[] {
  return themes.map(toThemeSummary);
}
