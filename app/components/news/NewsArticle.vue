<script setup lang="ts">
import PortableTextRenderer from '~~/app/components/sanity/PortableTextRenderer.vue';
import { formatNewsDate, newsImageUrl, type NewsArticlePost } from '~~/lib/news';

const props = withDefaults(
  defineProps<{
    post: NewsArticlePost;
    locale: string;
    headingTag?: 'h1' | 'h2';
    /** Small badge above the headline, e.g. "Top story" */
    label?: string;
    /** Links the headline to the article page */
    to?: string;
  }>(),
  {
    headingTag: 'h1',
    label: undefined,
    to: undefined,
  },
);

const imageUrl = computed(() => newsImageUrl(props.post.image, 800, 450));
</script>

<template>
  <article
    class="wobbly-md border-[3px] border-[var(--border-color)] bg-[var(--background)] p-5 shadow-[4px_4px_0px_0px_var(--shadow-color)]"
  >
    <img
      v-if="imageUrl"
      :src="imageUrl"
      :alt="post.title || ''"
      width="800"
      height="450"
      class="wobbly mb-4 w-full object-cover"
    />

    <span
      v-if="label"
      class="wobbly-sm mb-2 inline-flex border-2 border-[var(--border-color)] bg-[var(--muted)] px-3 py-1 font-body text-sm text-[var(--foreground)]"
    >
      ⭐ {{ label }}
    </span>

    <component
      :is="headingTag"
      class="font-heading text-3xl font-bold text-[var(--foreground)]"
    >
      <NuxtLink v-if="to" :to="to" class="hover:underline">{{ post.title }}</NuxtLink>
      <template v-else>{{ post.title }}</template>
    </component>

    <p v-if="post.excerpt" class="mt-3 font-body text-base text-[var(--foreground)] opacity-80">
      {{ post.excerpt }}
    </p>

    <div class="mt-4 flex flex-wrap items-center gap-2">
      <span
        v-if="post.publishedAt"
        class="wobbly-sm inline-flex border-2 border-[var(--border-color)] bg-[var(--accent-blue)] px-3 py-1 font-body text-sm text-[var(--background)]"
      >
        {{ formatNewsDate(post.publishedAt, locale) }}
      </span>
      <span
        v-if="post.author"
        class="wobbly-sm inline-flex border-2 border-[var(--border-color)] bg-[var(--muted)] px-3 py-1 font-body text-sm text-[var(--foreground)]"
      >
        {{ post.author }}
      </span>
    </div>

    <PortableTextRenderer v-if="post.body" :value="post.body" class-name="mt-6" />
  </article>
</template>
