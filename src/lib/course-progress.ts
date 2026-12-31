export interface CourseProgress {
  status: 'not_started' | 'in_progress' | 'completed'
  percent: number
}

// A course is finished only when every one of its units is.
export function courseProgress(unitCount: number, rows: { status: string }[]): CourseProgress {
  if (rows.length === 0) return { status: 'not_started', percent: 0 }
  const done = rows.filter((row) => row.status === 'completed').length
  if (unitCount > 0 && done >= unitCount) return { status: 'completed', percent: 100 }
  return { status: 'in_progress', percent: unitCount > 0 ? Math.round((done / unitCount) * 100) : 0 }
}
