import { describe, it, expect } from 'vitest';
import { parseHash } from '../src/lib/router';

describe('parseHash', () => {
  it('empty hash → gallery', () => {
    expect(parseHash('')).toEqual({ view: 'gallery', themeId: null, importUrl: null });
  });

  it('"#" alone → gallery', () => {
    expect(parseHash('#')).toEqual({ view: 'gallery', themeId: null, importUrl: null });
  });

  it('"#/" → gallery', () => {
    expect(parseHash('#/')).toEqual({ view: 'gallery', themeId: null, importUrl: null });
  });

  it('"#/editor/sage-and-ink-light" → editor with themeId', () => {
    expect(parseHash('#/editor/sage-and-ink-light')).toEqual({
      view: 'editor',
      themeId: 'sage-and-ink-light',
      importUrl: null,
    });
  });

  it('"#/editor/blank" → editor blank', () => {
    expect(parseHash('#/editor/blank')).toEqual({
      view: 'editor',
      themeId: 'blank',
      importUrl: null,
    });
  });

  it('"#/editor/import?url=..." decodes URL', () => {
    const encoded = encodeURIComponent('https://github.com/foo/bar/blob/main/x.yaml');
    const result = parseHash(`#/editor/import?url=${encoded}`);
    expect(result).toEqual({
      view: 'editor',
      themeId: null,
      importUrl: 'https://github.com/foo/bar/blob/main/x.yaml',
    });
  });

  it('unknown route falls back to gallery', () => {
    expect(parseHash('#/nonsense')).toEqual({ view: 'gallery', themeId: null, importUrl: null });
  });
});
