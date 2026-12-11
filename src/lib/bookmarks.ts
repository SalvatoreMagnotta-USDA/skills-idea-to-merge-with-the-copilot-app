export interface Bookmark {
  url: string;
  slug: string;
}

export function normalizeUrl(value: string): string {
  const input = value.trim();
  if (!input) {
    throw new Error('Enter a website URL to save.');
  }

  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(input);
  const hasHostPort = /^[^/?#:\s]+:\d+(?:[/?#]|$)/.test(input);
  const candidate = input.startsWith('//')
    ? `https:${input}`
    : hasScheme && !hasHostPort
      ? input
      : `https://${input}`;

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw new Error('Enter a valid website URL, such as example.com.');
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('Use an HTTP or HTTPS website URL.');
  }
  return url.href;
}

function isBookmark(value: unknown): value is Bookmark {
  return typeof value === 'object'
    && value !== null
    && 'url' in value
    && typeof value.url === 'string'
    && 'slug' in value
    && typeof value.slug === 'string'
    && /^mona-[0-9a-zA-Z]+$/.test(value.slug);
}

export function parseBookmarks(stored: string | null): {
  bookmarks: Bookmark[];
  recovered: boolean;
} {
  if (stored === null) {
    return { bookmarks: [], recovered: false };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    return { bookmarks: [], recovered: true };
  }
  if (!Array.isArray(parsed)) {
    return { bookmarks: [], recovered: true };
  }

  const bookmarks: Bookmark[] = [];
  const slugs = new Set<string>();
  let recovered = false;
  for (const entry of parsed) {
    if (!isBookmark(entry) || slugs.has(entry.slug)) {
      recovered = true;
      continue;
    }

    let url: string;
    try {
      url = normalizeUrl(entry.url);
    } catch {
      recovered = true;
      continue;
    }
    bookmarks.push({ url, slug: entry.slug });
    slugs.add(entry.slug);
    recovered ||= url !== entry.url;
  }
  return { bookmarks, recovered };
}

export function generateSlug(bookmarks: readonly Bookmark[]): string {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const existing = new Set(bookmarks.map((bookmark) => bookmark.slug));
  let counter = bookmarks.length + 1;
  let slug: string;
  do {
    let value = counter++;
    let encoded = '';
    do {
      encoded = alphabet[value % 62] + encoded;
      value = Math.floor(value / 62);
    } while (value > 0);
    slug = `mona-${encoded.padStart(4, '0')}`;
  } while (existing.has(slug));
  return slug;
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url} :: ${bookmark.slug}`;
}
