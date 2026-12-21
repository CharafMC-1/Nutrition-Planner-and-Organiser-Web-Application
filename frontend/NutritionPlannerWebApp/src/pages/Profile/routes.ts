/**
 * App paths, taken from the URL bars of the design blueprint (PDF page numbers in
 * the comments). There is no client-side router yet, so these are plain links.
 *
 * Where a menu item covers several screens, the common prefix is used
 * (e.g. Meal Plans → /plans/active, pp. 29–35). "Connected apps" and
 * "Subscription" have no blueprint screen: their paths are ASSUMED and must be
 * confirmed when those pages are designed.
 */
export const APP_ROUTES = {
  dashboard: '/dashboard', // p. 26
  mealPlans: '/plans/active', // pp. 29–35
  planGenerator: '/plans/new', // p. 27
  nutritionTracker: '/tracker/calories', // p. 36
  foodDiary: '/diary', // pp. 38–39
  logFood: '/diary/add', // p. 39 — mobile "+ Log"
  assistant: '/assistant', // p. 41
  progress: '/progress', // p. 43
  reports: '/reports', // pp. 44–45
  login: '/login', // p. 13 — used for "Log out" until a logout API exists
  settings: {
    personal: '/settings/personal', // p. 47 (screen 35, this page)
    health: '/settings/health', // p. 48
    dietary: '/settings/dietary', // p. 49
    account: '/settings/account', // p. 50
    notifications: '/settings/notifications', // p. 51
    connectedApps: '/settings/connected-apps', // ASSUMED — no blueprint screen
    subscription: '/settings/subscription', // ASSUMED — no blueprint screen
  },
} as const
