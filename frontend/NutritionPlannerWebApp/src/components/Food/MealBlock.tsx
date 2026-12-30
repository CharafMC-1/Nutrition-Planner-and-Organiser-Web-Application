import { MEAL_LABELS, MEAL_PLATE_TONES, PLANNED_DINNER, sumEntries } from '../../data/nutrition'
import type { DiaryEntry, MealType } from '../../data/nutrition'
import { PlusIcon } from '../../pages/Profile/icons'
import { APP_ROUTES } from '../../pages/Profile/routes'
import { MealThumb } from '../App/MealThumb'
import { PencilIcon, TrashIcon, UtensilsIcon } from '../App/icons'
import { RowMenu } from '../App/RowMenu'

interface MealBlockProps {
  meal: MealType
  entries: DiaryEntry[]
  onEdit: (entry: DiaryEntry) => void
  onDelete: (entry: DiaryEntry) => void
  onLogPlanned: () => void
}

/** One meal of the food diary: header with total, item table, row menu. */
export function MealBlock({ meal, entries, onEdit, onDelete, onLogPlanned }: MealBlockProps) {
  const total = sumEntries(entries).kcal
  const times = [...new Set(entries.map((e) => e.time))].join(' · ')
  const addHref = `${APP_ROUTES.logFood}?meal=${meal}`

  return (
    <section className="ap-card diary-meal" aria-labelledby={`diary-${meal}`}>
      <header className="diary-meal__head">
        <MealThumb tone={MEAL_PLATE_TONES[meal]} size={36} />
        <div className="diary-meal__title">
          <h2 id={`diary-${meal}`}>{meal === 'snack' ? 'Snacks' : MEAL_LABELS[meal]}</h2>
          <span>{times || 'Not logged yet'}</span>
        </div>
        <strong className="ap-tnum">{total} kcal</strong>
        <a className="pf-btn pf-btn--secondary pf-btn--sm" href={addHref}>
          <PlusIcon size={13} /> Add
        </a>
      </header>

      {entries.length > 0 && (
        <table className="ap-table diary-table">
          <thead>
            <tr>
              <th scope="col">Food</th>
              <th scope="col">Portion</th>
              <th scope="col">kcal</th>
              <th scope="col">P (g)</th>
              <th scope="col">C (g)</th>
              <th scope="col">F (g)</th>
              <th scope="col">
                <span className="pf-sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td data-label="Food">{entry.name}</td>
                <td data-label="Portion" className="diary-table__muted">{entry.portion}</td>
                <td data-label="kcal"><strong className="ap-tnum">{entry.kcal}</strong></td>
                <td data-label="P" className="ap-tnum">{entry.protein}</td>
                <td data-label="C" className="ap-tnum">{entry.carbs}</td>
                <td data-label="F" className="ap-tnum">{entry.fat}</td>
                <td className="diary-table__menu">
                  <RowMenu
                    name={entry.name}
                    actions={[
                      { label: 'Edit', icon: <PencilIcon size={14} />, onSelect: () => onEdit(entry) },
                      { label: 'Delete', icon: <TrashIcon size={14} />, onSelect: () => onDelete(entry), danger: true },
                    ]}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {entries.length === 0 && meal === 'dinner' && (
        <div className="diary-planned">
          <UtensilsIcon size={16} />
          <span>
            Planned: <strong>{PLANNED_DINNER.name}</strong> · {PLANNED_DINNER.kcal} kcal
          </span>
          <button type="button" className="pf-btn pf-btn--soft pf-btn--sm" onClick={onLogPlanned}>
            Log planned meal
          </button>
          <a className="pf-btn pf-btn--secondary pf-btn--sm" href={addHref}>
            <PlusIcon size={13} /> Add other
          </a>
        </div>
      )}
    </section>
  )
}
