import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { profileApi } from '../api/endpoints'
import { ChoiceGroup, FormError, NumberField } from '../components/FormBits'
import { useAuth, useUser } from '../hooks/useAuth'
import type { Gender, Goal } from '../types'
import { GENDERS, GOALS } from '../utils/format'

const STEPS = ['About you', 'Your body', 'Your goal']

export default function Onboarding() {
  const user = useUser()
  const { setUser, logout } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(0)
  const [gender, setGender] = useState<Gender | null>(user.gender)
  const [height, setHeight] = useState(user.heightCm?.toString() ?? '')
  const [weight, setWeight] = useState(user.weightKg?.toString() ?? '')
  const [goal, setGoal] = useState<Goal | null>(user.goal)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const canContinue = [Boolean(gender), Boolean(height && weight), Boolean(goal)][step]

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (step < STEPS.length - 1) {
      setStep(step + 1)
      return
    }
    setBusy(true)
    setError(null)
    try {
      const updated = await profileApi.update({
        name: user.name,
        gender: gender!,
        heightCm: Number(height),
        weightKg: Number(weight),
        goal: goal!,
      })
      setUser(updated)
      navigate('/', { replace: true })
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="card onboarding stack" onSubmit={submit} style={{ width: '100%' }}>
        <div>
          <div className="steps" aria-hidden>
            {STEPS.map((s, i) => (
              <i key={s} className={i <= step ? 'done' : ''} />
            ))}
          </div>
          <p className="muted small">
            Step {step + 1} of {STEPS.length} · {STEPS[step]}
          </p>
          <h2 style={{ marginTop: 4 }}>
            {step === 0 && `Welcome, ${user.name}! Let's set up your profile`}
            {step === 1 && 'How tall are you, and how much do you weigh?'}
            {step === 2 && 'What is your main goal at the gym?'}
          </h2>
        </div>

        <FormError message={error} />

        {step === 0 && (
          <ChoiceGroup label="Gender" value={gender} options={GENDERS} onChange={setGender} />
        )}

        {step === 1 && (
          <div className="grid grid-2">
            <NumberField label="Height" unit="cm" value={height} onChange={setHeight} min={100} max={250} step={1} />
            <NumberField label="Weight" unit="kg" value={weight} onChange={setWeight} min={30} max={300} />
          </div>
        )}

        {step === 2 && (
          <ChoiceGroup label="Main goal" value={goal} options={GOALS} onChange={setGoal} />
        )}

        <div className="spread">
          {step > 0 ? (
            <button type="button" className="btn btn-secondary" onClick={() => setStep(step - 1)}>
              Back
            </button>
          ) : (
            <button type="button" className="btn btn-ghost" onClick={() => logout()}>
              Sign out
            </button>
          )}
          <button className="btn" disabled={!canContinue || busy}>
            {step < STEPS.length - 1 ? 'Continue' : busy ? 'Saving…' : 'Finish'}
          </button>
        </div>
      </form>
    </div>
  )
}
