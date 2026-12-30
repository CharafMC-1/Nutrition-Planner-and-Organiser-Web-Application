import { useState } from 'react'
import { AppPage } from '../../components/App/AppPage'
import { DemoNote } from '../../components/App/DemoNote'
import { FoodImageDropzone } from '../../components/Assistant/FoodImageDropzone'
import { FoodImagePreview } from '../../components/Assistant/FoodImagePreview'
import { NoFoodImageState } from '../../components/Assistant/NoFoodImageState'
import { useFoodPhoto } from '../../hooks/useFoodPhoto'
import { AlertIcon, InfoIcon } from '../Login/icons'
import '../../styles/AssistantPage.css'

/**
 * AI Assistant: choose a food image and (later) have it analysed.
 * Frontend only: the image stays in the browser and no analysis service is connected.
 */
export default function AssistantPage() {
  const { photo, error, select, clear } = useFoodPhoto()
  const [analysisRequested, setAnalysisRequested] = useState(false)

  function handleSelect(file: File | undefined) {
    setAnalysisRequested(false)
    select(file)
  }

  function handleRemove() {
    setAnalysisRequested(false)
    clear()
  }

  return (
    <AppPage active="assistant" title="AI Assistant" subtitle="Upload a photo of your meal to analyze it." breadcrumb={[{ label: 'AI Assistant' }]}>
      <DemoNote>Food image analysis isn&rsquo;t connected yet. Your image stays in this browser and isn&rsquo;t uploaded anywhere.</DemoNote>

      <section className="ap-card as-card" aria-label="Food image analysis">
        <FoodImageDropzone onSelect={handleSelect} />

        {error && (
          <div className="pf-banner pf-banner--error" role="alert">
            <AlertIcon />
            <p>{error}</p>
          </div>
        )}

        {photo && <FoodImagePreview photo={photo} onRemove={handleRemove} />}

        <button type="button" className="pf-btn pf-btn--primary pf-btn--lg as-analyze" disabled={!photo} onClick={() => setAnalysisRequested(true)}>
          Analyze Food
        </button>

        {analysisRequested && (
          <div className="pf-banner pf-banner--info" role="status">
            <InfoIcon />
            <p>Food analysis isn&rsquo;t available yet, so nothing was analyzed. Your image was not uploaded.</p>
          </div>
        )}

        {!photo && <NoFoodImageState />}
      </section>
    </AppPage>
  )
}
