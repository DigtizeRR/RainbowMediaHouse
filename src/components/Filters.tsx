type Props<T extends string> = {
  label: string
  options: readonly T[]
  value: T | 'All'
  onChange: (value: T | 'All') => void
}

/** "All" plus one toggle button per option; one is pressed at a time. */
export function Filters<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <div className="filters" role="group" aria-label={label}>
      {(['All', ...options] as const).map((option) => (
        <button
          key={option}
          className="btn"
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  )
}
