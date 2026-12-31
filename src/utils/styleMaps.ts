import type { ClusterAccent, DomainColor, Project, ProjectDomain, ProjectRole, RoleStyle, SkillCategory, SocialIcon } from '@/types'
import { cvMeta } from '@/composables/useCv'

/**
 * Editorial colour palettes for Dual-Lens Monograph.
 * Literal class strings stay in this file so Tailwind generates them.
 */
const DOMAIN_PALETTE: Record<DomainColor, { chip: string; dot: string }> = {
  ai: { chip: 'bg-domain-ai-bg text-domain-ai-text border border-pine-border', dot: 'bg-domain-ai' },
  logistics: { chip: 'bg-domain-logistics-bg text-domain-logistics-text border border-[#c5d9e6]', dot: 'bg-domain-logistics' },
  iot: { chip: 'bg-domain-iot-bg text-domain-iot-text border border-[#bfe0dd]', dot: 'bg-domain-iot' },
  warehouse: { chip: 'bg-domain-warehouse-bg text-domain-warehouse-text border border-[#e6cfb9]', dot: 'bg-domain-warehouse' },
  adtech: { chip: 'bg-domain-adtech-bg text-domain-adtech-text border border-[#e6c5cb]', dot: 'bg-domain-adtech' },
  supplychain: { chip: 'bg-domain-supplychain-bg text-domain-supplychain-text border border-[#c4decb]', dot: 'bg-domain-supplychain' },
  crm: { chip: 'bg-domain-crm-bg text-domain-crm-text border border-[#c8d0e0]', dot: 'bg-domain-crm' },
  hrtech: { chip: 'bg-domain-hrtech-bg text-domain-hrtech-text border border-[#dfd6be]', dot: 'bg-domain-hrtech' }
}

const ROLE_PALETTE: Record<RoleStyle, string> = {
  purple: 'bg-pine-soft text-pine border border-pine-border',
  gradient: 'bg-ink text-ivory border border-ink',
  green: 'bg-pine-soft text-pine border border-pine-border',
  blue: 'bg-sienna-soft text-sienna border border-sienna-border'
}

const mapValues = <T, R>(record: Record<string, T>, fn: (value: T) => R): Record<string, R> =>
  Object.fromEntries(Object.entries(record).map(([key, value]) => [key, fn(value)]))

/** Tailwind classes per domain badge (tokens defined in style.css @theme). */
export const domainStyles: Record<ProjectDomain, { chip: string; dot: string }> = mapValues(cvMeta.domains, d => DOMAIN_PALETTE[d.color])

export const domainIcons: Record<ProjectDomain, string> = mapValues(cvMeta.domains, d => d.icon)

export const roleStyles: Record<ProjectRole, string> = mapValues(cvMeta.roles, r => ROLE_PALETTE[r.style])

/** Dual role (BA + Dev) = role styled `gradient` in content/cv.md › Dictionaries › roles. */
export const isDualRole = (role: ProjectRole): boolean => cvMeta.roles[role]?.style === 'gradient'

/** Skill accent mapping for Monograph light surfaces. */
export const accentStyles: Record<
  ClusterAccent,
  { text: string; chip: string; stroke: string; border: string; lightText: string; lightBar: string; lightRing: string }
> = {
  primary: {
    text: 'text-pine', chip: 'bg-pine-soft text-pine', stroke: 'var(--color-pine)',
    border: 'border-pine-border hover:border-pine',
    lightText: 'text-pine', lightBar: 'bg-pine', lightRing: 'ring-pine/40'
  },
  secondary: {
    text: 'text-sienna', chip: 'bg-sienna-soft text-sienna', stroke: 'var(--color-sienna)',
    border: 'border-sienna-border hover:border-sienna',
    lightText: 'text-sienna', lightBar: 'bg-sienna', lightRing: 'ring-sienna/40'
  },
  tertiary: {
    text: 'text-ochre', chip: 'bg-ochre-soft text-ochre', stroke: 'var(--color-ochre)',
    border: 'border-ochre-border hover:border-ochre',
    lightText: 'text-ochre', lightBar: 'bg-ochre', lightRing: 'ring-ochre/40'
  },
  iot: {
    text: 'text-domain-iot-text', chip: 'bg-domain-iot-bg text-domain-iot-text', stroke: 'var(--color-domain-iot)',
    border: 'border-[#bfe0dd] hover:border-domain-iot',
    lightText: 'text-domain-iot-text', lightBar: 'bg-domain-iot', lightRing: 'ring-domain-iot/40'
  }
}

/** Technology keywords that belong to each skill category (content/cv.md › Skills › clusters.<id>.keywords). */
export const skillKeywords: Record<SkillCategory, string[]> = cvMeta.skillKeywords

export const techMatchesSkill = (tech: string, category: SkillCategory): boolean =>
  skillKeywords[category].includes(tech)

export const projectMatchesSkill = (project: Project, category: SkillCategory): boolean =>
  category === 'analysis'
    ? (project.deliverables?.length ?? 0) > 0
    : project.technologies.some(tech => techMatchesSkill(tech, category))

/** Reverse lookup: which skill node owns a technology (for Smart Tag clicks). */
export const categoryOfTech = (tech: string): SkillCategory | undefined =>
  (Object.keys(skillKeywords) as SkillCategory[]).find(c => skillKeywords[c].includes(tech))

/** Material Symbols used for each social platform. */
export const socialIcons: Record<SocialIcon, string> = {
  github: 'code',
  linkedin: 'work',
  facebook: 'public'
}

/** "0986685827" → "0986 685 827" */
export const formatPhone = (phone: string): string => phone.replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3')
