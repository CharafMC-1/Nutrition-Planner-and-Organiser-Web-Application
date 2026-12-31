import { ChatIcon } from '../../pages/Profile/icons'
import { APP_ROUTES } from '../../pages/Profile/routes'

/**
 * AI recommendations card. Recommendations aren't connected yet, so the card says so instead of
 * showing made-up advice; the link to the AI assistant stays in place.
 */
export function AiRecommendations() {
  return (
    <section className="ap-card ap-card--ai dash-ai" aria-labelledby="dash-ai-title">
      <div className="ap-card__head">
        <div className="ap-row">
          <h2 id="dash-ai-title" className="ap-card__title">
            AI recommendations
          </h2>
        </div>
      </div>
      <p className="ap-card__sub">Personalised recommendations aren’t available yet. They will appear here once the AI assistant is connected.</p>
      <a className="pf-btn pf-btn--soft dash-ai__cta" href={APP_ROUTES.assistant}>
        <ChatIcon size={15} />
        Ask the AI assistant
      </a>
    </section>
  )
}
