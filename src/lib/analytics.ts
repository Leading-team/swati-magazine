type Gtag = (...args: unknown[]) => void

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: Gtag
  }
}

let lastTrackedPagePath: string | null = null

export function initializeGoogleAnalytics(measurementId: string | undefined) {
  if (!measurementId) return

  window.dataLayer = window.dataLayer || []
  window.gtag = (...args: unknown[]) => {
    window.dataLayer?.push(args)
  }

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  script.addEventListener('error', () => {
    console.error('Failed to load the Google Analytics script.')
  })
  document.head.appendChild(script)

  window.gtag('js', new Date())
  window.gtag('config', measurementId, { send_page_view: false })
}

export function trackPageView() {
  if (typeof window.gtag !== 'function') return

  const pagePath = `${window.location.pathname}${window.location.search}${window.location.hash}`
  if (pagePath === lastTrackedPagePath) return
  lastTrackedPagePath = pagePath

  window.gtag('event', 'page_view', {
    page_path: pagePath,
    page_location: window.location.href,
    page_title: document.title,
  })
}
