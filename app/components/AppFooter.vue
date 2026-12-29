<script setup lang="ts">
const route = useRoute();
const { t } = useI18n();
const { openBanner, showBanner } = useConsent();
const cookieSettingsButton = ref<HTMLButtonElement | null>(null);
let openedCookieSettings = false;

function openCookieSettings() {
  openedCookieSettings = true;
  openBanner();
}

watch(showBanner, (open) => {
  if (!open && openedCookieSettings) {
    openedCookieSettings = false;
    cookieSettingsButton.value?.focus();
  }
}, { flush: 'post' });

const year = new Date().getFullYear();
const currentLocale = computed(() => (typeof route.params.locale === 'string' ? route.params.locale : 'de'));
const privacyPath = computed(() =>
  currentLocale.value === 'en' ? `/${currentLocale.value}/privacy` : `/${currentLocale.value}/datenschutz`,
);
</script>

<template>
  <footer class="mt-12 border-t-[3px] border-dashed border-[var(--border-color)] px-4 py-6 text-center font-body text-sm text-[var(--foreground)] opacity-80">
    <p>{{ t('footer.copyright', { year }) }}</p>
    <p class="mt-1">
      {{ t('footer.madeBy') }} ·
      <a
        href="https://github.com/schafeld/ollis-astro-club-website"
        target="_blank"
        rel="noreferrer"
        class="text-[var(--accent-blue)] underline hover:text-[var(--accent)]"
      >
        {{ t('footer.openSource') }}
      </a>
      ·
      <NuxtLink
        :to="`/${currentLocale}/impressum`"
        class="text-[var(--accent-blue)] underline hover:text-[var(--accent)]"
      >
        {{ t('footer.impressum') }}
      </NuxtLink>
      ·
      <NuxtLink
        :to="privacyPath"
        class="text-[var(--accent-blue)] underline hover:text-[var(--accent)]"
      >
        {{ t('footer.privacy') }}
      </NuxtLink>
      ·
      <button
        ref="cookieSettingsButton"
        type="button"
        class="text-[var(--accent-blue)] underline hover:text-[var(--accent)]"
        @click="openCookieSettings"
      >
        {{ t('footer.cookies') }}
      </button>
    </p>
  </footer>
</template>