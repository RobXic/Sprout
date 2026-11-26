import { useLocation, useNavigate } from 'react-router-dom'

/** Goes back one screen, or to `fallback` (Welcome by default) when the page was opened directly. */
export default function BackButton({ fallback = '/' }: { fallback?: string }) {
  const navigate = useNavigate()
  const location = useLocation()
  const hasHistory = location.key !== 'default'
  // A screen reached by finishing a flow can name where Back goes instead of
  // stepping back into that flow (e.g. Log in after resetting the password).
  const backTo = (location.state as { backTo?: string } | null)?.backTo

  return (
    <button
      type="button"
      className="back-btn"
      aria-label="Back"
      onClick={() => (backTo ? navigate(backTo, { replace: true }) : hasHistory ? navigate(-1) : navigate(fallback, { replace: true }))}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 5l-7 7 7 7" />
      </svg>
    </button>
  )
}
