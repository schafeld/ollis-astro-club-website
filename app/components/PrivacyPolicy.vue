<script setup lang="ts">
interface PrivacySection {
  heading: string;
  body: string;
}

const props = defineProps<{
  locale: 'de' | 'en';
}>();

const { t, tm, rt, locale } = useI18n();
locale.value = props.locale;

const sections = computed(() =>
  (tm('privacy.sections') as PrivacySection[]).map((section) => ({
    heading: rt(section.heading),
    body: rt(section.body),
  })),
);
const title = computed(() => t('privacy.title'));

useHead({
  htmlAttrs: {
    lang: computed(() => props.locale),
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
