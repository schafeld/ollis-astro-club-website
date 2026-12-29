<script setup lang="ts">
import { newsPagePath } from '~~/lib/news';

defineProps<{
  currentPage: number;
  totalPages: number;
  locale: string;
}>();

const { t } = useI18n();

const linkClass =
  'wobbly-sm border-2 border-[var(--border-color)] px-4 py-2 font-body no-underline';
const idleClass = 'bg-[var(--background)] text-[var(--foreground)] hover:bg-[var(--muted)]';
const activeClass = 'bg-[var(--accent-blue)] text-[var(--background)]';
</script>

<template>
  <nav
    v-if="totalPages > 1"
    class="flex flex-wrap items-center justify-center gap-2"
    :aria-label="t('news.pagination')"
  >
    <NuxtLink
      v-if="currentPage > 1"
      :to="newsPagePath(locale, currentPage - 1)"
      rel="prev"
      aria-current-value="false"
      :class="[linkClass, idleClass]"
    >
      ← {{ t('news.previous') }}
    </NuxtLink>

    <NuxtLink
      v-for="page in totalPages"
      :key="page"
      :to="newsPagePath(locale, page)"
      :aria-label="t('news.pageOf', { page, total: totalPages })"
      :aria-current="page === currentPage ? 'page' : undefined"
      :class="[linkClass, page === currentPage ? activeClass : idleClass]"
    >
      {{ page }}
    </NuxtLink>

    <NuxtLink
      v-if="currentPage < totalPages"
      :to="newsPagePath(locale, currentPage + 1)"
      rel="next"
      aria-current-value="false"
      :class="[linkClass, idleClass]"
    >
      {{ t('news.next') }} →
    </NuxtLink>
  </nav>
</template>
