import { useState, type FormEvent } from 'react'
import { errorMessage } from '../api/client'
import { profileApi } from '../api/endpoints'
import { useAuth } from '../hooks/useAuth'

/** Quick "log today's weight" form. Calls onLogged after saving. */
export default function LogWeightForm({ onLogged }: { onLogged?: () => void }) {
  const { setUser } = useAuth()
  const [weight, setWeight] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      setUser(await profileApi.logWeight(Number(weight)))
      setWeight('')
      onLogged?.()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="stack-sm" onSubmit={submit}>
      <div className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>
        <div className="input-suffix grow">
          <input
            className="input"
            type="number"
            inputMode="decimal"
            min={30}
            max={300}
            step={0.1}
            required
            placeholder="Today's weight"
            aria-label="Today's weight in kg"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
          <em>kg</em>
        </div>
        <button className="btn btn-secondary" disabled={busy}>
          {busy ? 'Saving…' : 'Log weight'}
        </button>
      </div>
      {error && <p className="form-error">{error}</p>}
    </form>
  )
}
