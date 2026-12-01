import { useState } from 'react'
import { useExerciseSearch } from '../../hooks/useExerciseSearch'
import type { ExerciseSummary } from '../../types'
import { PlusIcon } from '../icons'
import Modal from '../Modal'
import ExerciseFiltersBar from './ExerciseFiltersBar'
import { emptyFilters, type FilterValues } from './filters'
import ExerciseMedia from './ExerciseMedia'
import ExerciseModal from './ExerciseModal'
import MediaCredit from './MediaCredit'

interface Props {
  open: boolean
  title: string
  onClose: () => void
  onPick: (exercise: ExerciseSummary) => void
}

/** Search the exercise library and add exercises to a program day. */
export default function ExercisePicker({ open, title, onClose, onPick }: Props) {
  const [filters, setFilters] = useState<FilterValues>(emptyFilters)
  const { items, total, loading, error, loadMore, hasMore } = useExerciseSearch(filters)
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [added, setAdded] = useState<string[]>([])

  function close() {
    setAdded([])
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={title}
      footer={
        <button type="button" className="btn" onClick={close}>
          Done{added.length ? ` (${added.length} added)` : ''}
        </button>
      }
    >
      <ExerciseFiltersBar value={filters} onChange={setFilters} />
      {error && <p className="form-error">{error}</p>}
      <div className="spread">
        <p className="muted small">{loading && !items.length ? 'Searching…' : `${total} exercises`}</p>
        <MediaCredit />
      </div>
      <div className="pick-list">
        {items.map((e) => (
          <div key={e.id} className="pick-item">
            <button
              type="button"
              className="thumb media-button"
              onClick={() => setPreviewId(e.id)}
              aria-label={`Preview ${e.name}`}
            >
              <ExerciseMedia src={e.imageUrl} alt="" />
            </button>
            <div className="grow">
              <div className="name">{e.name}</div>
              <div className="muted small capitalize">
                {e.target} · {e.equipment}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                onPick(e)
                setAdded((a) => [...a, e.id])
              }}
            >
              <PlusIcon width={16} height={16} />
              {added.includes(e.id) ? 'Add again' : 'Add'}
            </button>
          </div>
        ))}
      </div>
      {hasMore && (
        <div className="row" style={{ justifyContent: 'center', marginTop: 12 }}>
          <button type="button" className="btn btn-secondary" onClick={loadMore} disabled={loading}>
            {loading ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}
      <ExerciseModal exerciseId={previewId} onClose={() => setPreviewId(null)} />
    </Modal>
  )
}
