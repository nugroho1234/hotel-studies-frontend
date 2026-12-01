import { lazy, Suspense } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/AuthProvider'
import { homeFor, isStaff, type Role } from './auth/roles'
const Adjudication = lazy(() => import('./pages/Adjudication'))
const AhpPage = lazy(() => import('./pages/AhpPage'))
const AhpResults = lazy(() => import('./pages/AhpResults'))
import AppShell from './layout/AppShell'
const EligibilityAdjudication = lazy(() => import('./pages/EligibilityAdjudication'))
const Codebook = lazy(() => import('./pages/Codebook'))
const CoderHome = lazy(() => import('./pages/CoderHome'))
const ExpertHome = lazy(() => import('./pages/Homes').then((m) => ({ default: m.ExpertHome })))
const StaffHome = lazy(() => import('./pages/StaffHome'))
const SplitScreen = lazy(() => import('./pages/SplitScreen'))
const LabelHome = lazy(() => import('./pages/LabelHome'))
const LabelScreen = lazy(() => import('./pages/LabelScreen'))
import Login from './pages/Login'
const TrainingView = lazy(() => import('./pages/TrainingView'))

function Splash({ children }: { children: string }) {
  return <p className="splash">{children}</p>
}

/** Signed-in users only; optionally only for some roles (others go to their own home). */
function Guard({ allow }: { allow?: (role: Role) => boolean }) {
  const { session, profile, loading, signOut } = useAuth()
  if (loading) return <Splash>Loading…</Splash>
  if (!session) return <Navigate to="/login" replace />
  if (!profile)
    return (
      <div className="splash">
        <p>Your account has no role yet. Ask the lead researcher to set it up.</p>
        <button className="btn" onClick={signOut}>Sign out</button>
      </div>
    )
  if (allow && !allow(profile.role)) return <Navigate to={homeFor(profile.role)} replace />
  return <Outlet />
}

function Landing() {
  const { session, profile, loading } = useAuth()
  if (loading) return <Splash>Loading…</Splash>
  if (!session) return <Navigate to="/login" replace />
  return <Navigate to={profile ? homeFor(profile.role) : '/login'} replace />
}

export default function App() {
  return (
    <Suspense fallback={<Splash>Loading…</Splash>}>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/ahp/:token" element={<AhpPage />} />
      <Route element={<Guard />}>
        <Route path="/codebook" element={<Codebook />} />
        <Route element={<AppShell />}>
          <Route element={<Guard allow={(r) => r === 'coder'} />}>
            <Route path="/split" element={<CoderHome />} />
            <Route path="/split/:set" element={<SplitScreen />} />
            <Route path="/label" element={<LabelHome />} />
            <Route path="/label/:set" element={<LabelScreen />} />
            <Route path="/practice" element={<LabelScreen practice />} />
          </Route>
          <Route element={<Guard allow={isStaff} />}>
            <Route path="/dashboard" element={<StaffHome />} />
          </Route>
          <Route element={<Guard allow={(r) => r === 'lead'} />}>
            <Route path="/adjudicate" element={<Adjudication />} />
            <Route path="/eligibility" element={<EligibilityAdjudication />} />
            <Route path="/training" element={<TrainingView />} />
            <Route path="/ahp-results" element={<AhpResults />} />
          </Route>
          <Route element={<Guard allow={(r) => r === 'expert'} />}>
            <Route path="/expert" element={<ExpertHome />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Landing />} />
    </Routes>
    </Suspense>
  )
}
