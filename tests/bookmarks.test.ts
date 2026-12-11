import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  formatBookmark,
  generateSlug,
  normalizeUrl,
  parseBookmarks,
} from '../src/lib/bookmarks.ts';

describe('URL normalization', () => {
  it('saves URLs with and without https:// identically', () => {
    assert.equal(normalizeUrl('https://www.example.com'), normalizeUrl('www.example.com'));
    assert.equal(normalizeUrl('  www.example.com/path?q=1#notes  '), 'https://www.example.com/path?q=1#notes');
    assert.equal(normalizeUrl('//example.com'), 'https://example.com/');
  });

  it('preserves explicit HTTP and supports hostnames with ports', () => {
    assert.equal(normalizeUrl('http://example.com/path'), 'http://example.com/path');
    assert.equal(normalizeUrl('localhost:4321/notes'), 'https://localhost:4321/notes');
    assert.equal(normalizeUrl('example.com:8080'), 'https://example.com:8080/');
  });

  it('rejects empty, invalid, and unsafe URLs', () => {
    for (const value of ['', '  ', 'not a url', 'https://', 'javascript:alert(1)', 'data:text/html,test', 'ftp://example.com']) {
      assert.throws(() => normalizeUrl(value));
    }
  });
});

describe('untrusted mona-bookmarks storage', () => {
  it('loads missing storage and an empty array', () => {
    for (const value of [null, '[]']) {
      assert.deepEqual(parseBookmarks(value), { bookmarks: [], recovered: false });
    }
  });

  it('recovers from empty, corrupted, legacy, and non-array values', () => {
    for (const value of ['', '{broken', '["https://example.com"]', '{"url":"https://example.com","slug":"mona-old1"}', 'null', 'true', '42', '"legacy"']) {
      assert.deepEqual(parseBookmarks(value), { bookmarks: [], recovered: true });
    }
  });

  it('drops malformed entries, unsafe URLs, and duplicate slugs while preserving valid bookmarks', () => {
    const valid = { url: 'https://example.com/', slug: 'mona-7fk2' };
    const stored = JSON.stringify([
      null, [], {}, 42,
      { url: 123, slug: 'mona-test' },
      { url: 'https://example.com', slug: 123 },
      { url: 'https://example.com', slug: '<script>' },
      { url: 'javascript:alert(1)', slug: 'mona-bad1' },
      { url: 'not a url', slug: 'mona-bad2' },
      valid,
      { url: 'https://other.example/', slug: valid.slug },
      { url: 'www.example.org', slug: 'mona-next', extra: 'discard this' },
    ]);
    assert.deepEqual(parseBookmarks(stored), {
      bookmarks: [valid, { url: 'https://www.example.org/', slug: 'mona-next' }],
      recovered: true,
    });
  });

  it('round-trips saved bookmarks without reporting recovery', () => {
    const bookmarks = [{ url: normalizeUrl('example.com'), slug: generateSlug([]) }];
    assert.deepEqual(parseBookmarks(JSON.stringify(bookmarks)), { bookmarks, recovered: false });
  });
});

describe('bookmark slugs and display', () => {
  it('generates short base62 slugs without colliding with saved slugs', () => {
    assert.equal(generateSlug([]), 'mona-0001');
    assert.equal(generateSlug([{ url: 'https://example.com/', slug: 'mona-0002' }]), 'mona-0003');
    const bookmarks = Array.from({ length: 62 }, (_, index) => ({
      url: 'https://example.com/',
      slug: `mona-${index.toString(36)}`,
    }));
    assert.equal(generateSlug(bookmarks.slice(0, 35)), 'mona-000A');
    assert.equal(generateSlug(bookmarks), 'mona-0011');
  });

  it('formats the URL and slug with exactly " :: " between them', () => {
    assert.equal(
      formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
      'https://www.example.com :: mona-7fk2',
    );
  });
});
