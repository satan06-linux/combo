import { useEffect } from 'react'

/**
 * Sets document title and basic meta tags for a page.
 * Call at the top of any page component.
 *
 * @param {string} title       - Full page title
 * @param {string} description - Meta description (≤160 chars)
 * @param {string[]} [keywords] - Optional keyword array
 */
export function useSEO(title, description, keywords = []) {
  useEffect(() => {
    // Title
    document.title = title

    const setMeta = (name, content, prop = false) => {
      const attr = prop ? 'property' : 'name'
      let el = document.querySelector(`meta[${attr}="${name}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, name)
        document.head.appendChild(el)
      }
      el.setAttribute('content', content)
    }

    setMeta('description', description)
    if (keywords.length) setMeta('keywords', keywords.join(', '))
    setMeta('og:title', title, true)
    setMeta('og:description', description, true)
    setMeta('og:type', 'website', true)
    setMeta('twitter:card', 'summary_large_image')
    setMeta('twitter:title', title)
    setMeta('twitter:description', description)
  }, [title, description])
}
