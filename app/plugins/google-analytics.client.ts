declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let loaded = false;

function loadAnalytics(measurementId: string) {
  if (loaded) {
    return;
  }
  loaded = true;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { anonymize_ip: true });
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

function disableAnalytics(measurementId: string) {
  Object.assign(window, { [`ga-disable-${measurementId}`]: true });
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

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();
  const { hasAnalyticsConsent } = useConsent();

  watch(
    hasAnalyticsConsent,
    (allowed) => {
      const measurementId =
        typeof config.public.gaMeasurementId === 'string' ? config.public.gaMeasurementId : '';
      if (allowed && measurementId) {
        loadAnalytics(measurementId);
      } else if (!allowed && loaded) {
        disableAnalytics(measurementId);
      }
    },
    { immediate: true },
  );
});
