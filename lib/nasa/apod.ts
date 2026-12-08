export interface ApodData {
  title: string;
  explanation: string;
  // Image or video file/embed to display (the post page if no video source is found).
  url: string;
  media_type: 'image' | 'video';
  date: string;
  permalink: string;
  credit?: string;
}

// Raw item of https://science.nasa.gov/wp-json/wp/v2/apod-basic. Unlike the
// retired api.nasa.gov endpoint, `url` is the post page, `hdurl` is the image
// (a still frame for videos) and the text fields contain HTML.
interface ApodBasicItem {
  date: string;
  title: string;
  permalink: string;
  media_type: string;
  explanation?: string;
  credit?: string;
  copyright?: string;
  hdurl?: string;
  basic_html?: string;
}

export interface VideoEmbedInfo {
  type: 'youtube' | 'direct' | 'external';
  embedUrl: string;
}

const APOD_ENDPOINT = 'https://science.nasa.gov/wp-json/wp/v2/apod-basic';
const MAX_IMAGE_SIZE_PX = '1920';

const APOD_TIMEOUT_MS = 8_000;
const RETRY_DELAYS_MS = [400, 1_200];

// Last successful APOD response, kept so the page can still render during
// NASA outages.
let lastGoodApod: ApodData | null = null;

export function getVideoEmbedUrl(url: string): VideoEmbedInfo {
  const youtubeMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/);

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

const HTML_ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—',
};

// The result is rendered with text interpolation, never as HTML.
function htmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, entity: string) => {
      if (!entity.startsWith('#')) {
        return HTML_ENTITIES[entity.toLowerCase()] ?? match;
      }
      const isHex = entity[1]?.toLowerCase() === 'x';
      const codePoint = Number.parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10);
      return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : match;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

// The originals can be far larger than needed (8000px and more).
function resizedImageUrl(url: string): string {
  const resized = new URL(url);
  if (resized.pathname.startsWith('/dynamicimage/')) {
    resized.searchParams.set('w', MAX_IMAGE_SIZE_PX);
    resized.searchParams.set('h', MAX_IMAGE_SIZE_PX);
  }
  return resized.toString();
}

// The API has no field for the video itself; it is only part of `basic_html`.
function findVideoUrl(html: string): string | null {
  const src = html.match(/<(?:source|iframe|video)\b[^>]*?\ssrc="([^"]+)"/i)?.[1];
  return src ? new URL(htmlToText(src), 'https://science.nasa.gov').toString() : null;
}

function toApodData(item: ApodBasicItem): ApodData {
  const isImage = item.media_type === 'image' && Boolean(item.hdurl);
  const explanation = htmlToText(item.explanation ?? '')
    .replace(/^Explanation:\s*/i, '')
    .replace(/\s*Tomorrow['’]s picture:.*$/i, '');
  const credit = htmlToText(item.copyright || item.credit || '').replace(/^Credit:\s*/i, '');

  return {
    title: htmlToText(item.title),
    explanation,
    url: isImage ? resizedImageUrl(item.hdurl!) : (findVideoUrl(item.basic_html ?? '') ?? item.permalink),
    media_type: isImage ? 'image' : 'video',
    date: item.date,
    permalink: item.permalink,
    credit: credit || undefined,
  };
}

// Used by both the SSR render and the `/api/nasa/apod` server route.
export async function fetchApodFromNasa(): Promise<ApodData | null> {
  try {
    const data = await fetchApodWithRetries();
    lastGoodApod = data;
    return data;
  } catch (error) {
    console.error('Error fetching NASA APOD:', error instanceof Error ? error.message : error);
    if (lastGoodApod) {
      console.warn(`NASA API unavailable, serving cached APOD from ${lastGoodApod.date}`);
      return lastGoodApod;
    }
    return null;
  }
}

async function fetchApodWithRetries(): Promise<ApodData> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= RETRY_DELAYS_MS.length + 1; attempt++) {
    if (attempt > 1) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt - 2]));
    }

    try {
      // The list is sorted newest first.
      const [latest] = await $fetch<ApodBasicItem[]>(APOD_ENDPOINT, {
        params: { per_page: 1 },
        timeout: APOD_TIMEOUT_MS,
        retry: 0,
      });
      if (!latest) {
        throw new Error('NASA APOD response contained no items');
      }
      return toApodData(latest);
    } catch (error) {
      lastError = error;
      console.warn(`NASA APOD request attempt ${attempt} failed`);
    }
  }

  throw lastError;
}

export async function getApod(): Promise<ApodData | null> {
  // Client-side navigations go through the server endpoint, so parsing and the
  // outage fallback stay in one place.
  if (import.meta.client) {
    return $fetch<ApodData | null>('/api/nasa/apod');
  }

  return fetchApodFromNasa();
}
