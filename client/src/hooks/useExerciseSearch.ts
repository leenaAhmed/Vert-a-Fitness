import { useEffect, useState } from 'react'
import { errorMessage } from '../api/client'
import { exercisesApi, type ExerciseQuery } from '../api/endpoints'
import type { ExerciseSummary } from '../types'

const PAGE_SIZE = 30

/** Debounced exercise search with "load more" paging. */
export function useExerciseSearch(filters: Omit<ExerciseQuery, 'limit' | 'offset'>) {
  const [items, setItems] = useState<ExerciseSummary[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const key = JSON.stringify(filters)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    const timer = setTimeout(() => {
      exercisesApi
        .list({ ...filters, limit: PAGE_SIZE, offset: 0 })
        .then((res) => {
          if (cancelled) return
          setItems(res.items)
          setTotal(res.total)
          setError(null)
        })
        .catch((err) => !cancelled && setError(errorMessage(err)))
        .finally(() => !cancelled && setLoading(false))
    }, 250)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  async function loadMore() {
    setLoading(true)
    try {
      const res = await exercisesApi.list({ ...filters, limit: PAGE_SIZE, offset: items.length })
      setItems((prev) => [...prev, ...res.items])
      setTotal(res.total)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return { items, total, loading, error, loadMore, hasMore: items.length < total }
}
