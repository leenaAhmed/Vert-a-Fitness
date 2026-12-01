import { useState } from 'react'
import ExerciseFiltersBar from '../components/exercises/ExerciseFiltersBar'
import { emptyFilters, type FilterValues } from '../components/exercises/filters'
import ExerciseMedia from '../components/exercises/ExerciseMedia'
import ExerciseModal from '../components/exercises/ExerciseModal'
import MediaCredit from '../components/exercises/MediaCredit'
import { useExerciseSearch } from '../hooks/useExerciseSearch'

export default function Exercises() {
  const [filters, setFilters] = useState<FilterValues>(emptyFilters)
  const { items, total, loading, error, loadMore, hasMore } = useExerciseSearch(filters)
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <section>
      <div className="page-head">
        <div>
          <p className="label">Library</p>
          <h1>Exercises</h1>
          <p>Tap an exercise to see how to do it.</p>
        </div>
        <MediaCredit />
      </div>

      <ExerciseFiltersBar value={filters} onChange={setFilters} />

      {error && <p className="form-error">{error}</p>}
      <p className="muted small" style={{ marginBottom: 12 }}>
        {loading && !items.length ? 'Searching…' : `${total} exercises`}
      </p>

      {!loading && !items.length && !error && (
        <div className="card empty">
          <h3>No exercises found</h3>
          <p>Try another search or clear the filters.</p>
        </div>
      )}

      <div className="exercise-grid">
        {items.map((e) => (
          <button key={e.id} type="button" className="exercise-card" onClick={() => setOpenId(e.id)}>
            <div className="thumb">
              <ExerciseMedia src={e.imageUrl} alt="" />
            </div>
            <div className="body">
              <div className="name">{e.name}</div>
              <div className="tags">
                <span className="tag tag-accent">{e.target}</span>
                <span className="tag">{e.equipment}</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {hasMore && (
        <div className="row" style={{ justifyContent: 'center', marginTop: 20 }}>
          <button type="button" className="btn btn-secondary" onClick={loadMore} disabled={loading}>
            {loading ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}

      <ExerciseModal exerciseId={openId} onClose={() => setOpenId(null)} />
    </section>
  )
}
