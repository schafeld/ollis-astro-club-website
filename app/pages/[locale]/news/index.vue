<script setup lang="ts">
import {
  NEWS_PAGE_SIZE,
  formatNewsDate,
  newsImageUrl,
  newsPagePath,
  newsPostPath,
  parseNewsPage,
  type NewsListPage,
} from '~~/lib/news';
import { sanityFetch } from '~~/lib/sanity/client';

// Treat every ?page=N as a page of its own, so the old list stays visible until the new one is loaded.
definePageMeta({ key: (route) => route.fullPath });

const supportedLocales = ['de', 'en'] as const;
type SupportedLocale = (typeof supportedLocales)[number];

const route = useRoute();
const routeLocale = computed(() =>
  typeof route.params.locale === 'string' ? route.params.locale : '',
);

if (!supportedLocales.includes(routeLocale.value as SupportedLocale)) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' });
}

const { t, locale } = useI18n();
locale.value = routeLocale.value;

const currentPage = computed(() => parseNewsPage(route.query.page));

const { data: news } = await useAsyncData(
  () => `news-${routeLocale.value}-${currentPage.value}`,
  () =>
    sanityFetch<NewsListPage>({
      queryId: 'newsList',
      params: {
        locale: routeLocale.value,
        page: String(currentPage.value),
      },
    }),
  {
    watch: [routeLocale, currentPage],
  },
);

const posts = computed(() => news.value?.posts ?? []);
const totalPages = computed(() =>
  Math.max(1, Math.ceil((news.value?.total ?? 0) / NEWS_PAGE_SIZE)),
);

// Past the end, e.g. an old bookmark: continue on the last page.
if (news.value && currentPage.value > totalPages.value) {
  await navigateTo(newsPagePath(routeLocale.value, totalPages.value), { replace: true });
}

// Nuxt does not scroll when only the query changes: start new pages at the top, and
// return to the previous position on back/forward.
const { isHydrating } = useNuxtApp();
const paginationFocusTarget = useState<string | null>('news-pagination-focus', () => null);
const resultsHeading = ref<HTMLElement | null>(null);

function rememberPaginationFocus(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }

  const link = (event.target as Element).closest('a');
  if (!link) return;

  const url = new URL(link.href);
  const target = `${url.pathname}${url.search}${url.hash}`;
  if (target !== route.fullPath) paginationFocusTarget.value = target;
}

onMounted(() => {
  if (!isHydrating) {
    window.scrollTo(window.history.state?.scroll ?? { left: 0, top: 0 });
  }
  if (paginationFocusTarget.value === route.fullPath) {
    resultsHeading.value?.focus({ preventScroll: true });
  }
  paginationFocusTarget.value = null;
});

useHead({
  htmlAttrs: {
    lang: routeLocale.value,
  },
  title: t('nav.news'),
});
</script>

<template>
  <div class="space-y-6">
    <h1 ref="resultsHeading" tabindex="-1" class="font-heading text-3xl font-bold text-[var(--foreground)]">{{ t('nav.news') }}</h1>

    <div v-if="posts.length > 0" class="grid gap-6 md:grid-cols-2">
      <NuxtLink
        v-for="post in posts"
        :key="post._id"
        :to="newsPostPath(routeLocale, post.slug.current)"
        class="wobbly-md flex flex-col gap-3 border-[3px] border-[var(--border-color)] bg-[var(--background)] p-5 no-underline shadow-[4px_4px_0px_0px_var(--shadow-color)] transition-transform hover:translate-x-[2px] hover:translate-y-[2px] hover:bg-[var(--muted)] hover:shadow-[2px_2px_0px_0px_var(--shadow-color)]"
      >
        <img
          v-if="newsImageUrl(post.image, 600, 340)"
          :src="newsImageUrl(post.image, 600, 340)"
          :alt="post.title || ''"
          width="600"
          height="340"
          class="wobbly w-full object-cover"
        />
        <h2 class="font-heading text-xl font-bold text-[var(--foreground)]">{{ post.title }}</h2>
        <span
          v-if="post.publishedAt"
          class="wobbly-sm inline-flex w-fit border-2 border-[var(--border-color)] bg-[var(--accent-blue)] px-3 py-1 font-body text-sm text-white"
        >
          {{ formatNewsDate(post.publishedAt, routeLocale) }}
        </span>
        <p v-if="post.excerpt" class="font-body text-sm text-[var(--foreground)] opacity-70">
          {{ post.excerpt }}
        </p>
      </NuxtLink>
    </div>

    <div
      v-else
      class="wobbly-md border-[3px] border-[var(--border-color)] bg-[var(--background)] p-5 shadow-[4px_4px_0px_0px_var(--shadow-color)]"
    >
      <p class="font-body text-lg text-[var(--foreground)] opacity-70">
        {{
          routeLocale === 'de'
            ? 'Hier erscheinen bald Neuigkeiten vom Astro Club! 🚀'
            : 'News from the Astro Club coming soon! 🚀'
        }}
      </p>
    </div>

    <NewsPagination
      :current-page="currentPage"
      :total-pages="totalPages"
      :locale="routeLocale"
      @click.capture="rememberPaginationFocus"
    />
  </div>
</template>
