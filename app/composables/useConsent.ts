export interface ConsentDecision {
  analytics: boolean;
  timestamp: number;
  version: number;
}

const CONSENT_COOKIE_NAME = 'ols_consent';
const CONSENT_VERSION = 1;
// Ask for consent again after half a year.
const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 180;

export function useConsent() {
  const cookie = useCookie<ConsentDecision | null>(CONSENT_COOKIE_NAME, {
    maxAge: CONSENT_MAX_AGE_SECONDS,
    sameSite: 'lax',
    path: '/',
  });

  const bannerOpen = useState<boolean>('consent-banner-open', () => false);

  const decision = computed<ConsentDecision | null>(() => {
    const value = cookie.value;
    if (!value || value.version !== CONSENT_VERSION) {
      return null;
    }
    return value;
  });

  const hasAnalyticsConsent = computed(() => decision.value?.analytics === true);

  const showBanner = computed(() => bannerOpen.value || decision.value === null);

  function setConsent(analytics: boolean) {
    cookie.value = { analytics, timestamp: Date.now(), version: CONSENT_VERSION };
    bannerOpen.value = false;
  }

  function openBanner() {
    bannerOpen.value = true;
  }

  return {
    decision,
    hasAnalyticsConsent,
    showBanner,
    setConsent,
    openBanner,
  };
}
