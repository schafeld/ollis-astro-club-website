<script setup lang="ts">
import type { NewsArticlePost } from '~~/lib/news';
import { sanityFetch } from '~~/lib/sanity/client';

const supportedLocales = ['de', 'en'] as const;
type SupportedLocale = (typeof supportedLocales)[number];

const route = useRoute();
const routeLocale = computed(() =>
  typeof route.params.locale === 'string' ? route.params.locale : '',
);
const routeSlug = computed(() => (typeof route.params.slug === 'string' ? route.params.slug : ''));

if (!supportedLocales.includes(routeLocale.value as SupportedLocale) || !routeSlug.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' });
}

const { t, locale } = useI18n();
locale.value = routeLocale.value;

const { data: post } = await useAsyncData(
  () => `news-post-${routeLocale.value}-${routeSlug.value}`,
  () =>
    sanityFetch<NewsArticlePost>({
      queryId: 'newsPost',
      params: { locale: routeLocale.value, slug: routeSlug.value },
    }),
  {
    watch: [routeLocale, routeSlug],
  },
);

if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' });
}

useHead({
  htmlAttrs: {
    lang: routeLocale.value,
  },
  title: post.value.title ?? t('nav.news'),
});
</script>

<template>
  <div class="space-y-6">
    <NuxtLink
      :to="`/${routeLocale}/news`"
      class="font-body text-[var(--accent-blue)] hover:underline"
    >
      ← {{ t('common.backHome') }}
    </NuxtLink>

    <NewsArticle v-if="post" :post="post" :locale="routeLocale" />
  </div>
</template>
