import { NavLink, Outlet } from 'react-router-dom'

export default function Layout() {
  return (
    <div className="layout">
      <header className="header">
        <h1>GYM</h1>
        <nav>
          <NavLink to="/">Dashboard</NavLink>
          <NavLink to="/members">Members</NavLink>
          <NavLink to="/classes">Classes</NavLink>
        </nav>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
