import { Link } from 'react-router-dom'
import logoUrl from '../assets/sprout-logo.webp'

export default function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Sprout home">
      <img src={logoUrl} alt="Sprout" width={640} height={246} draggable={false} />
    </Link>
  )
}
