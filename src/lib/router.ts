export interface Route {
  view: 'gallery' | 'editor';
  themeId: string | null;
  importUrl: string | null;
}

export function parseHash(hash: string): Route {
  // strip leading #
  const h = hash.replace(/^#/, '');

  if (h === '' || h === '/') {
    return { view: 'gallery', themeId: null, importUrl: null };
  }

  // /editor/import?url=<encoded>
  const importMatch = h.match(/^\/editor\/import\?url=(.+)$/);
  if (importMatch) {
    return {
      view: 'editor',
      themeId: null,
      importUrl: decodeURIComponent(importMatch[1]),
    };
  }

  // /editor/<id> (including 'blank')
  const editorMatch = h.match(/^\/editor\/(.+)$/);
  if (editorMatch) {
    return { view: 'editor', themeId: editorMatch[1], importUrl: null };
  }

  // unknown → fallback to gallery
  return { view: 'gallery', themeId: null, importUrl: null };
}
