import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { ToastProvider } from './components/Toast'
import { ProfileProvider } from './components/Profile'
import { DevProvider } from './components/Dev'
import DevPanel from './components/DevPanel'
import ThemedDevice from './components/ThemedDevice'
import Welcome from './pages/Welcome'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import ResetCode from './pages/ResetCode'
import CodeVerified from './pages/CodeVerified'
import NewPassword from './pages/NewPassword'
import Age from './pages/Age'
import Interests from './pages/Interests'
import Home from './pages/Home'
import ChestOpen from './pages/ChestOpen'
import Shop from './pages/Shop'
import ShopCategoryPage from './pages/ShopCategoryPage'
import Draw from './pages/Draw'
import Permissions from './pages/Permissions'
import YourCard from './pages/YourCard'
import BreakTimer from './pages/BreakTimer'
import Streak from './pages/Streak'
import Progress from './pages/Progress'
import Ranks from './pages/Ranks'
import LeagueUp from './pages/LeagueUp'
import ProfilePage from './pages/ProfilePage'
import Settings from './pages/Settings'
import Bloom from './pages/Bloom'
import Nickname from './pages/Nickname'
import UserProfile from './pages/UserProfile'
import AppBlock from './pages/AppBlock'
import Blocked from './pages/Blocked'
import StreakWatcher from './components/StreakWatcher'
import Recap from './pages/Recap'
import Privacy from './pages/Privacy'

export default function App() {
  return (
    <ProfileProvider>
    <DevProvider>
    <ToastProvider>
      <ThemedDevice>
        <StreakWatcher />
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/forgot-password/code" element={<ResetCode />} />
          <Route path="/forgot-password/verified" element={<CodeVerified />} />
          <Route path="/forgot-password/new" element={<NewPassword />} />
          <Route path="/setup/nickname" element={<Nickname />} />
          <Route path="/setup/age" element={<Age />} />
          <Route path="/setup/interests" element={<Interests />} />
          <Route path="/setup/permissions" element={<Permissions />} />
          <Route path="/home" element={<Home />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/ranks" element={<Fresh><Ranks /></Fresh>} />
          <Route path="/league-up" element={<Fresh><LeagueUp /></Fresh>} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/bloom" element={<Bloom />} />
          <Route path="/recap" element={<Fresh><Recap /></Fresh>} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/u/:id" element={<Fresh><UserProfile /></Fresh>} />
          <Route path="/app-block" element={<AppBlock />} />
          <Route path="/blocked" element={<Blocked />} />
          <Route path="/chest" element={<Fresh><ChestOpen /></Fresh>} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:category" element={<ShopCategoryPage />} />
          <Route path="/draw" element={<Draw />} />
          <Route path="/card" element={<YourCard />} />
          <Route path="/break" element={<Fresh><BreakTimer /></Fresh>} />
          <Route path="/streak" element={<Fresh><Streak /></Fresh>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ThemedDevice>
      <DevPanel />
    </ToastProvider>
    </DevProvider>
    </ProfileProvider>
  )
}

/** Starts the screen over on every visit (e.g. starting a new break while one is already showing). */
function Fresh({ children }: { children: ReactNode }) {
  return <div key={useLocation().key} className="fresh">{children}</div>
}
