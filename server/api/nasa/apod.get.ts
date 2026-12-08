import { fetchApodFromNasa } from '~~/lib/nasa/apod';

// Server-side proxy for client-side navigations, sharing the parsing and the
// cached fallback with the SSR render.
export default defineEventHandler(async () => {
  return fetchApodFromNasa();
});
