interface Item {
  label: string
  href: string
}

/** Segmented tabs that switch between views of the same data by changing page (e.g. Calories / Macros / Water). */
export function SegmentedNav({ items, current, label }: { items: Item[]; current: string; label: string }) {
  return (
    <nav className="ap-seg" aria-label={label}>
      {items.map((item) => (
        <a key={item.label} href={item.href} className="ap-seg__item" aria-current={item.label === current ? 'page' : undefined}>
          {item.label}
        </a>
      ))}
    </nav>
  )
}

/** Segmented buttons that change the view in place (e.g. 1M / 3M / 1Y). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly T[]
  value: T
  onChange: (value: T) => void
  label: string
}) {
  return (
    <div className="ap-seg" role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option} type="button" className="ap-seg__item" aria-pressed={option === value} onClick={() => onChange(option)}>
          {option}
        </button>
      ))}
    </div>
  )
}
