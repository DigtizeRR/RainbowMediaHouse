/** A rating the client gave; nothing without one. */
export function Stars({ count }: { count: number }) {
  const full = Math.min(5, Math.round(count))
  if (full < 1) return null
  return (
    <span className="stars" role="img" aria-label={`${full} out of 5 stars`}>
      {'★'.repeat(full)}
      <i>{'★'.repeat(5 - full)}</i>
    </span>
  )
}
