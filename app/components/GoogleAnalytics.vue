<script setup lang="ts">
const config = useRuntimeConfig();
const { hasAnalyticsConsent } = useConsent();

const measurementId = computed(() =>
  typeof config.public.gaMeasurementId === 'string' ? config.public.gaMeasurementId : '',
);

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let loaded = false;

function loadAnalytics() {
  if (loaded || !measurementId.value) {
    return;
  }
  loaded = true;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId.value)}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = (...args: unknown[]) => {
    window.dataLayer.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId.value, { anonymize_ip: true });
}

function deleteCookie(name: string) {
  const parts = window.location.hostname.split('.');
  const domains = [window.location.hostname];
  for (let i = 1; i < parts.length - 1; i++) {
    domains.push(parts.slice(i).join('.'));
  }
  for (const domain of domains) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${domain}`;
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
}

function disableAnalytics() {
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', { analytics_storage: 'denied' });
  }
  const gaCookies = document.cookie
    .split(';')
    .map((entry) => entry.split('=')[0]?.trim() ?? '')
    .filter((name) => name === '_ga' || name.startsWith('_ga_'));
  for (const name of gaCookies) {
    deleteCookie(name);
  }
  // Reload so no further page views are sent with old identifiers.
  window.location.reload();
}

watch(
  hasAnalyticsConsent,
  (allowed) => {
    if (!import.meta.client) {
      return;
    }
    if (allowed) {
      loadAnalytics();
    } else if (loaded) {
      disableAnalytics();
    }
  },
  { immediate: true },
);
</script>
