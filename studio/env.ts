/**
 * Sanity project settings, read from studio/.env.local (see .env.example).
 * Only variables prefixed with SANITY_STUDIO_ are available in the Studio.
 */
const configuredProjectId = process.env.SANITY_STUDIO_PROJECT_ID

if (!configuredProjectId) {
  throw new Error(
    'SANITY_STUDIO_PROJECT_ID is missing. Copy studio/.env.example to studio/.env.local and add your Sanity project ID.',
  )
}

export const projectId: string = configuredProjectId
export const dataset: string = process.env.SANITY_STUDIO_DATASET || 'production'
