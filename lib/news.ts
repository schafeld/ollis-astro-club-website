import type { SanityImageSource } from '@sanity/image-url';
import { urlFor } from './sanity/image';

export const NEWS_PAGE_SIZE = 6;

export interface NewsPreview {
  _id: string;
  title: string | null;
  slug: { current: string };
  publishedAt: string | null;
  image?: { asset?: { _ref: string } } | null;
}

export interface NewsListPost extends NewsPreview {
  excerpt: string | null;
}

export interface NewsArticlePost extends NewsListPost {
  body: Array<{ _key?: string; _type: string }> | null;
  author: string | null;
}

export interface NewsListPage {
  total: number;
  posts: NewsListPost[];
}

export interface HomepageNews {
  featured: NewsArticlePost | null;
  latest: NewsPreview[];
}

export function newsPostPath(locale: string, slug: string) {
  return `/${locale}/news/${slug}`;
}

export function newsPagePath(locale: string, page = 1) {
  return page > 1 ? `/${locale}/news?page=${page}` : `/${locale}/news`;
}

/** Reads the `?page=` query value; anything that is not a sensible page number means page 1. */
export function parseNewsPage(value: unknown) {
  return typeof value === 'string' && /^[1-9]\d{0,4}$/.test(value) ? Number(value) : 1;
}

/** The fixed time zone keeps the server-rendered date identical to the one in the browser. */
export function formatNewsDate(date: string, locale: string) {
  return new Date(date).toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-US', {
    timeZone: 'Europe/Berlin',
  });
}

export function newsImageUrl(image: NewsPreview['image'], width: number, height: number) {
  return image?.asset
    ? urlFor(image as SanityImageSource)?.width(width).height(height).url()
    : undefined;
}
