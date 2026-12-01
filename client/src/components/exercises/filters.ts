export interface FilterValues {
  q: string
  bodyPart: string
  equipment: string
  target: string
}

export const emptyFilters: FilterValues = { q: '', bodyPart: '', equipment: '', target: '' }
