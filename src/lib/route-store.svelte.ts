import { parseHash } from './router';

export const route = $state(
  typeof window !== 'undefined'
    ? parseHash(window.location.hash)
    : { view: 'gallery' as const, themeId: null, importUrl: null }
);

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    const newRoute = parseHash(window.location.hash);
    route.view = newRoute.view;
    route.themeId = newRoute.themeId;
    route.importUrl = newRoute.importUrl;
  });
}
