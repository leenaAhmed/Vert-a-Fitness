import { exercisesApi } from '../../api/endpoints'
import { useApi } from '../../hooks/useApi'
import type { FilterValues } from './filters'

export default function ExerciseFiltersBar({
  value,
  onChange,
}: {
  value: FilterValues
  onChange: (value: FilterValues) => void
}) {
  const { data: options } = useApi(exercisesApi.filters)
  const set = (patch: Partial<FilterValues>) => onChange({ ...value, ...patch })

  const select = (key: 'bodyPart' | 'equipment' | 'target', label: string, list: string[] = []) => (
    <select
      className="input capitalize"
      aria-label={label}
      value={value[key]}
      onChange={(e) => set({ [key]: e.target.value })}
    >
      <option value="">{label}: all</option>
      {list.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  )

  return (
    <div className="filters">
      <input
        className="input"
        type="search"
        placeholder="Search exercises, e.g. bench press"
        aria-label="Search exercises"
        value={value.q}
        onChange={(e) => set({ q: e.target.value })}
      />
      {select('bodyPart', 'Body part', options?.bodyParts)}
      {select('target', 'Muscle', options?.targets)}
      {select('equipment', 'Equipment', options?.equipment)}
    </div>
  )
}
