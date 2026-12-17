import type { Project } from '@/types/content'

const DOMAIN_LIKE_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i
const PRIVATE_HOST_RE = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.0\.0\.0|\[::1\])$/i

/**
 * Extracts a public HTTP(S) URL for the card's external link.
 * Uses `liveUrl` first, and also supports domain-style titles (e.g. "vinichomedia.com").
 */
export function resolveProjectLiveUrl(project: Pick<Project, 'liveUrl' | 'title'>): string | null {
  const raw = project.liveUrl?.trim() || (DOMAIN_LIKE_RE.test(project.title.trim()) ? project.title.trim() : '')
  if (!raw) return null

  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
    if (PRIVATE_HOST_RE.test(parsed.hostname)) return null
    return parsed.toString()
  } catch {
    return null
  }
}

/**
 * Preview image for a project card or hover thumbnail: only the cover uploaded in admin.
 * Returned as a list so the thumbnail can still fall back to its placeholder when empty.
 */
export function getProjectPreviewSources(project: Pick<Project, 'coverUrl'>): string[] {
  const cover = project.coverUrl?.trim()
  return cover ? [cover] : []
}
