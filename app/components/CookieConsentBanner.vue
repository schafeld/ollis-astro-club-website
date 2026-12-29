<script setup lang="ts">
const { t } = useI18n();
const route = useRoute();
const { showBanner, setConsent, decision } = useConsent();
const rejectButton = ref<HTMLButtonElement | null>(null);

watch(showBanner, (open) => {
  if (open) {
    rejectButton.value?.focus();
  }
}, { flush: 'post' });

const currentLocale = computed(() =>
  typeof route.params.locale === 'string' ? route.params.locale : 'de',
);

const privacyPath = computed(() =>
  currentLocale.value === 'en' ? `/${currentLocale.value}/privacy` : `/${currentLocale.value}/datenschutz`,
);

const buttonClass =
  'wobbly-sm border-2 border-[var(--border-color)] bg-[var(--background)] px-4 py-2 text-sm font-body text-[var(--foreground)] shadow-[var(--shadow-sketch)] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[var(--shadow-sketch-hover)]';
</script>

<template>
  <div
    v-if="showBanner"
    class="fixed inset-x-0 bottom-0 z-50 px-4 pb-4"
    role="dialog"
    aria-live="polite"
    :aria-label="t('consent.title')"
  >
    <div
      class="wobbly mx-auto max-w-5xl border-[3px] border-dashed border-[var(--border-color)] bg-[var(--background)] px-4 py-4 shadow-[var(--shadow-sketch-lg)]"
    >
      <p class="font-heading text-lg font-bold text-[var(--foreground)]">
        {{ t('consent.title') }}
      </p>
      <p class="mt-1 font-body text-sm text-[var(--foreground)]">
        {{ t('consent.text') }}
        <NuxtLink
          :to="privacyPath"
          class="text-[var(--accent-blue)] underline hover:text-[var(--accent)]"
        >
          {{ t('consent.privacyLink') }}
        </NuxtLink>.
      </p>
      <p v-if="decision" class="mt-1 font-body text-sm text-[var(--foreground)] opacity-70">
        {{ decision.analytics ? t('consent.currentAllowed') : t('consent.currentDenied') }}
      </p>
      <div class="mt-3 flex flex-wrap gap-3">
        <button ref="rejectButton" type="button" :class="buttonClass" @click="setConsent(false)">
          {{ t('consent.reject') }}
        </button>
        <button type="button" :class="buttonClass" @click="setConsent(true)">
          {{ t('consent.accept') }}
        </button>
      </div>
    </div>
  </div>
</template>
