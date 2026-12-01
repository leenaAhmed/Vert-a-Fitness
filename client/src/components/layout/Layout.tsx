import { Link, NavLink, Outlet } from 'react-router-dom'
import { useUser } from '../../hooks/useAuth'
import Brand from '../Brand'
import { ChartIcon, DumbbellIcon, GridIcon, UserIcon } from '../icons'
import MiniWorkout from './MiniWorkout'

const links = [
  { to: '/', label: 'Training', icon: DumbbellIcon, end: true },
  { to: '/exercises', label: 'Exercises', icon: GridIcon },
  { to: '/analytics', label: 'Analytics', icon: ChartIcon },
  { to: '/profile', label: 'Profile', icon: UserIcon },
]

function NavLinks() {
  return links.map(({ to, label, icon: Icon, end }) => (
    <NavLink key={to} to={to} end={end}>
      <Icon />
      {label}
    </NavLink>
  ))
}

export default function Layout() {
  const user = useUser()

  return (
    <>
      {/* desktop */}
      <header className="topbar">
        <Link to="/" className="brand">
          <Brand />
        </Link>
        <nav className="topnav" aria-label="Main">
          <NavLinks />
        </nav>
        <span className="topbar-user">{user.name}</span>
      </header>

      <main className="content">
        <Outlet />
      </main>

      <MiniWorkout />

      {/* phone: floating tab bar */}
      <nav className="tabbar" aria-label="Main">
        <NavLinks />
      </nav>
    </>
  )
}
