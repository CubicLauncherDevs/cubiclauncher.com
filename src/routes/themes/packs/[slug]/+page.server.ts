import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { allThemes, allPackages } from '$lib/server/theme-catalog';
import { resolvePackage } from '$lib/utils/theme-packages';

export const prerender = true;

export const entries = () => allPackages.map((pkg) => ({ slug: pkg.slug }));

export const load: PageServerLoad = ({ params }) => {
  const pkg = allPackages.find((p) => p.slug === params.slug);

  if (!pkg) {
    error(404, 'Package not found');
  }

  return {
    resolved: resolvePackage(pkg, allThemes)
  };
};
