import { Link } from 'react-router-dom'
import useAuth from '../context/useAuth.js'

function NavBar() {
  const { user, role, logout } = useAuth()

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="MediSlot home">
        <span className="brand-mark" aria-hidden="true">M</span>
        <span>MediSlot</span>
      </Link>
      <nav className="site-nav" aria-label="Main navigation">
        {user ? (
          <>
            <Link to="/book">Book appointment</Link>
            <Link to="/my-appointments">My appointments</Link>
            {role === 'doctor' && <Link to="/doctor">Doctor panel</Link>}
            <span className="nav-greeting">Hi, {user.name}</span>
            <button className="button button-quiet" onClick={logout} type="button">
              Sign out
            </button>
          </>
        ) : (
          <Link to="/">Sign in</Link>
        )}
      </nav>
    </header>
  )
}

export default NavBar
