interface ApodData {
  title: string;
  explanation: string;
  url: string;
  hdurl?: string;
  media_type: 'image' | 'video';
  date: string;
  copyright?: string;
}

export interface VideoEmbedInfo {
  type: 'youtube' | 'direct' | 'external';
  embedUrl: string;
}

const NASA_DEMO_KEY = 'DEMO_KEY';
let hasWarnedAboutDemoKey = false;

const APOD_TIMEOUT_MS = 8_000;
const RETRY_DELAYS_MS = [400, 1_200];

// Last successful APOD response, kept so the page can still render during
// NASA outages: api.nasa.gov's APOD backend intermittently returns 503s
// while the rest of api.nasa.gov is up.
let lastGoodApod: ApodData | null = null;

export function getVideoEmbedUrl(url: string): VideoEmbedInfo {
  const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);

  if (youtubeMatch) {
    return {
      type: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${youtubeMatch[1]}`,
    };
  }

  if (url.match(/\.(mp4|webm|ogg|mov)$/i)) {
    return {
      type: 'direct',
      embedUrl: url,
    };
  }

  return {
    type: 'external',
    embedUrl: url,
  };
}

// Calls the NASA API directly. Only safe to run on the server, where the
// NASA_API_KEY runtime secret is available; used by both the SSR render and
// the `/api/nasa/apod` server route.
export async function fetchApodFromNasa(): Promise<ApodData | null> {
  const config = useRuntimeConfig();
  const apiKey = config.nasaApiKey || NASA_DEMO_KEY;

  if (!config.nasaApiKey && !hasWarnedAboutDemoKey) {
    hasWarnedAboutDemoKey = true;
    console.warn('NASA_API_KEY not found, using NASA DEMO_KEY for APOD requests');
  }

  try {
    const data = await fetchApodWithRetries(apiKey);
    lastGoodApod = data;
    return data;
  } catch (error) {
    const message = error instanceof Error ? error.message.replace(/api_key=[^&\s]+/, 'api_key=REDACTED') : error;
    console.error('Error fetching NASA APOD:', message);
    if (lastGoodApod) {
      console.warn(`NASA API unavailable, serving cached APOD from ${lastGoodApod.date}`);
      return lastGoodApod;
    }
    return null;
  }
}

async function fetchApodWithRetries(apiKey: string): Promise<ApodData> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= RETRY_DELAYS_MS.length + 1; attempt++) {
    if (attempt > 1) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt - 2]));
    }

    try {
      return await $fetch<ApodData>('https://api.nasa.gov/planetary/apod', {
        params: { api_key: apiKey },
        timeout: APOD_TIMEOUT_MS,
        retry: 0,
      });
    } catch (error) {
      lastError = error;
      console.warn(`NASA APOD request attempt ${attempt} failed`);
    }
  }

  throw lastError;
}

export async function getApod(): Promise<ApodData | null> {
  // On the client the server-only NASA key is unavailable, so route through the
  // server endpoint to keep using the real key instead of the rate-limited DEMO_KEY.
  if (import.meta.client) {
    return $fetch<ApodData | null>('/api/nasa/apod');
  }

  return fetchApodFromNasa();
}