import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

/** Horizontally scrolling area that fades out its right edge while more content is hidden there. */
export function ScrollHint({ children, className }: { children: ReactNode; className?: string }) {
  const scroller = useRef<HTMLDivElement>(null)
  const [moreOnRight, setMoreOnRight] = useState(false)

  useEffect(() => {
    const element = scroller.current
    if (!element) return
    const update = () => setMoreOnRight(element.scrollLeft + element.clientWidth < element.scrollWidth - 1)
    update()
    element.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => {
      element.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [])

  return (
    <div className={`ap-scrollhint${moreOnRight ? ' has-more' : ''}${className ? ` ${className}` : ''}`}>
      <div className="ap-scrollhint__area" ref={scroller}>
        {children}
      </div>
    </div>
  )
}
