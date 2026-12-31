import { useCallback, useEffect, useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { ErrorNotice, LoadingBlock } from '../../components/App/DataState'
import { CameraIcon, ScanIcon, SearchIcon, UtensilsIcon, XIcon } from '../../components/App/icons'
import { FoodDetail } from '../../components/Food/FoodDetail'
import { FoodPhotoDialog } from '../../components/Food/FoodPhotoDialog'
import { FoodFormDialog } from '../../components/Food/FoodFormDialog'
import type { FoodFormValues } from '../../components/Food/FoodFormDialog'
import { SuccessToast } from '../../components/Profile/SuccessToast'
import { MEAL_LABELS, MEAL_TYPES } from '../../data/nutrition'
import type { MealType } from '../../data/nutrition'
import { useApiData } from '../../hooks/useApiData'
import { addDiaryEntry, createCustomFood, nowServerTime, removeCustomFood, removeDiaryEntry, searchFoods, setFoodFavourite, shortDateLabel, todayIso } from '../../services/diaryService'
import type { CatalogueFood, FoodTab } from '../../services/diaryService'
import { AlertIcon, InfoIcon } from '../Login/icons'
import { PlusIcon } from '../Profile/icons'
import { APP_ROUTES } from '../Profile/routes'
import '../../styles/FoodPages.css'

const TABS: { id: FoodTab; label: string }[] = [
  { id: 'all', label: 'All results' },
  { id: 'recent', label: 'Recent' },
  { id: 'favourites', label: 'Favourites' },
  { id: 'custom', label: 'My recipes' },
]
const BLANK_FOOD: FoodFormValues = { name: '', portion: '', kcal: 0, protein: 0, carbs: 0, fat: 0 }
const SEARCH_DELAY_MS = 250

type Notice = { tone: 'info' | 'error'; text: string } | null

const params = () => new URLSearchParams(window.location.search)

function initialMeal(): MealType {
  const fromUrl = params().get('meal')
  return MEAL_TYPES.find((m) => m === fromUrl) ?? 'snack'
}

function initialDate(): string {
  const fromUrl = params().get('date')
  return fromUrl && /^\d{4}-\d{2}-\d{2}$/.test(fromUrl) ? fromUrl : todayIso()
}

const round2 = (n: number) => Math.round(n * 100) / 100

/** Add Food: search the food catalogue and your own foods, then log them to a meal. */
export default function FoodSearchPage() {
  const [date] = useState(initialDate)
  const [query, setQuery] = useState(() => params().get('q') ?? '')
  const [searchText, setSearchText] = useState(query)
  const [tab, setTab] = useState<FoodTab>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [meal, setMeal] = useState<MealType>(initialMeal)
  const [notice, setNotice] = useState<Notice>(null)
  const [creating, setCreating] = useState(false)
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])
  const [photoOpen, setPhotoOpen] = useState(false)

  // Search the server shortly after the user stops typing
  useEffect(() => {
    const timer = setTimeout(() => setSearchText(query.trim()), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [query])

  const foods = useApiData(() => searchFoods(searchText, tab), [searchText, tab])
  const results = foods.data ?? []
  const selected = results.find((f) => f.id === selectedId) ?? null

  function select(food: CatalogueFood) {
    setSelectedId(food.id)
    setQuantity(1)
  }

  async function addToDiary(food: CatalogueFood, qty: number) {
    try {
      const entry = await addDiaryEntry(date, {
        meal,
        time: nowServerTime(),
        name: food.name,
        portion: qty === 1 ? food.serving : `${qty} × ${food.serving}`,
        kcal: round2(food.kcal * qty),
        protein: round2(food.protein * qty),
        carbs: round2(food.carbs * qty),
        fat: round2(food.fat * qty),
        // Catalogue foods are per 100 g, so the weight is known and the entry links to the ingredient
        ...(food.ingredientId ? { grams: 100 * qty, ingredientId: food.ingredientId } : {}),
      })
      const where = date === todayIso() ? MEAL_LABELS[meal] : `${MEAL_LABELS[meal]} on ${shortDateLabel(date)}`
      setToast({ message: `Added to ${where}`, undo: () => void removeDiaryEntry(entry.id).then(() => setToast({ message: 'Removed again' }), () => setToast({ message: 'Couldn’t undo that. Remove it from your diary instead.' })) })
    } catch {
      setNotice({ tone: 'error', text: 'We couldn’t add that food to your diary. Please try again.' })
    }
  }

  async function toggleFavourite(food: CatalogueFood) {
    try {
      await setFoodFavourite(food.id, !food.favourite)
      foods.reload()
    } catch {
      setNotice({ tone: 'error', text: 'We couldn’t update your favourites. Please try again.' })
    }
  }

  async function createCustom(values: FoodFormValues) {
    try {
      const food = await createCustomFood({ name: values.name, serving: values.portion, kcal: values.kcal, protein: values.protein, carbs: values.carbs, fat: values.fat })
      setCreating(false)
      setQuery('')
      setSearchText('')
      setTab('custom')
      setSelectedId(food.id)
      setQuantity(1)
      setToast({ message: `“${food.name}” saved to My recipes`, undo: () => void removeCustomFood(food.id).then(() => foods.reload(), () => setToast({ message: 'Couldn’t undo that.' })) })
    } catch {
      setCreating(false)
      setNotice({ tone: 'error', text: 'We couldn’t save that food. Please try again.' })
    }
  }

  const emptyTitle = searchText ? 'No foods match your search' : tab === 'all' ? 'No foods yet' : 'Nothing here yet'
  const emptyText = searchText
    ? 'Try another word, or create the food yourself.'
    : tab === 'all'
      ? 'The food catalogue has no entries yet. Create a custom food with the values from its label and log it.'
      : tab === 'custom'
        ? 'Foods you create show up here.'
        : tab === 'favourites'
          ? 'Mark a food as a favourite to find it here quickly.'
          : 'Foods you log show up here.'

  return (
    <AppPage
      active="foodDiary"
      title="Add Food"
      breadcrumb={[{ label: 'Food Diary', href: APP_ROUTES.foodDiary }, { label: 'Add food' }]}
      actions={
        <button type="button" className="pf-btn pf-btn--ghost" onClick={() => setCreating(true)}>
          <PlusIcon size={15} /> Create custom food
        </button>
      }
    >
      <div className="fs-grid">
        <section className="ap-card fs-results" aria-label="Search foods">
          <div className="fs-search">
            <div className="fs-search__field">
              <SearchIcon size={16} />
              <input type="search" aria-label="Search foods" placeholder="Search foods…" value={query} onChange={(e) => setQuery(e.target.value)} />
              {query && (
                <button type="button" className="fs-search__clear" aria-label="Clear search" onClick={() => setQuery('')}>
                  <XIcon size={14} />
                </button>
              )}
            </div>
            <button type="button" className="pf-btn pf-btn--secondary" onClick={() => setNotice({ tone: 'info', text: 'Barcode scanning isn’t available yet. Search for the food by name instead.' })}>
              <ScanIcon size={15} /> Scan
            </button>
            <button type="button" className="pf-btn pf-btn--secondary" onClick={() => setPhotoOpen(true)}>
              <CameraIcon size={15} /> Photo
            </button>
          </div>

          {notice && (
            <div className={`pf-banner pf-banner--${notice.tone} fs-notice`} role={notice.tone === 'error' ? 'alert' : 'status'}>
              {notice.tone === 'error' ? <AlertIcon /> : <InfoIcon />}
              <p>{notice.text}</p>
              <button type="button" className="fs-notice__close" aria-label="Dismiss" onClick={() => setNotice(null)}>
                <XIcon size={14} />
              </button>
            </div>
          )}

          <div className="fs-tabs" role="tablist" aria-label="Result types">
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={t.id === tab} className="fs-tabs__item" onClick={() => setTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>

          {foods.failed ? (
            <ErrorNotice message="We couldn’t load foods." onRetry={foods.reload} />
          ) : foods.loading ? (
            <LoadingBlock label="Loading foods…" height={220} />
          ) : (
            <>
              <p className="ap-card__sub fs-count">
                {results.length} result{results.length === 1 ? '' : 's'}
              </p>

              {results.length === 0 ? (
                <div className="ap-state">
                  <span className="ap-state__icon">
                    <SearchIcon size={22} />
                  </span>
                  <h3>{emptyTitle}</h3>
                  <p>{emptyText}</p>
                  <button type="button" className="pf-btn pf-btn--soft" onClick={() => setCreating(true)}>
                    <PlusIcon size={14} /> Create custom food
                  </button>
                </div>
              ) : (
                <ul className="fs-list">
                  {results.map((food) => (
                    <li key={food.id}>
                      <div className={`fs-row${food.id === selectedId ? ' is-selected' : ''}`}>
                        <button type="button" className="fs-row__main" onClick={() => select(food)} aria-pressed={food.id === selectedId}>
                          <span className="fs-row__icon">
                            <UtensilsIcon size={16} />
                          </span>
                          <span className="fs-row__text">
                            <strong>{food.name}</strong>
                            <span>
                              {food.brand} · {food.serving}
                            </span>
                          </span>
                          <strong className="ap-tnum fs-row__kcal">{food.kcal} kcal</strong>
                        </button>
                        <button type="button" className="ap-icon-btn" aria-label={`Add ${food.name} to ${MEAL_LABELS[meal]}`} onClick={() => void addToDiary(food, 1)}>
                          <PlusIcon size={15} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </section>

        <aside className="ap-card fs-detail" aria-label="Selected food">
          {selected === null ? (
            <div className="ap-state">
              <span className="ap-state__icon">
                <UtensilsIcon size={22} />
              </span>
              <h3>Pick a food</h3>
              <p>Choose a result to see its nutrition and add it to your diary.</p>
            </div>
          ) : (
            <FoodDetail
              food={selected}
              quantity={quantity}
              meal={meal}
              favourite={selected.favourite}
              onQuantity={setQuantity}
              onMeal={setMeal}
              onFavourite={() => void toggleFavourite(selected)}
              onAdd={() => void addToDiary(selected, quantity)}
            />
          )}
        </aside>
      </div>

      <FoodPhotoDialog
        open={photoOpen}
        onClose={() => setPhotoOpen(false)}
        onConfirm={() => setNotice({ tone: 'info', text: 'Food photo analysis isn’t available yet, so nothing was added to your diary. Search for the food, or create a custom food instead.' })}
      />
      <FoodFormDialog open={creating} title="Create custom food" submitLabel="Save food" initial={BLANK_FOOD} onCancel={() => setCreating(false)} onSubmit={(v) => void createCustom(v)} />
      <SuccessToast message={toast?.message ?? null} onDismiss={dismissToast} action={toast?.undo ? { label: 'Undo', onClick: toast.undo } : undefined} />
    </AppPage>
  )
}
