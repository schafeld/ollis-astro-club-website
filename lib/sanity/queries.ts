const HOMEPAGE_QUERY = `
  *[_type == "homepage"][0]{
    "title": title[$locale],
    "subtitle": subtitle[$locale],
    "description": description[$locale]
  }
`;

// Newest first; `_id` breaks ties so that pagination stays stable.
const NEWS_ORDER = 'order(publishedAt desc, _id desc)';

// Text is served in the requested language; German only fills in for a missing translation.
const NEWS_PREVIEW_FIELDS = `
  _id,
  "title": select(
    defined(title[$locale]) && title[$locale] != "" => title[$locale],
    defined(title.de) && title.de != "" => title.de,
    slug.current
  ),
  slug,
  publishedAt,
  image
`;

const NEWS_ARTICLE_FIELDS = `
  ${NEWS_PREVIEW_FIELDS},
  "excerpt": coalesce(excerpt[$locale], excerpt.de),
  "body": coalesce(body[$locale], body.de),
  author
`;

/**
 * Homepage news. `featured` is the latest article ticked as "Featured on homepage" in
 * the Studio, or simply the newest article if none is ticked. `latest` holds one article
 * more than the homepage shows, because the featured one may be among them.
 */
const HOMEPAGE_NEWS_QUERY = `{
  "featured": coalesce(
    *[_type == "newsPost" && defined(slug.current) && featured == true] | ${NEWS_ORDER}[0],
    *[_type == "newsPost" && defined(slug.current)] | ${NEWS_ORDER}[0]
  ){${NEWS_ARTICLE_FIELDS}},
  "latest": *[_type == "newsPost" && defined(slug.current)] | ${NEWS_ORDER}[0...5]{${NEWS_PREVIEW_FIELDS}}
}`;

const NEWS_LIST_QUERY = `{
  "total": count(*[_type == "newsPost" && defined(slug.current)]),
  "posts": *[_type == "newsPost" && defined(slug.current)] | ${NEWS_ORDER}[$start...$end]{
    ${NEWS_PREVIEW_FIELDS},
    "excerpt": coalesce(excerpt[$locale], excerpt.de)
  }
}`;

const NEWS_POST_QUERY = `
  *[_type == "newsPost" && slug.current == $slug][0]{${NEWS_ARTICLE_FIELDS}}
`;

const LINKS_QUERY = `
  *[_type == "link"] | order(sortOrder asc, title.de asc){
    _id,
    "title": title[$locale],
    url,
    "description": description[$locale],
    category,
    emoji
  }
`;

const IMPRESSUM_QUERY = `
  *[_type == "impressum"][0]{
    "title": title[$locale],
    "body": body[$locale]
  }
`;

/**
 * Allowlist of the only GROQ queries that may be executed on behalf of a client.
 * The public-facing `/api/sanity/query` endpoint and `sanityFetch` accept a
 * `queryId` from this map rather than a raw query string, so visitors can only
 * run queries we have explicitly shipped — not arbitrary GROQ against the dataset.
 */
export const SANITY_QUERIES = {
  homepage: HOMEPAGE_QUERY,
  homepageNews: HOMEPAGE_NEWS_QUERY,
  newsList: NEWS_LIST_QUERY,
  newsPost: NEWS_POST_QUERY,
  links: LINKS_QUERY,
  impressum: IMPRESSUM_QUERY,
} as const;

export type SanityQueryId = keyof typeof SANITY_QUERIES;