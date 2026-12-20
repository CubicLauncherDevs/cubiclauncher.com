export interface ThemeVersion {
  version: string;
  hash?: string;
  previewUrl: string | null;
  showcaseUrl: string | null;
  dirPath: string;
  date?: string | null;
  changelog?: string | null;
  files: { name: string; url: string }[];
  injectsCss: boolean;
  extends?: string | null;
  extendsTheme?: string | null;
}

export type ThemeVerification = "none" | "verified" | "official";

export interface ThemeSummary {
  id: string;
  slug: string;
  name: string;
  author: string;
  tags: string[];
  description?: string | null;
  verified?: boolean;
  /** Calculated locally from the author name; not persisted in themes.json */
  verification?: ThemeVerification;
  latestVersion: string;
  previewUrl: string | null;
  date?: string | null;
}

export type ThemePreview = Pick<ThemeSummary, "id" | "slug" | "name" | "author" | "previewUrl" | "verified">;

export interface Theme extends ThemeSummary {
  hash?: string;
  dirPath: string;
  versions: ThemeVersion[];
  extends?: string | null;
  extendsTheme?: string | null;
}

export interface ThemeJson {
  $schema?: string;
  name: string;
  author?: string;
  type?: "builtin" | "user";
  font?: string;
  bg_image?: string;
  bg_image_blur?: string;
  bg_image_opacity?: number;
  variables: Record<string, string>;
}

export interface ColorGroup {
  label: string;
  vars: { key: string; value: string }[];
}

export interface AuthorEntry {
  name: string;
  slug: string;
  count: number;
  themes: ThemeSummary[];
}

export interface SearchIndex {
  byWord: Map<string, Set<string>>;
  byId: Map<string, ThemeSummary>;
}

export interface ThemePackage {
  id: string;
  slug: string;
  name: string;
  author: string;
  description?: string | null;
  previewUrl: string;
  date?: string;
  themes: string[];
}

export interface ResolvedThemePackage extends ThemePackage {
  resolvedThemes: Theme[];
  missingThemes: string[];
}
