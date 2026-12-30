/**
 * AI Chat Knowledge Base Auto-Scaffolder.
 *
 * Runs during `npm run cv:check`:
 * - Compares `content/cv.md` with `design/ai_chat/private_knowledge.yaml`.
 * - If a project or achievement is newly added to `content/cv.md` but missing in `private_knowledge.yaml`,
 *   it automatically generates the template keys with pre-filled metadata (role, tech, period, summary),
 *   so the developer only needs to fill in the deep-dive facts ([CẦN ĐIỀN]).
 * - Gracefully skips if `private_knowledge.yaml` does not exist (e.g. in GitHub Actions CI/CD).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseDocument } from 'yaml'
import type { CvSource } from './schema.ts'

export const PRIVATE_KNOWLEDGE_PATH = 'design/ai_chat/private_knowledge.yaml'

export interface ScaffoldResult {
  addedProjects: string[]
  addedPersonalProjects: string[]
  addedAchievements: string[]
  filePath: string
  skipped?: boolean
}

export function scaffoldAiKnowledge(source: CvSource, root = process.cwd()): ScaffoldResult {
  const filePath = resolve(root, PRIVATE_KNOWLEDGE_PATH)

  // Skip if file doesn't exist (e.g. on CI / GitHub Actions where design/ is gitignored)
  if (!existsSync(filePath)) {
    return { addedProjects: [], addedPersonalProjects: [], addedAchievements: [], filePath, skipped: true }
  }

  const rawYaml = readFileSync(filePath, 'utf8')
  const doc = parseDocument(rawYaml)

  const addedProjects: string[] = []
  const addedPersonalProjects: string[] = []
  const addedAchievements: string[] = []

  // 1. Ensure projects section exists
  if (!doc.has('projects')) {
    doc.set('projects', {})
  }

  for (const p of source.projects) {
    if (!doc.hasIn(['projects', p.slug])) {
      const titleVi = typeof p.title === 'object' ? (p.title.vi ?? p.title.en) : p.title
      const summaryVi = typeof p.summary === 'object' ? (p.summary.vi ?? p.summary.en) : p.summary
      const deliverablesStr = p.deliverables?.join(', ') ?? ''
      const techStr = p.tech?.join(', ') ?? ''

      doc.setIn(['projects', p.slug], {
        cv_id: p.slug,
        title: titleVi,
        period: p.period,
        company_customer: `${p.company} / ${p.customer}`,
        role_in_cv: `${p.role}${p.team ? ` (team ${p.team})` : ''}`,
        tech_stack: techStr,
        deliverables_in_cv: deliverablesStr,
        facts_from_cv: summaryVi,
        hardest_bottlenecks: '[CẦN ĐIỀN] Những bài toán khó nhất hoặc thách thức kỹ thuật / nghiệp vụ gặp phải trong dự án này là gì?',
        tu_solutions: '[CẦN ĐIỀN] Bạn đã giải quyết bài toán đó như thế nào? Thiết kế kiến trúc ra sao?',
        transition_highlight: '[CẦN ĐIỀN] Dự án này thể hiện năng lực gì của bạn (đặc biệt khi chuyển từ Dev sang BA)?'
      })
      addedProjects.push(p.slug)
    }
  }

  // 1b. Ensure personal_projects section exists when cv.md has PersonalProjects
  if (source.personalProjects.length > 0) {
    if (!doc.has('personal_projects')) {
      doc.set('personal_projects', {})
    }
    for (const p of source.personalProjects) {
      if (!doc.hasIn(['personal_projects', p.slug])) {
        const titleVi = p.title.vi ?? p.title.en
        const taglineVi = p.tagline.vi ?? p.tagline.en
        const roleVi = p.role.vi ?? p.role.en
        const summaryVi = p.summary.vi ?? p.summary.en
        doc.setIn(['personal_projects', p.slug], {
          cv_id: p.slug,
          title: `${titleVi} — ${taglineVi}`,
          period: p.period,
          url: p.url,
          role_in_cv: roleVi,
          tech_stack: p.tech.join(', '),
          facts_from_cv: summaryVi,
          hardest_bottlenecks: '[CẦN ĐIỀN] Lý do xây dựng và bài toán khó nhất gặp phải trong dự án cá nhân này là gì?',
          tu_solutions: '[CẦN ĐIỀN] Bạn đã thiết kế và giải quyết bài toán đó như thế nào?',
          transition_highlight: '[CẦN ĐIỀN] Sản phẩm này thể hiện lợi thế gì của bạn?'
        })
        addedPersonalProjects.push(p.slug)
      }
    }
  }

  // 2. Ensure achievements section exists
  if (!doc.has('achievements')) {
    doc.set('achievements', {})
  }

  for (const a of source.achievements) {
    if (!doc.hasIn(['achievements', a.id])) {
      doc.setIn(['achievements', a.id], {
        cv_id: a.id,
        title: a.title,
        company: a.company,
        project_linked: a.project ?? '',
        track: a.track,
        achievement_story: '[CẦN ĐIỀN] Bối cảnh và lý do đạt giải thưởng này là gì?'
      })
      addedAchievements.push(a.id)
    }
  }

  // 3. Write back preserving all formatting and comments
  if (addedProjects.length > 0 || addedPersonalProjects.length > 0 || addedAchievements.length > 0) {
    writeFileSync(filePath, doc.toString(), 'utf8')
  }

  return { addedProjects, addedPersonalProjects, addedAchievements, filePath }
}
