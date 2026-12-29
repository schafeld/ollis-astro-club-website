<script setup lang="ts">
const supportedLocales = ['de', 'en'] as const;
type SupportedLocale = (typeof supportedLocales)[number];

const route = useRoute();
const colorMode = useColorMode();
const { t } = useI18n();

const currentLocale = computed<SupportedLocale>(() => {
  const value = route.params.locale;
  return typeof value === 'string' && supportedLocales.includes(value as SupportedLocale)
    ? (value as SupportedLocale)
    : 'de';
});

const navItems = computed(() => [
  { href: `/${currentLocale.value}`, label: t('nav.home') },
  { href: `/${currentLocale.value}/news`, label: t('nav.news') },
  { href: `/${currentLocale.value}/info`, label: t('nav.info') },
  { href: `/${currentLocale.value}/games`, label: t('nav.games') },
  { href: `/${currentLocale.value}/fun`, label: t('nav.fun') },
]);

function switchLocalePath(targetLocale: SupportedLocale) {
  const segments = route.path.split('/').filter(Boolean);

  if (segments.length === 0) {
    return `/${targetLocale}`;
  }

  if (supportedLocales.includes(segments[0] as SupportedLocale)) {
    segments[0] = targetLocale;
    // Privacy policy uses a localized slug: /de/datenschutz vs. /en/privacy
    const slugAliases: Record<string, string> = {
      datenschutz: 'privacy',
      privacy: 'datenschutz',
    };
    if (segments[1] && slugAliases[segments[1]]) {
      segments[1] = slugAliases[segments[1]];
    }
  } else {
    segments.unshift(targetLocale);
  }

  // Keep the query, e.g. the page number of the news list
  return { path: `/${segments.join('/')}`, query: route.query };
}

function toggleTheme() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark';
}

const languageButtonLabel = computed(() => t('common.language'));
const themeButtonLabel = computed(() =>
  colorMode.value === 'dark' ? t('common.lightMode') : t('common.darkMode'),
);
</script>

<template>
  <header class="wobbly-md border-b-[3px] border-[var(--border-color)] bg-[var(--background)] px-4 py-3 shadow-[0_4px_0px_0px_var(--shadow-color)]">
    <div class="mx-auto flex max-w-5xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <NuxtLink :to="`/${currentLocale}`" class="flex items-center gap-3 no-underline">
        <img
          src="/logo-astro-club-300x300.png"
          alt="Ollis Astro Club logo"
          width="48"
          height="48"
          class="rounded-full"
        />
        <span class="brand-name font-heading text-xl font-bold text-[var(--foreground)]">
          Ollis Astro Club
        </span>
      </NuxtLink>

      <div class="flex flex-col gap-3 md:items-end">
        <nav class="flex flex-wrap items-center gap-2" aria-label="Main navigation">
          <NuxtLink
            v-for="item in navItems"
            :key="item.href"
            :to="item.href"
            class="wobbly-sm px-3 py-1.5 font-body text-[var(--foreground)] no-underline transition-all hover:bg-[var(--muted)]"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>

        <div class="flex items-center gap-2 self-start md:self-auto">
          <NuxtLink
            :to="switchLocalePath(currentLocale === 'de' ? 'en' : 'de')"
            class="wobbly-sm border-2 border-[var(--border-color)] bg-[var(--background)] px-3 py-1.5 text-sm font-body text-[var(--foreground)] no-underline shadow-[var(--shadow-sketch)] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[var(--shadow-sketch-hover)]"
            :aria-label="languageButtonLabel"
            :title="languageButtonLabel"
          >
            <span class="flex items-center gap-1.5">
              <svg
                v-if="currentLocale === 'de'"
                viewBox="0 0 48 30"
                class="h-3.5 w-4 shrink-0"
                aria-hidden="true"
              >
                <clipPath id="flag-uk-clip"><rect width="48" height="30" rx="4" /></clipPath>
                <g clip-path="url(#flag-uk-clip)">
                  <rect width="48" height="30" fill="#012169" />
                  <path d="M0 0 48 30M48 0 0 30" stroke="#fff" stroke-width="6" />
                  <path d="M0 0 48 30M48 0 0 30" stroke="#C8102E" stroke-width="2.4" />
                  <path d="M24 0v30M0 15h48" stroke="#fff" stroke-width="10" />
                  <path d="M24 0v30M0 15h48" stroke="#C8102E" stroke-width="6" />
                </g>
              </svg>
              <svg
                v-else
                viewBox="0 0 48 30"
                class="h-3.5 w-4 shrink-0"
                aria-hidden="true"
              >
                <clipPath id="flag-de-clip"><rect width="48" height="30" rx="4" /></clipPath>
                <g clip-path="url(#flag-de-clip)">
                  <rect width="48" height="10" fill="#000" />
                  <rect y="10" width="48" height="10" fill="#DD0000" />
                  <rect y="20" width="48" height="10" fill="#FFCE00" />
                </g>
              </svg>
              {{ currentLocale === 'de' ? 'EN' : 'DE' }}
            </span>
          </NuxtLink>
          <button
            type="button"
            class="wobbly-sm border-2 border-[var(--border-color)] bg-[var(--background)] px-3 py-1.5 text-sm font-body text-[var(--foreground)] shadow-[var(--shadow-sketch)] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[var(--shadow-sketch-hover)]"
            :aria-label="themeButtonLabel"
            :title="themeButtonLabel"
            @click="toggleTheme"
          >
            {{ colorMode.value === 'dark' ? '☀️' : '🌙' }}
          </button>
        </div>
      </div>
    </div>
  </header>
</template>