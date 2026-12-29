<script setup lang="ts">
interface PrivacySection {
  heading: string;
  body: string;
}

const supportedLocales = ['de', 'en'] as const;
type SupportedLocale = (typeof supportedLocales)[number];

const route = useRoute();
const routeLocale = computed(() =>
  typeof route.params.locale === 'string' ? route.params.locale : '',
);

if (!supportedLocales.includes(routeLocale.value as SupportedLocale)) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' });
}

const { t, tm, locale } = useI18n();
locale.value = routeLocale.value;

const sections = computed(() => tm('privacy.sections') as PrivacySection[]);
const title = computed(() => t('privacy.title'));

useHead({
  htmlAttrs: {
    lang: routeLocale.value,
  },
  title,
});
</script>

<template>
  <div class="max-w-2xl">
    <h1 class="font-heading text-3xl font-bold text-[var(--foreground)] md:text-4xl">
      {{ title }}
    </h1>

    <section v-for="section in sections" :key="section.heading" class="mt-6">
      <h2 class="font-heading text-xl font-bold text-[var(--foreground)]">
        {{ section.heading }}
      </h2>
      <p class="mt-2 font-body text-[var(--foreground)]">
        {{ section.body }}
      </p>
    </section>
  </div>
</template>
