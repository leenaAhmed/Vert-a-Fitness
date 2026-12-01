import { useEffect, useState } from 'react'
import { api } from '../api/client'

export default function Dashboard() {
  const [status, setStatus] = useState('checking...')

  useEffect(() => {
    api<{ status: string }>('/health')
      .then((data) => setStatus(data.status))
      .catch(() => setStatus('API not reachable'))
  }, [])

  return (
    <section>
      <h2>Dashboard</h2>
      <p>API status: {status}</p>
    </section>
  )
}
