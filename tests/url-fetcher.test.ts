import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { normalizeURL, fetchThemeFromURL, FetchError } from '../src/lib/url-fetcher';

describe('normalizeURL', () => {
  it('converts GitHub blob URL to raw', () => {
    const result = normalizeURL(
      'https://github.com/warpdotdev/themes/blob/main/standard/argonaut.yaml'
    );
    expect(result).toBe(
      'https://raw.githubusercontent.com/warpdotdev/themes/main/standard/argonaut.yaml'
    );
  });

  it('leaves raw.githubusercontent URL alone', () => {
    const url = 'https://raw.githubusercontent.com/foo/bar/main/x.yaml';
    expect(normalizeURL(url)).toBe(url);
  });

  it('leaves arbitrary URL alone', () => {
    const url = 'https://example.com/themes/dark.yaml';
    expect(normalizeURL(url)).toBe(url);
  });

  it('throws on bad URL', () => {
    expect(() => normalizeURL('not a url')).toThrow(FetchError);
  });

  it('throws FetchError with kind bad_url on invalid URL', () => {
    try {
      normalizeURL('not a url');
    } catch (e) {
      expect(e).toBeInstanceOf(FetchError);
      expect((e as FetchError).kind).toBe('bad_url');
    }
  });
});

describe('fetchThemeFromURL', () => {
  let originalFetch: typeof fetch;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('returns text on 200', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => 'theme content',
    } as Response);

    const result = await fetchThemeFromURL(
      'https://raw.githubusercontent.com/foo/bar/main/x.yaml'
    );
    expect(result).toBe('theme content');
  });

  it('throws not_found on 404', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
    } as Response);

    await expect(
      fetchThemeFromURL('https://raw.githubusercontent.com/foo/bar/main/x.yaml')
    ).rejects.toThrow(/404/);
  });

  it('throws not_found FetchError with correct kind on 404', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
    } as Response);

    try {
      await fetchThemeFromURL('https://raw.githubusercontent.com/foo/bar/main/x.yaml');
    } catch (e) {
      expect(e).toBeInstanceOf(FetchError);
      expect((e as FetchError).kind).toBe('not_found');
    }
  });

  it('throws http_error on non-ok non-404 status', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
    } as Response);

    await expect(
      fetchThemeFromURL('https://raw.githubusercontent.com/foo/bar/main/x.yaml')
    ).rejects.toMatchObject({ kind: 'http_error' });
  });

  it('throws cors on TypeError with cors message', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('CORS preflight blocked'));

    await expect(fetchThemeFromURL('https://example.com/x.yaml')).rejects.toMatchObject({
      kind: 'cors',
    });
  });

  it('throws network on other TypeError', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));

    // "Failed to fetch" does not contain 'cors' so it falls through to network
    await expect(fetchThemeFromURL('https://example.com/x.yaml')).rejects.toMatchObject({
      kind: 'network',
    });
  });

  it('normalizes GitHub blob URLs before fetching', async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValue({ ok: true, status: 200, text: async () => 'x' } as Response);
    globalThis.fetch = mockFetch;

    await fetchThemeFromURL('https://github.com/foo/bar/blob/main/x.yaml');
    expect(mockFetch).toHaveBeenCalledWith(
      'https://raw.githubusercontent.com/foo/bar/main/x.yaml'
    );
  });

  it('throws bad_url FetchError for invalid URL', async () => {
    await expect(fetchThemeFromURL('not a url')).rejects.toMatchObject({ kind: 'bad_url' });
  });
});
