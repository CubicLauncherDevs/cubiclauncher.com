import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_ORIGIN } from '../src/lib/utils/site.js';
import { SECURITY_ARTICLES } from '../src/lib/data/security.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '..', 'src', 'lib', 'data');
const STATIC_DIR = join(__dirname, '..', 'static');

const THEMES_URL = 'https://raw.githubusercontent.com/CubicLauncherDevs/Themes/master/themes.json';
const PACKAGES_URL = 'https://raw.githubusercontent.com/CubicLauncherDevs/Themes/master/packages.json';

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

function slugify(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-+/g, '-');
}

function formatDate(date) {
  if (!date) return undefined;
  try {
    return new Date(date).toISOString();
  } catch {
    return undefined;
  }
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function deriveFileUrl(files, baseName) {
  if (!Array.isArray(files)) return null;
  const match = files.find((file) => {
    if (!file || typeof file.name !== 'string') return false;
    // Skip files inside subfolders to avoid false positives (e.g. icons/preview.png).
    if (file.name.includes('/')) return false;
    const stem = file.name.replace(/\.[^/.]+$/, '').toLowerCase();
    return stem === baseName.toLowerCase();
  });
  return match?.url || null;
}

export function patchThemeUrls(theme) {
  const versions = theme.versions.map((version) => ({
    ...version,
    previewUrl: version.previewUrl || deriveFileUrl(version.files, 'preview'),
    showcaseUrl: version.showcaseUrl || deriveFileUrl(version.files, 'showcase'),
  }));

  const latestVersion = versions.find((v) => v.version === theme.latestVersion) || versions[0];

  return {
    ...theme,
    versions,
    previewUrl: theme.previewUrl || latestVersion?.previewUrl || null,
  };
}

export function toThemeSummary(theme) {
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

function buildAuthorIndex(themes) {
  const authors = new Map();
  for (const theme of themes) {
    const slug = slugify(theme.author);
    const existing = authors.get(slug);
    if (existing) {
      existing.count += 1;
      existing.themes.push(theme);
    } else {
      authors.set(slug, {
        name: theme.author,
        slug,
        count: 1,
        themes: [theme]
      });
    }
  }
  return authors;
}

function buildSitemap(themes, packages) {
  const authors = buildAuthorIndex(themes);

  const entries = [
    { loc: '/', priority: 1.0, changefreq: 'weekly' },
    { loc: '/themes', priority: 0.9, changefreq: 'daily' },
    { loc: '/install', priority: 0.8, changefreq: 'weekly' },
    { loc: '/changelogs', priority: 0.8, changefreq: 'weekly' },
    { loc: '/about', priority: 0.7, changefreq: 'monthly' },
    { loc: '/security', priority: 0.6, changefreq: 'monthly' },
    { loc: '/donate', priority: 0.5, changefreq: 'monthly' }
  ];

  for (const article of SECURITY_ARTICLES) {
    entries.push({
      loc: `/security/${article.slug}`,
      priority: 0.6,
      changefreq: 'monthly'
    });
  }

  for (const theme of themes) {
    entries.push({
      loc: `/themes/${theme.slug}`,
      lastmod: formatDate(theme.date),
      priority: 0.8,
      changefreq: 'weekly'
    });

    for (const version of theme.versions) {
      entries.push({
        loc: `/themes/${theme.slug}/${version.version}`,
        lastmod: formatDate(version.date),
        priority: 0.6,
        changefreq: 'weekly'
      });
    }
  }

  for (const author of authors.values()) {
    entries.push({
      loc: `/themes/author/${author.slug}`,
      lastmod: formatDate(author.themes[0]?.date),
      priority: 0.7,
      changefreq: 'weekly'
    });
  }

  for (const pkg of packages) {
    entries.push({
      loc: `/themes/packs/${pkg.slug}`,
      lastmod: formatDate(pkg.date),
      priority: 0.7,
      changefreq: 'weekly'
    });
  }

  const urlBlocks = entries
    .map((entry) => {
      const lastmod = entry.lastmod ? `    <lastmod>${entry.lastmod}</lastmod>\n` : '';
      return `  <url>\n    <loc>${escapeXml(SITE_ORIGIN + entry.loc)}</loc>\n${lastmod}    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority.toFixed(1)}</priority>\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlBlocks}\n</urlset>`;
}

async function main() {
  mkdirSync(DATA_DIR, { recursive: true });

  console.log('Fetching themes.json...');
  const rawThemes = await fetchJson(THEMES_URL);
  const themes = rawThemes.map(patchThemeUrls);
  writeFileSync(join(DATA_DIR, 'themes.json'), JSON.stringify(themes, null, 2));
  const themeSummaries = themes.map(toThemeSummary);
  writeFileSync(join(DATA_DIR, 'themes-index.json'), JSON.stringify(themeSummaries, null, 2));
  console.log(`Saved ${themes.length} themes and ${themeSummaries.length} theme summaries.`);

  console.log('Fetching packages.json...');
  const packages = await fetchJson(PACKAGES_URL);
  writeFileSync(join(DATA_DIR, 'packages.json'), JSON.stringify(packages, null, 2));
  console.log(`Saved ${packages.length} packages.`);

  console.log('Generating sitemap.xml...');
  const sitemap = buildSitemap(themes, packages);
  writeFileSync(join(STATIC_DIR, 'sitemap.xml'), sitemap);
  console.log(`Generated sitemap with ${sitemap.match(/<url>/g)?.length ?? 0} URLs.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
