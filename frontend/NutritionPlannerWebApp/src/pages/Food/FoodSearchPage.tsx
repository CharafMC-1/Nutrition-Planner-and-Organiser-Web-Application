import { useCallback, useMemo, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { DemoNote } from '../../components/App/DemoNote'
import { CameraIcon, ScanIcon, SearchIcon, UtensilsIcon, XIcon } from '../../components/App/icons'
import { FoodDetail } from '../../components/Food/FoodDetail'
import { FoodFormDialog } from '../../components/Food/FoodFormDialog'
import type { FoodFormValues } from '../../components/Food/FoodFormDialog'
import { SuccessToast } from '../../components/Profile/SuccessToast'
import { FOODS, MEAL_LABELS, MEAL_TYPES } from '../../data/nutrition'
import type { Food, MealType } from '../../data/nutrition'
import { useDiary } from '../../hooks/useDiary'
import { usePersistentState } from '../../hooks/usePersistentState'
import { AlertIcon, InfoIcon, LeafIcon } from '../Login/icons'
import { PlusIcon } from '../Profile/icons'
import { APP_ROUTES } from '../Profile/routes'
import { validateAvatarFile } from '../Profile/validation'
import '../../styles/FoodPages.css'

const TABS = ['All results', 'Recent', 'Favourites', 'My recipes', 'Restaurants'] as const
type Tab = (typeof TABS)[number]
const BLANK_FOOD: FoodFormValues = { name: '', portion: '', kcal: 0, protein: 0, carbs: 0, fat: 0 }

type Notice = { tone: 'info' | 'error'; text: string } | null

function initialMeal(): MealType {
  const fromUrl = new URLSearchParams(window.location.search).get('meal')
  return MEAL_TYPES.find((m) => m === fromUrl) ?? 'snack'
}

function currentTime() {
  return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

/** Add Food / Search Food — blueprint screen 27 (PDF p. 39). */
export default function FoodSearchPage() {
  const { entries, addEntries, removeEntries } = useDiary()
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '')
  const [tab, setTab] = useState<Tab>('All results')
  const [favourites, setFavourites] = usePersistentState<string[]>('nouri.demo.favourites', [])
  const [customFoods, setCustomFoods] = usePersistentState<Food[]>('nouri.demo.customFoods', [])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [meal, setMeal] = useState<MealType>(initialMeal)
  const [notice, setNotice] = useState<Notice>(null)
  const [creating, setCreating] = useState(false)
  const [toast, setToast] = useState<{ message: string; undo: () => void } | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])
  const photoInput = useRef<HTMLInputElement>(null)

  const catalogue = useMemo(() => [...FOODS, ...customFoods], [customFoods])
  const recentNames = useMemo(() => new Set(entries.map((e) => e.name)), [entries])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base =
      tab === 'Recent' ? catalogue.filter((f) => recentNames.has(f.name))
      : tab === 'Favourites' ? catalogue.filter((f) => favourites.includes(f.id))
      : tab === 'My recipes' ? customFoods
      : tab === 'Restaurants' ? []
      : q === '' ? catalogue.filter((f) => recentNames.has(f.name) || favourites.includes(f.id)) // before typing: recent & favourites
      : catalogue
    return q === '' ? base : base.filter((f) => `${f.name} ${f.brand}`.toLowerCase().includes(q))
  }, [catalogue, customFoods, favourites, query, recentNames, tab])

  const selected = catalogue.find((f) => f.id === selectedId) ?? null

  function select(food: Food) {
    setSelectedId(food.id)
    setQuantity(1)
  }

  function addToDiary(food: Food, qty: number) {
    const ids = addEntries([
      {
        meal,
        time: currentTime(),
        name: food.name,
        portion: qty === 1 ? food.serving : `${qty} × ${food.serving}`,
        kcal: food.kcal * qty,
        protein: food.protein * qty,
        carbs: food.carbs * qty,
        fat: food.fat * qty,
      },
    ])
    setToast({ message: `Added to ${MEAL_LABELS[meal]}`, undo: () => removeEntries(ids) })
  }

  function toggleFavourite(food: Food) {
    setFavourites((prev) => (prev.includes(food.id) ? prev.filter((id) => id !== food.id) : [...prev, food.id]))
  }

  function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // allow choosing the same file again
    if (!file) return
    const problem = validateAvatarFile(file) // same limits as profile photos: JPG/PNG, max 5 MB
    setNotice(
      problem
        ? { tone: 'error', text: problem }
        : { tone: 'info', text: `Photo “${file.name}” received. Food recognition isn’t connected yet — search for the food by name instead.` },
    )
  }

  function createCustom(values: FoodFormValues) {
    const food: Food = {
      id: `c${Date.now()}`,
      name: values.name,
      brand: 'My recipe',
      serving: values.portion,
      kcal: values.kcal,
      protein: values.protein,
      carbs: values.carbs,
      fat: values.fat,
      calcium: 0,
      sugar: 0,
      sodium: 0,
    }
    setCustomFoods((prev) => [food, ...prev])
    setCreating(false)
    setTab('My recipes')
    select(food)
    setToast({ message: `“${food.name}” saved to My recipes`, undo: () => setCustomFoods((prev) => prev.filter((f) => f.id !== food.id)) })
  }

  const emptyTitle = tab === 'Restaurants' ? 'No restaurant foods yet' : query ? 'No foods match your search' : 'Nothing here yet'
  const emptyText =
    tab === 'Restaurants'
      ? 'Restaurant menus will show up here once they’re available.'
      : query
        ? 'Try another word, or add it yourself.'
        : 'Start typing to search, or add foods to your favourites.'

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
      <DemoNote>Sample foods from the design. Your diary and custom foods stay in this browser and aren&rsquo;t sent to a server.</DemoNote>
      <div className="fs-grid">
        <section className="ap-card fs-results" aria-label="Search foods">
          <div className="fs-search">
            <div className="fs-search__field">
              <SearchIcon size={16} />
              <input type="search" aria-label="Search foods" placeholder="Search foods, brands…" value={query} onChange={(e) => setQuery(e.target.value)} />
              {query && (
                <button type="button" className="fs-search__clear" aria-label="Clear search" onClick={() => setQuery('')}>
                  <XIcon size={14} />
                </button>
              )}
            </div>
            <button type="button" className="pf-btn pf-btn--secondary" onClick={() => setNotice({ tone: 'info', text: 'Barcode scanning isn’t available yet. Search for the food by name instead.' })}>
              <ScanIcon size={15} /> Scan
            </button>
            <button type="button" className="pf-btn pf-btn--secondary" onClick={() => photoInput.current?.click()}>
              <CameraIcon size={15} /> Photo
            </button>
            <input ref={photoInput} type="file" accept="image/jpeg,image/png" className="pf-sr-only" tabIndex={-1} aria-hidden="true" onChange={handlePhoto} />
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
              <button key={t} type="button" role="tab" aria-selected={t === tab} className="fs-tabs__item" onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>

          <p className="ap-card__sub fs-count">
            {results.length} result{results.length === 1 ? '' : 's'}
            {tab === 'All results' && query.trim() === '' ? ' · your recent & favourite foods' : ' · sorted by best match for your profile'}
          </p>

          {results.length === 0 ? (
            <div className="ap-state">
              <span className="ap-state__icon">
                <SearchIcon size={22} />
              </span>
              <h3>{emptyTitle}</h3>
              <p>{emptyText}</p>
              {tab !== 'Restaurants' && (
                <button type="button" className="pf-btn pf-btn--soft" onClick={() => setCreating(true)}>
                  <PlusIcon size={14} /> Create custom food
                </button>
              )}
            </div>
          ) : (
            <ul className="fs-list">
              {results.map((food) => (
                <li key={food.id}>
                  <div className={`fs-row${food.id === selectedId ? ' is-selected' : ''}`}>
                    <button type="button" className="fs-row__main" onClick={() => select(food)} aria-pressed={food.id === selectedId}>
                      <span className="fs-row__icon">{food.fitsProfile ? <LeafIcon size={16} /> : <UtensilsIcon size={16} />}</span>
                      <span className="fs-row__text">
                        <strong>{food.name}</strong>
                        <span>
                          {food.brand} · {food.serving}
                        </span>
                      </span>
                      {food.containsLactose && <span className="ap-badge ap-badge--red">Contains lactose</span>}
                      {food.fitsProfile && <span className="ap-badge ap-badge--green">Fits your profile</span>}
                      <strong className="ap-tnum fs-row__kcal">{food.kcal} kcal</strong>
                    </button>
                    <button type="button" className="ap-icon-btn" aria-label={`Add ${food.name} to ${MEAL_LABELS[meal]}`} onClick={() => addToDiary(food, 1)}>
                      <PlusIcon size={15} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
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
              favourite={favourites.includes(selected.id)}
              onQuantity={setQuantity}
              onMeal={setMeal}
              onFavourite={() => toggleFavourite(selected)}
              onAdd={() => addToDiary(selected, quantity)}
            />
          )}
        </aside>
      </div>

      <FoodFormDialog open={creating} title="Create custom food" submitLabel="Save food" initial={BLANK_FOOD} onCancel={() => setCreating(false)} onSubmit={createCustom} />
      <SuccessToast message={toast?.message ?? null} onDismiss={dismissToast} action={toast ? { label: 'Undo', onClick: toast.undo } : undefined} />
    </AppPage>
  )
}
