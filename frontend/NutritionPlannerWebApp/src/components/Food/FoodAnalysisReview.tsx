import { useState } from 'react'
import { SAMPLE_ANALYSIS } from '../../data/analysis'
import { MEAL_LABELS, MEAL_TYPES, formatNumber } from '../../data/nutrition'
import type { DiaryEntry, MealType } from '../../data/nutrition'
import { AlertIcon } from '../../pages/Login/icons'
import { PlusIcon } from '../../pages/Profile/icons'
import { MinusIcon } from '../App/icons'

const MIN_QUANTITY = 0.5
const MAX_QUANTITY = 5

export type ReviewedEntry = Omit<DiaryEntry, 'id'>

interface FoodAnalysisReviewProps {
  photoUrl: string
  photoName: string
  onBack: () => void
  onConfirm: (entries: ReviewedEntry[], meal: MealType) => void
}

function currentTime() {
  return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

/**
 * Results of a food photo and the review step before anything is added to the diary.
 * The results are clearly labelled sample data: no analysis service is connected.
 */
export function FoodAnalysisReview({ photoUrl, photoName, onBack, onConfirm }: FoodAnalysisReviewProps) {
  const [quantities, setQuantities] = useState<Record<string, number>>(() => Object.fromEntries(SAMPLE_ANALYSIS.map((i) => [i.id, 1])))
  const [included, setIncluded] = useState<Record<string, boolean>>(() => Object.fromEntries(SAMPLE_ANALYSIS.map((i) => [i.id, true])))
  const [meal, setMeal] = useState<MealType>('lunch')

  const chosen = SAMPLE_ANALYSIS.filter((i) => included[i.id])
  const totals = chosen.reduce(
    (sum, i) => {
      const q = quantities[i.id]
      return { kcal: sum.kcal + i.kcal * q, protein: sum.protein + i.protein * q, carbs: sum.carbs + i.carbs * q, fat: sum.fat + i.fat * q }
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  )

  function change(id: string, delta: number) {
    setQuantities((prev) => ({ ...prev, [id]: Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, prev[id] + delta)) }))
  }

  function confirm() {
    const time = currentTime()
    onConfirm(
      chosen.map((i) => {
        const q = quantities[i.id]
        return {
          meal,
          time,
          name: i.name,
          portion: q === 1 ? i.portion : `${q} × ${i.portion}`,
          kcal: Math.round(i.kcal * q),
          protein: Math.round(i.protein * q),
          carbs: Math.round(i.carbs * q),
          fat: Math.round(i.fat * q),
        }
      }),
      meal,
    )
  }

  return (
    <div className="fa-review">
      <div className="pf-banner pf-banner--info" role="note">
        <AlertIcon />
        <p>
          <strong>Sample result.</strong> Food recognition isn&rsquo;t connected, so these items are examples and were not read from your photo. Adjust or remove anything that doesn&rsquo;t match your meal.
        </p>
      </div>

      <div className="fa-photo">
        <img src={photoUrl} alt="" />
        <span>{photoName}</span>
      </div>

      <h3 className="fa-title">Review before adding</h3>
      <ul className="fa-items">
        {SAMPLE_ANALYSIS.map((item) => (
          <li key={item.id} className={included[item.id] ? '' : 'is-off'}>
            <label className="fa-item__main">
              <input type="checkbox" checked={included[item.id]} onChange={(e) => setIncluded((prev) => ({ ...prev, [item.id]: e.target.checked }))} />
              <span>
                <strong>{item.name}</strong>
                <small>
                  {item.portion} · P {item.protein * quantities[item.id]} g · C {item.carbs * quantities[item.id]} g · F {item.fat * quantities[item.id]} g
                </small>
              </span>
            </label>
            <div className="fs-stepper" role="group" aria-label={`Servings of ${item.name}`}>
              <button type="button" aria-label={`Fewer servings of ${item.name}`} disabled={!included[item.id] || quantities[item.id] <= MIN_QUANTITY} onClick={() => change(item.id, -0.5)}>
                <MinusIcon size={14} />
              </button>
              <output aria-live="polite">{quantities[item.id]}</output>
              <button type="button" aria-label={`More servings of ${item.name}`} disabled={!included[item.id] || quantities[item.id] >= MAX_QUANTITY} onClick={() => change(item.id, 0.5)}>
                <PlusIcon size={14} />
              </button>
            </div>
            <strong className="ap-tnum fa-item__kcal">{formatNumber(Math.round(item.kcal * quantities[item.id]))} kcal</strong>
          </li>
        ))}
      </ul>

      <p className="ap-label">Add to</p>
      <div className="ap-chips" role="group" aria-label="Meal">
        {MEAL_TYPES.map((m) => (
          <button key={m} type="button" className="ap-chip" aria-pressed={m === meal} onClick={() => setMeal(m)}>
            {MEAL_LABELS[m]}
          </button>
        ))}
      </div>

      <p className="fa-total" aria-live="polite">
        <strong className="ap-tnum">{formatNumber(Math.round(totals.kcal))} kcal</strong>
        <span>
          P {Math.round(totals.protein)} g · C {Math.round(totals.carbs)} g · F {Math.round(totals.fat)} g
        </span>
      </p>

      <div className="pf-dialog__actions">
        <button type="button" className="pf-btn pf-btn--secondary" onClick={onBack}>
          Cancel
        </button>
        <button type="button" className="pf-btn pf-btn--primary" disabled={chosen.length === 0} onClick={confirm}>
          Add {chosen.length === 1 ? '1 item' : `${chosen.length} items`} to diary
        </button>
      </div>
    </div>
  )
}
