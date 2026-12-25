import { SparkleIcon } from '../../pages/Login/icons'
import { ChatIcon } from '../../pages/Profile/icons'
import { APP_ROUTES } from '../../pages/Profile/routes'
import { DropletIcon, HeartIcon, UtensilsIcon } from '../App/icons'

// Sample recommendations from the blueprint — each pairs the suggestion with its reason.
const TIPS = [
  { icon: <UtensilsIcon size={16} />, tone: 'green', title: 'Add 28 g protein at dinner', reason: 'Swap rice for lentils to hit your protein goal.' },
  { icon: <DropletIcon size={16} />, tone: 'blue', title: 'You’re 700 ml behind on water', reason: 'Drink a glass before your 4:30 PM snack.' },
  { icon: <HeartIcon size={16} />, tone: 'mango', title: 'Great low-GI day 🎉', reason: 'Avg. glycemic load 9 per meal — keep it up.' },
]

export function AiRecommendations() {
  return (
    <section className="ap-card ap-card--ai dash-ai" aria-labelledby="dash-ai-title">
      <div className="ap-card__head">
        <div className="ap-row">
          <span className="dash-ai__icon">
            <SparkleIcon size={16} />
          </span>
          <h2 id="dash-ai-title" className="ap-card__title">
            AI recommendations
          </h2>
        </div>
        <span className="ap-card__sub">3 new</span>
      </div>
      <ul className="dash-ai__list">
        {TIPS.map((tip) => (
          <li key={tip.title} className="dash-ai__item">
            <span className={`dash-ai__tip-icon dash-ai__tip-icon--${tip.tone}`}>{tip.icon}</span>
            <div>
              <strong>{tip.title}</strong>
              <p>{tip.reason}</p>
            </div>
          </li>
        ))}
      </ul>
      <a className="pf-btn pf-btn--soft dash-ai__cta" href={APP_ROUTES.assistant}>
        <ChatIcon size={15} />
        Ask the AI assistant
      </a>
    </section>
  )
}
