import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { allThemes } from '$lib/server/theme-catalog';
import { buildAuthorIndex, slugify } from '$lib/utils/theme-search';
import { toThemeSummaries } from '$lib/utils/theme-summary';

export const prerender = true;

const authorEntries = buildAuthorIndex(toThemeSummaries(allThemes));

export const entries = () =>
  Array.from(authorEntries.values()).map((author) => ({ slug: author.slug }));

export const load: PageServerLoad = ({ params }) => {
  const author = authorEntries.get(params.slug);

  if (!author) {
    error(404, 'Author not found');
  }

  const fullThemes = allThemes.filter((theme) => slugify(theme.author) === params.slug);
  const activity = fullThemes.flatMap((theme) =>
    theme.versions.flatMap((version) =>
      version.date
        ? [{
            date: version.date,
            label: `${theme.name} · ${version.version}`,
            href: `/themes/${theme.slug}/${encodeURIComponent(version.version)}`,
          }]
        : []
    )
  );

  return {
    author,
    activity,
  };
};
