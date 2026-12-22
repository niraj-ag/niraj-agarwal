import { useEffect } from 'react'

const SITE_ORIGIN = 'https://niraj-agarwal.vercel.app'

/** Keep the title and canonical URL in sync when the client-side route changes. */
export function usePageMetadata(title: string, path: '/' | '/contact') {
  useEffect(() => {
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    const openGraphUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')
    const previousTitle = document.title
    const previousCanonical = canonical?.href
    const previousOpenGraphUrl = openGraphUrl?.content
    const pageUrl = new URL(path, SITE_ORIGIN).toString()

    document.title = title
    if (canonical) canonical.href = pageUrl
    if (openGraphUrl) openGraphUrl.content = pageUrl

    return () => {
      document.title = previousTitle
      if (canonical && previousCanonical) canonical.href = previousCanonical
      if (openGraphUrl && previousOpenGraphUrl) openGraphUrl.content = previousOpenGraphUrl
    }
  }, [path, title])
}
