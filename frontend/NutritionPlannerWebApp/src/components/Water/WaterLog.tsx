import { useState } from 'react'
import { DropletIcon, TrashIcon } from '../App/icons'
import { RowMenu } from '../App/RowMenu'
import type { WaterEntry } from '../../data/nutrition'

interface WaterLogProps {
  log: WaterEntry[]
  onRemove: (id: string) => void
}

/** Today's drinks. "Edit" swaps each row's menu for a visible remove button. */
export function WaterLog({ log, onRemove }: WaterLogProps) {
  const [editing, setEditing] = useState(false)

  return (
    <section className="ap-card" aria-labelledby="wat-log-title">
      <div className="ap-card__head">
        <h2 id="wat-log-title" className="ap-card__title">
          Today&rsquo;s log
        </h2>
        {log.length > 0 && (
          <button type="button" className="wat-log__edit" aria-pressed={editing} onClick={() => setEditing((v) => !v)}>
            {editing ? 'Done' : 'Edit'}
          </button>
        )}
      </div>
      {log.length === 0 ? (
        <p className="ap-card__sub">Nothing logged yet — start with a glass.</p>
      ) : (
        <ul className="wat-log">
          {log.map((entry) => (
            <li key={entry.id}>
              <span className="wat-log__icon">
                <DropletIcon size={15} />
              </span>
              <div>
                <strong>
                  {entry.ml} ml · {entry.label}
                </strong>
                <span>{entry.time}</span>
              </div>
              {editing ? (
                <button type="button" className="ap-icon-btn" aria-label={`Remove ${entry.ml} ml ${entry.label}`} onClick={() => onRemove(entry.id)}>
                  <TrashIcon size={15} />
                </button>
              ) : (
                <RowMenu name={`${entry.ml} ml ${entry.label}`} actions={[{ label: 'Remove', icon: <TrashIcon size={14} />, onSelect: () => onRemove(entry.id), danger: true }]} />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
