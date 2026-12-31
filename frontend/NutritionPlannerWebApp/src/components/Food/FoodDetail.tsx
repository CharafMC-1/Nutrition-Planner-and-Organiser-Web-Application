import { MEAL_LABELS, MEAL_TYPES } from '../../data/nutrition'
import type { Food, MealType } from '../../data/nutrition'
import { AlertIcon, CheckCircleIcon } from '../../pages/Login/icons'
import { PlusIcon } from '../../pages/Profile/icons'
import { HeartIcon, MinusIcon } from '../App/icons'
import { MacroDonut } from '../App/MacroDonut'

const MAX_QUANTITY = 10

interface FoodDetailProps {
  food: Food
  quantity: number
  meal: MealType
  favourite: boolean
  onQuantity: (quantity: number) => void
  onMeal: (meal: MealType) => void
  onFavourite: () => void
  onAdd: () => void
}

/** Right-hand panel of the food search: serving, meal, nutrition facts and the add button. */
export function FoodDetail({ food, quantity, meal, favourite, onQuantity, onMeal, onFavourite, onAdd }: FoodDetailProps) {
  const round = (n: number) => Math.round(n * 10) / 10
  const kcal = round(food.kcal * quantity)
  const facts: [string, string][] = [
    ['Protein', `${round(food.protein * quantity)} g`],
    ['Carbs', `${round(food.carbs * quantity)} g`],
    ['Fat', `${round(food.fat * quantity)} g`],
  ]
  // Only nutrients we actually know are shown
  if (food.calcium !== undefined) facts.push(['Calcium', `${round(food.calcium * quantity)} mg`])
  if (food.sugar !== undefined) facts.push(['Sugar', `${round(food.sugar * quantity)} g`])
  if (food.sodium !== undefined) facts.push(['Sodium', `${round(food.sodium * quantity)} mg`])
  // Share of calories from protein, carbs and fat (4, 4 and 9 kcal per gram) for the donut.
  const macroKcal = [food.protein * 4, food.carbs * 4, food.fat * 9]
  const macroShare = macroKcal.map((k) => (k / Math.max(1, macroKcal.reduce((a, b) => a + b, 0))) * 100)

  const tip = food.containsLactose ? 'Contains lactose — you’ve marked lactose as an intolerance. A lactose-free option is a safer pick.' : null

  return (
    <>
      <p className="ap-overline fs-detail__over">Selected food</p>
      <h2 className="fs-detail__name">{food.name}</h2>
      <p className="ap-card__sub fs-detail__brand">
        {food.brand}
        {food.fitsProfile && (
          <>
            {' '}
            · verified <CheckCircleIcon size={13} />
          </>
        )}
      </p>

      <div className="fs-detail__controls">
        <div>
          <span className="ap-label">Serving size</span>
          <p className="fs-detail__serving">{food.serving}</p>
        </div>
        <div>
          <span className="ap-label" id="fs-qty-label">
            Quantity
          </span>
          <div className="fs-stepper" role="group" aria-labelledby="fs-qty-label">
            <button type="button" aria-label="Decrease quantity" onClick={() => onQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1}>
              <MinusIcon size={14} />
            </button>
            <output aria-live="polite">{quantity}</output>
            <button type="button" aria-label="Increase quantity" onClick={() => onQuantity(Math.min(MAX_QUANTITY, quantity + 1))} disabled={quantity >= MAX_QUANTITY}>
              <PlusIcon size={14} />
            </button>
          </div>
        </div>
      </div>

      <p className="ap-label fs-detail__addto">Add to</p>
      <div className="ap-chips" role="group" aria-label="Meal">
        {MEAL_TYPES.map((m) => (
          <button key={m} type="button" className="ap-chip" aria-pressed={m === meal} onClick={() => onMeal(m)}>
            {MEAL_LABELS[m]}
          </button>
        ))}
      </div>

      <div className="fs-facts">
        <MacroDonut values={macroShare} size={92} stroke={12}>
          <strong>{kcal}</strong>
          <small>kcal</small>
        </MacroDonut>
        <dl>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd className="ap-tnum">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {tip && (
        <p className="fs-tip fs-tip--warn">
          <AlertIcon size={14} />
          {tip}
        </p>
      )}

      <div className="fs-detail__actions">
        <button type="button" className="pf-btn pf-btn--secondary" aria-pressed={favourite} onClick={onFavourite}>
          <HeartIcon size={15} /> {favourite ? 'In favourites' : 'Add to favourites'}
        </button>
        <button type="button" className="pf-btn pf-btn--primary" onClick={onAdd}>
          <PlusIcon size={15} /> Add to diary · {kcal} kcal
        </button>
      </div>
    </>
  )
}
