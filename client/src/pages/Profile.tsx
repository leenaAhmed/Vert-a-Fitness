import { useState, type FormEvent } from 'react'
import { errorMessage } from '../api/client'
import { profileApi } from '../api/endpoints'
import { ChoiceGroup, FormError, NumberField } from '../components/FormBits'
import { useAuth, useUser } from '../hooks/useAuth'
import { useApi } from '../hooks/useApi'
import type { Gender, Goal } from '../types'
import { GENDERS, GOALS, formatDate, formatNumber } from '../utils/format'

export default function Profile() {
  const user = useUser()
  const { setUser, logout } = useAuth()
  const weights = useApi(profileApi.weights, [user.weightKg])

  const [name, setName] = useState(user.name)
  const [gender, setGender] = useState<Gender | null>(user.gender)
  const [height, setHeight] = useState(user.heightCm?.toString() ?? '')
  const [weight, setWeight] = useState(user.weightKg?.toString() ?? '')
  const [goal, setGoal] = useState<Goal | null>(user.goal)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!gender || !goal) return
    setBusy(true)
    setError(null)
    setSaved(false)
    try {
      setUser(
        await profileApi.update({ name, gender, heightCm: Number(height), weightKg: Number(weight), goal }),
      )
      setSaved(true)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="stack">
      <div className="page-head" style={{ marginBottom: 0 }}>
        <div>
          <h2>Profile</h2>
          <p>
            {user.email} · member since {formatDate(user.createdAt)}
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => logout()}>
          Sign out
        </button>
      </div>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <form className="card stack" onSubmit={submit}>
          <h3>Your details</h3>
          <FormError message={error} />
          <label className="field">
            <span>Name</span>
            <input className="input" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <ChoiceGroup label="Gender" value={gender} options={GENDERS} onChange={setGender} />
          <div className="grid grid-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <NumberField label="Height" unit="cm" value={height} onChange={setHeight} min={100} max={250} step={1} />
            <NumberField
              label="Weight"
              unit="kg"
              value={weight}
              onChange={setWeight}
              min={30}
              max={300}
              hint="Changing it adds an entry to your history"
            />
          </div>
          <ChoiceGroup label="Main goal" value={goal} options={GOALS} onChange={setGoal} />
          <div className="row">
            <button className="btn" disabled={busy}>
              {busy ? 'Saving…' : 'Save changes'}
            </button>
            {saved && <span className="muted small" role="status">Saved</span>}
          </div>
        </form>

        <div className="card">
          <div className="card-title">
            <h3>Weight history</h3>
          </div>
          {weights.data && weights.data.length === 0 && <p className="muted small">No entries yet.</p>}
          <div className="list-rows">
            {[...(weights.data ?? [])].reverse().map((w) => (
              <div key={w.loggedAt}>
                <span>{formatDate(w.loggedAt)}</span>
                <strong>{formatNumber(w.weightKg)} kg</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
