<script setup lang="ts">
import { newsImageUrl, newsPostPath, type NewsPreview } from '~~/lib/news';

defineProps<{
  posts: NewsPreview[];
  locale: string;
}>();
</script>

<template>
  <ul class="grid gap-3 md:grid-cols-2">
    <li v-for="post in posts" :key="post._id">
      <NuxtLink
        :to="newsPostPath(locale, post.slug.current)"
        class="wobbly-sm flex h-full items-center gap-4 border-2 border-[var(--border-color)] bg-[var(--background)] px-4 py-3 no-underline hover:bg-[var(--muted)]"
      >
        <!-- Decorative: the headline next to it says it all. Club logo if there is no cover image. -->
        <img
          :src="newsImageUrl(post.image, 112, 112) ?? '/logo-astro-club-300x300.png'"
          alt=""
          width="56"
          height="56"
          loading="lazy"
          class="h-14 w-14 shrink-0 rounded-full object-cover"
        />
        <span class="font-heading text-lg leading-snug font-bold text-[var(--foreground)]">
          {{ post.title }}
        </span>
      </NuxtLink>
    </li>
  </ul>
</template>
