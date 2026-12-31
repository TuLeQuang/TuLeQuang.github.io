import type { ProjectTrack } from '@/types'

/**
 * Dual-Lens Monograph reading order:
 * 1. Profile & Credentials (CV, Education/GPA, Experience, Awards)
 * 2. SRS-Platform (Full-bleed Obsidian Showcase)
 * 3. Dual-Lens Projects (Unified BA ↔ Fullstack Editorial Rows)
 * 4. 8-Domain Learning Ledger (Chronological Domain Mastery)
 * 5. Career & Capability Index (Unified Timeline & Typographic Stack)
 * 6. Contact & CV Download
 */
export const SECTION_IDS = [
  'all-about-me',
  'personal-projects',
  'dual-lens-projects',
  'domain-ledger',
  'career-monograph',
  'contact'
] as const
export type SectionId = (typeof SECTION_IDS)[number]

/** i18n key of each header link. */
export const SECTION_NAV_KEYS: Record<SectionId, string> = {
  'all-about-me': 'nav.galaxy',
  'personal-projects': 'nav.personalProjects',
  'dual-lens-projects': 'nav.projects',
  'domain-ledger': 'nav.domains',
  'career-monograph': 'nav.career',
  contact: 'nav.contact'
}

export const MOBILE_SECTION_ORDER: SectionId[] = [...SECTION_IDS]

export const navParams = (_id: SectionId): Record<string, number> => ({})

export const TRACK_SECTION: Record<ProjectTrack, SectionId> = {
  builder: 'dual-lens-projects',
  analyst: 'dual-lens-projects'
}

export const scrollToSection = (id: SectionId): void => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export const scrollToProject = (slug: string, track: ProjectTrack): void => {
  const el =
    document.getElementById(`project-${slug}`) ??
    document.getElementById(`${track}-${slug}`)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } else {
    scrollToSection(TRACK_SECTION[track])
  }
}
