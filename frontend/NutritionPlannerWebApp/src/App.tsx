import type { ReactNode } from 'react'
import './App.css'
import type { ShellSection } from './components/Profile/AppShell'
import { RequireAuth } from './auth/RequireAuth'
import { SignOut } from './auth/SignOut'
import AssistantPage from './pages/Assistant/AssistantPage'
import DashboardPage from './pages/Dashboard/DashboardPage'
import FoodDiaryPage from './pages/Food/FoodDiaryPage'
import FoodSearchPage from './pages/Food/FoodSearchPage'
import LoginPage from './pages/Login/LoginPage'
import ProfilePage from './pages/Profile/ProfilePage'
import { APP_ROUTES } from './pages/Profile/routes'
import ComingSoonPage from './pages/ComingSoon/ComingSoonPage'
import DailyPlanPage from './pages/Plans/DailyPlanPage'
import MonthlyPlanPage from './pages/Plans/MonthlyPlanPage'
import PlanConfigPage from './pages/Plans/PlanConfigPage'
import PlanGeneratorPage from './pages/Plans/PlanGeneratorPage'
import PreferencesSettingsPage from './pages/Settings/PreferencesSettingsPage'
import WeeklyPlanPage from './pages/Plans/WeeklyPlanPage'
import OnboardingPage from './pages/Onboarding/OnboardingPage'
import HistoryPage from './pages/Progress/HistoryPage'
import ProgressPage from './pages/Progress/ProgressPage'
import RegisterPage from './pages/Register/RegisterPage'
import CalorieTrackerPage from './pages/Tracker/CalorieTrackerPage'
import MacroTrackerPage from './pages/Tracker/MacroTrackerPage'
import WaterTrackerPage from './pages/Tracker/WaterTrackerPage'

// Signed-in pages. Each is wrapped in RequireAuth (signed-in users who haven't finished onboarding are sent there first).
const PROTECTED_PAGES: Record<string, () => ReactNode> = {
  '/settings/personal': () => <ProfilePage />,
  '/settings': () => <ProfilePage />,
  [APP_ROUTES.settings.health]: () => <PreferencesSettingsPage kind="health" />,
  [APP_ROUTES.settings.dietary]: () => <PreferencesSettingsPage kind="dietary" />,
  [APP_ROUTES.dashboard]: () => <DashboardPage />,
  [APP_ROUTES.assistant]: () => <AssistantPage />,
  [APP_ROUTES.nutritionTracker]: () => <CalorieTrackerPage />,
  [APP_ROUTES.macros]: () => <MacroTrackerPage />,
  [APP_ROUTES.water]: () => <WaterTrackerPage />,
  [APP_ROUTES.foodDiary]: () => <FoodDiaryPage />,
  [APP_ROUTES.logFood]: () => <FoodSearchPage />,
  [APP_ROUTES.nutritionGoals]: () => <OnboardingPage />,
  [APP_ROUTES.progress]: () => <ProgressPage />,
  [APP_ROUTES.history]: () => <HistoryPage />,
  [APP_ROUTES.planGenerator]: () => <PlanGeneratorPage />,
  [APP_ROUTES.planConfigure]: () => <PlanConfigPage />,
  [APP_ROUTES.mealPlans]: () => <DailyPlanPage />,
  [APP_ROUTES.planDay]: () => <DailyPlanPage />,
  [APP_ROUTES.planWeek]: () => <WeeklyPlanPage />,
  [APP_ROUTES.planMonth]: () => <MonthlyPlanPage />,
}

// Pages that are linked from the app but not built yet: they get a clear placeholder instead of the Login screen.
const UNAVAILABLE_APP_PAGES: Record<string, { title: string; section: ShellSection }> = {
  [APP_ROUTES.reports]: { title: 'Reports', section: 'reports' },
  [APP_ROUTES.settings.account]: { title: 'Account & security', section: 'settings' },
  [APP_ROUTES.settings.notifications]: { title: 'Notifications', section: 'settings' },
  [APP_ROUTES.settings.connectedApps]: { title: 'Connected apps', section: 'settings' },
  [APP_ROUTES.settings.subscription]: { title: 'Subscription', section: 'settings' },
}
// Public pages linked from the login and sign-up forms.
const UNAVAILABLE_PUBLIC_PAGES: Record<string, string> = {
  '/privacy': 'Privacy policy',
  '/terms': 'Terms of service',
  '/forgot-password': 'Password reset',
}

function App() {
  // No router yet: map the built paths by hand. /signup → Registration (screen 02),
  // /logout → ends the session; built pages are guarded by RequireAuth, unbuilt ones show ComingSoonPage,
  // and any other unknown path keeps showing Login (screen 01).
  // Replace with the team's router once added.
  const path = window.location.pathname.replace(/\/+$/, '')
  // Plan views carry a date in the URL (…/day/2026-12-17, …/week/3, …/month/2026-12): match on the prefix.
  const protectedPage = PROTECTED_PAGES[path] ?? PROTECTED_PAGES[path.replace(/^(\/plans\/active\/(?:day|week|month))\/.+$/, '$1')]

  if (path === '/signup') return <RegisterPage />
  if (path === '/logout') return <SignOut />
  const unavailableApp = UNAVAILABLE_APP_PAGES[path]
  const unavailablePublic = UNAVAILABLE_PUBLIC_PAGES[path]
  if (unavailableApp) return <RequireAuth><ComingSoonPage {...unavailableApp} /></RequireAuth>
  if (unavailablePublic) return <ComingSoonPage title={unavailablePublic} />
  if (protectedPage) return <RequireAuth allowUnfinishedOnboarding={path === APP_ROUTES.nutritionGoals}>{protectedPage()}</RequireAuth>
  return <LoginPage />
}

export default App
