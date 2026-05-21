export class FetchError extends Error {
  constructor(
    message: string,
    public readonly kind: 'cors' | 'network' | 'not_found' | 'http_error' | 'bad_url'
  ) {
    super(message);
    this.name = 'FetchError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function normalizeURL(url: string): string {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new FetchError(`bad URL: ${url}`, 'bad_url');
  }

  if (u.hostname === 'github.com') {
    // /<owner>/<repo>/blob/<ref>/<path...>
    const m = u.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/);
    if (m) {
      const [, owner, repo, ref, path] = m;
      return `https://raw.githubusercontent.com/${owner}/${repo}/${ref}/${path}`;
    }
  }

  return url;
}

export async function fetchThemeFromURL(url: string): Promise<string> {
  const normalized = normalizeURL(url); // may throw FetchError('bad_url')

  let resp: Response;
  try {
    resp = await fetch(normalized);
  } catch (e) {
    const msg = (e as Error).message || '';
    if (
      msg.toLowerCase().includes('cors') ||
      msg.toLowerCase().includes('cross-origin')
    ) {
      throw new FetchError(
        `CORS blocked: ${normalized}. Copy the YAML content and paste it instead.`,
        'cors'
      );
    }
    throw new FetchError(`network error fetching ${normalized}: ${msg}`, 'network');
  }

  if (resp.status === 404) {
    throw new FetchError(`404 not found: ${normalized}`, 'not_found');
  }
  if (!resp.ok) {
    throw new FetchError(`HTTP ${resp.status} from ${normalized}`, 'http_error');
  }

  return await resp.text();
}
