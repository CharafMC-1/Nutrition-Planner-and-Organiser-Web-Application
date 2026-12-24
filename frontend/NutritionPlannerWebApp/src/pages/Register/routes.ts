/**
 * Destinations from the design blueprint. There is no client-side router yet, so
 * these are plain links/redirects; swap them for router navigation once one exists.
 */
export const REGISTER_ROUTES = {
  login: '/login',
  onboarding: '/welcome', // blueprint screen 05 — "Welcome"
  terms: '/terms',
  privacy: '/privacy',
} as const
