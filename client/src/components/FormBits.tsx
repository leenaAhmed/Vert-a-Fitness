import type { ReactNode } from 'react'

interface ChoiceGroupProps<T extends string> {
  label: string
  value: T | null
  options: { value: T; label: string; description?: string }[]
  onChange: (value: T) => void
}

/** A set of toggle tiles where exactly one can be picked. */
export function ChoiceGroup<T extends string>({ label, value, options, onChange }: ChoiceGroupProps<T>) {
  return (
    <div className="field" role="group" aria-label={label}>
      <span>{label}</span>
      <div className="choices">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            className="choice"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
          >
            <strong>{o.label}</strong>
            {o.description && <span>{o.description}</span>}
          </button>
        ))}
      </div>
    </div>
  )
}

interface NumberFieldProps {
  label: string
  unit: string
  value: string
  onChange: (value: string) => void
  min: number
  max: number
  step?: number
  hint?: ReactNode
}

export function NumberField({ label, unit, value, onChange, min, max, step = 0.1, hint }: NumberFieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-suffix">
        <input
          className="input"
          type="number"
          inputMode="decimal"
          required
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <em>{unit}</em>
      </div>
      {hint && <small>{hint}</small>}
    </label>
  )
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div className="form-error" role="alert">
      {message}
    </div>
  )
}
