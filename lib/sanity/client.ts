import { createClient, type QueryParams } from '@sanity/client';
import { NEWS_PAGE_SIZE, parseNewsPage } from '../news';
import { getSanityEnv } from './env';
import { SANITY_QUERIES, type SanityQueryId } from './queries';

export async function fetchFromSanity<T>(query: string, params: QueryParams = {}) {
  const { apiVersion, dataset, isSanityConfigured, projectId } = getSanityEnv();

  if (!isSanityConfigured) {
    return null;
  }

  const client = createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: false,
  });

  if (query === SANITY_QUERIES.newsList) {
    const page = parseNewsPage(params.page);
    params = {
      ...params,
      start: (page - 1) * NEWS_PAGE_SIZE,
      end: page * NEWS_PAGE_SIZE,
    };
  }

  return client.fetch<T>(query, params);
}

export async function sanityFetch<T>({
  queryId,
  params = {},
}: {
  queryId: SanityQueryId;
  params?: QueryParams;
}) {
  if (import.meta.client) {
    return $fetch<T | null>('/api/sanity/query', {
      method: 'POST',
      body: {
        queryId,
        params,
      },
    });
  }

  return fetchFromSanity<T>(SANITY_QUERIES[queryId], params);
}