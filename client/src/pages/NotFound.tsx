import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="card empty">
      <h3>Page not found</h3>
      <p>
        <Link to="/">Back to dashboard</Link>
      </p>
    </section>
  )
}
