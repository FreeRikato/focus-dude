export function extractHostname(url: string): string {
  try {
    const u = new URL(url.startsWith('http') ? url : `https://${url}`)
    return u.hostname.replace(/^www\./, '')
  } catch {
    return url.replace(/^www\./, '').toLowerCase()
  }
}

export function isBlockedSite(url: string, blockedList: string[]): boolean {
  const hostname = extractHostname(url)
  return blockedList.some((site) => {
    const clean = site.replace(/^www\./, '').toLowerCase()
    return (
      hostname === clean ||
      hostname.endsWith(`.${clean}`) ||
      clean.endsWith(`.${hostname}`)
    )
  })
}

export function getChallengeUrl(site: string, violations: number, tier: number): string {
  const extId = chrome.runtime.id
  const base = `chrome-extension://${extId}/index-challenge.html`
  const params = new URLSearchParams({ site, violations: String(violations), tier: String(tier) })
  return `${base}?${params.toString()}`
}
