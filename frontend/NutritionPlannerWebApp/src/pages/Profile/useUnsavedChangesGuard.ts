import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'

/**
 * Warns before leaving the page with unsaved edits: the browser's own prompt on
 * reload / close / external links, and an in-page dialog for same-site links.
 */
export function useUnsavedChangesGuard(dirty: boolean) {
  const [pendingHref, setPendingHref] = useState<string | null>(null)
  const bypass = useRef(false)

  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (bypass.current) return
      event.preventDefault()
      event.returnValue = '' // older browsers need this to show the prompt
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  /** Attach with onClickCapture on the page root. */
  function handleClickCapture(event: MouseEvent<HTMLElement>) {
    if (!dirty || event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]')
    if (!link || link.target === '_blank' || link.hasAttribute('download')) return
    const url = new URL(link.href, window.location.href)
    if (url.origin !== window.location.origin) return // external: the beforeunload prompt covers it
    if (url.pathname === window.location.pathname && url.search === window.location.search) return
    event.preventDefault()
    setPendingHref(url.href)
  }

  function leave() {
    if (!pendingHref) return
    bypass.current = true
    window.location.assign(pendingHref)
  }

  return { pendingHref, handleClickCapture, keepEditing: () => setPendingHref(null), leave }
}
