/**
 * Generates a standalone, bilingual (VI / EN), print-ready A4 HTML CV directly from CvData (content/cv.md),
 * harmonized with the "Dual-Lens Monograph" visual identity of the main portfolio:
 * Gallery Ivory chrome, Plus Jakarta Sans + Be Vietnam Pro + IBM Plex Mono typography,
 * Forest Pine (#1B4332) BA lens, Burnt Sienna (#A63D1F) Fullstack Tech lens,
 * Ochre (#8C5A10) honors, and an Obsidian Ink flagship band for SRS-Platform.
 *
 * All colors use standard hex/rgba (no oklch/color-mix) so both `html2pdf.js` (html2canvas)
 * and native browser `window.print()` render identically to crisp A4 PDFs.
 *
 * Served live at `/cv.html` in dev mode and emitted as `dist/cv.html` at build time by `vite-plugin-cv.ts`.
 */
import type { CvContent, CvData, Locale, PersonalProject, Project, Skill, SkillCategory } from '../src/types/index.ts'

const PORTFOLIO_URL = 'https://lqtu.stream/'

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const formatPhone = (phone: string): string => phone.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3')

const skillYears = (skill: Skill, currentYear: number): number =>
  Math.max(1, (skill.until ?? currentYear) - skill.since)

interface Labels {
  backToPortfolio: string
  printPdf: string
  roleTransition: (from: string, to: string) => string
  phone: string
  email: string
  address: string
  portfolio: string
  website: string
  statDev: string
  statBa: string
  statProjects: string
  statDomains: string
  statAwards: string
  educationTitle: string
  major: string
  gpa: string
  experienceTitle: string
  present: string
  keyClients: string
  skillsTitle: string
  technicalSkills: string
  knowledgeAndBa: string
  analysisCoreLabel: string
  deliverableKitLabel: string
  domainsCoveredLabel: string
  projectsTitle: string
  personalProjectsTitle: string
  flagshipBadge: string
  keyHighlights: string
  teamSize: string
  deliverables: string
  technologiesUsed: string
  yearsShort: (n: number) => string
  yearsExp: (n: number) => string
  skillCategoryLabel: Record<SkillCategory, string>
}

const UI_LABELS: Record<Locale, Labels> = {
  vi: {
    backToPortfolio: '← Về Portfolio',
    printPdf: 'Tải CV (PDF)',
    roleTransition: (from, to) => `Từ ${from} đến ${to}`,
    phone: 'Điện thoại',
    email: 'Email',
    address: 'Địa chỉ',
    portfolio: 'Portfolio',
    website: 'Hồ sơ',
    statDev: 'Năm IT / Dev',
    statBa: 'Năm BA',
    statProjects: 'Dự án',
    statDomains: 'Lĩnh vực',
    statAwards: 'Giải thưởng',
    educationTitle: 'Học vấn & Bằng cấp',
    major: 'Chuyên ngành',
    gpa: 'GPA',
    experienceTitle: 'Kinh nghiệm làm việc',
    present: 'Hiện tại',
    keyClients: 'Khách hàng lớn',
    skillsTitle: 'Năng lực Hai Lăng Kính',
    technicalSkills: 'Lăng kính Fullstack Tech',
    knowledgeAndBa: 'Lăng kính BA & Pre-sale',
    analysisCoreLabel: 'Kỹ năng phân tích & đặc tả',
    deliverableKitLabel: 'Bộ tài liệu bàn giao (Deliverables)',
    domainsCoveredLabel: 'Độ phủ lĩnh vực',
    projectsTitle: 'Dự án tiêu biểu',
    personalProjectsTitle: 'Dự án cá nhân tiêu biểu',
    flagshipBadge: 'SẢN PHẨM TỰ XÂY',
    keyHighlights: 'Kiến trúc & Điểm nổi bật',
    teamSize: 'Quy mô',
    deliverables: 'Đầu ra BA',
    technologiesUsed: 'Công nghệ',
    yearsShort: n => `${n} năm`,
    yearsExp: n => `${n} năm kinh nghiệm`,
    skillCategoryLabel: {
      frontend: 'Frontend',
      backend: 'Backend',
      database: 'Cơ sở dữ liệu',
      analysis: 'Phân tích & Đặc tả'
    }
  },
  en: {
    backToPortfolio: '← Back to Portfolio',
    printPdf: 'Download PDF',
    roleTransition: (from, to) => `From ${from} to ${to}`,
    phone: 'Phone',
    email: 'Email',
    address: 'Location',
    portfolio: 'Portfolio',
    website: 'Profiles',
    statDev: 'Years IT / Dev',
    statBa: 'Years BA',
    statProjects: 'Projects',
    statDomains: 'Domains',
    statAwards: 'Honors',
    educationTitle: 'Education & Degree',
    major: 'Major',
    gpa: 'GPA',
    experienceTitle: 'Work Experience',
    present: 'Present',
    keyClients: 'Key Clients',
    skillsTitle: 'Dual-Lens Capabilities',
    technicalSkills: 'Fullstack Tech Lens',
    knowledgeAndBa: 'BA & Pre-sale Lens',
    analysisCoreLabel: 'Analysis & Specification',
    deliverableKitLabel: 'Standard BA Deliverables',
    domainsCoveredLabel: 'Domain Coverage',
    projectsTitle: 'Selected Projects',
    personalProjectsTitle: 'Flagship Personal Product',
    flagshipBadge: 'SELF-BUILT PRODUCT',
    keyHighlights: 'Architecture & Key Highlights',
    teamSize: 'Team',
    deliverables: 'BA Deliverables',
    technologiesUsed: 'Tech Stack',
    yearsShort: n => (n === 1 ? '1 yr' : `${n} yrs`),
    yearsExp: n => (n === 1 ? '1 year' : `${n} years`),
    skillCategoryLabel: {
      frontend: 'Frontend',
      backend: 'Backend',
      database: 'Databases',
      analysis: 'Analysis & Spec'
    }
  }
}

const renderProjectBlock = (project: Project, c: CvContent, ui: Labels, data: CvData): string => {
  const pc = c.projects[project.slug]
  if (!pc) return ''

  const roleLabel = c.roles[project.role] ?? project.role
  const customerLabel = c.customers[project.customer] ?? project.customer
  const domainLabel = c.domains[project.domain] ?? project.domain
  const award = project.achievementId ? data.resume.achievements.find(a => a.id === project.achievementId) : undefined
  const awardLabel = award ? c.achievements[award.id] ?? award.id : ''
  const isBa = project.tracks.includes('analyst')

  const deliverables = (project.deliverables ?? []).map(d => c.deliverables[d] ?? d)
  const respHtml = pc.responsibilities
    .map(item => `<li>${escapeHtml(item)}</li>`)
    .join('')

  return `
    <article class="project-block">
      <div class="project-head">
        <div class="project-head-main">
          <h3 class="project-title">${escapeHtml(pc.title)}</h3>
          <div class="project-badges">
            <span class="badge ${isBa ? 'badge-pine' : 'badge-sienna'}">${escapeHtml(roleLabel)}</span>
            <span class="badge badge-neutral">${escapeHtml(domainLabel)}</span>
            ${awardLabel ? `<span class="badge badge-ochre">${escapeHtml(awardLabel)}</span>` : ''}
          </div>
        </div>
        <div class="project-meta-right">
          <div class="project-period">${escapeHtml(project.period)}</div>
          <div class="project-client">${escapeHtml(customerLabel)} · ${escapeHtml(ui.teamSize)} ${escapeHtml(String(project.teamSize))}</div>
        </div>
      </div>

      <p class="project-summary">${escapeHtml(pc.summary)}</p>

      <ul class="bullet-list project-resp">
        ${respHtml}
      </ul>

      <div class="project-foot">
        ${
          deliverables.length
            ? `<div class="foot-row">
                <span class="foot-label foot-label-pine">${escapeHtml(ui.deliverables)}:</span>
                <span class="foot-chips">${deliverables
                  .map(d => `<span class="chip chip-pine">${escapeHtml(d)}</span>`)
                  .join('')}</span>
              </div>`
            : ''
        }
        ${
          project.technologies.length
            ? `<div class="foot-row">
                <span class="foot-label foot-label-sienna">${escapeHtml(ui.technologiesUsed)}:</span>
                <span class="foot-chips">${project.technologies
                  .map(t => `<span class="chip chip-tech">${escapeHtml(t)}</span>`)
                  .join('')}</span>
              </div>`
            : ''
        }
      </div>
    </article>`
}

const renderPersonalProjectBlock = (project: PersonalProject, c: CvContent, ui: Labels): string => {
  const pc = c.personalProjects[project.slug]
  if (!pc) return ''
  const highlightsHtml = pc.highlights.map(item => `<li>${escapeHtml(item)}</li>`).join('')

  return `
    <article class="flagship-card">
      <div class="flagship-head">
        <div>
          <div class="flagship-kicker">
            <span class="flagship-badge">${escapeHtml(ui.flagshipBadge)}</span>
            <span class="flagship-role">${escapeHtml(pc.role)}</span>
          </div>
          <h3 class="flagship-title">${escapeHtml(pc.title)}</h3>
          <div class="flagship-tagline">${escapeHtml(pc.tagline)}</div>
        </div>
        <div class="flagship-right">
          <div class="flagship-period">${escapeHtml(project.period)}</div>
          <a class="flagship-url" href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
            project.url.replace(/^https?:\/\//, '').replace(/\/$/, '')
          )}</a>
        </div>
      </div>

      <div class="flagship-body">
        <p class="flagship-summary">${escapeHtml(pc.summary)}</p>
        <div class="flagship-subhead">${escapeHtml(ui.keyHighlights)}</div>
        <ul class="bullet-list flagship-list">
          ${highlightsHtml}
        </ul>
        <div class="flagship-tech">
          ${project.technologies.map(t => `<span class="chip chip-tech">${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>
    </article>`
}

const renderLocaleBody = (data: CvData, locale: Locale): string => {
  const c = data.content[locale]
  const ui = UI_LABELS[locale]
  const { personalInfo, education, companies, customers, skills, achievements, projects, builderTimeline, analystTimeline } =
    data.resume
  const currentYear = new Date().getFullYear()
  const devYears = Math.max(1, currentYear - data.meta.careerStart)
  const baYears = Math.max(1, currentYear - data.meta.baStart)
  const domainCount = new Set(projects.map(p => p.domain)).size
  const allDomainLabels = [...new Set(projects.map(p => p.domain))].map(d => c.domains[d] ?? d)

  const socialsHtml = personalInfo.socialLinks
    .filter(s => s.url)
    .map(s => `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.platform)}</a>`)
    .join(' · ')

  // Work Experience (reverse chronological)
  const allMilestones = [...analystTimeline, ...builderTimeline]
  const orderedCompanies = [...companies].reverse()
  const experienceBlocks = orderedCompanies.map((comp, idx) => {
    const compInfo = c.companies[comp.i18nKey]
    const period = `${comp.start} – ${comp.end ?? ui.present}`
    const keyClients = customers.filter(cu => cu.company === comp.name && cu.keyClient)
    const compAchievements = achievements.filter(a => a.company === comp.name)

    const compMilestones = allMilestones
      .filter(m => m.company === comp.name)
      .map(m => c.milestones[m.id]?.desc)
      .filter((d): d is string => Boolean(d))
    const uniqueHighlights = [...new Set(compMilestones)]

    return `
        <div class="two-col-row${idx === orderedCompanies.length - 1 ? ' last' : ''}">
          <div class="col-left">
            <div class="mono-period">${escapeHtml(period)}</div>
            ${
              keyClients.length
                ? `<div class="client-pills">
                    <span class="client-label">${escapeHtml(ui.keyClients)}</span>
                    <div class="chip-wrap">${keyClients
                      .map(kc => `<span class="badge badge-neutral">${escapeHtml(c.customers[kc.id] ?? kc.name)}</span>`)
                      .join('')}</div>
                  </div>`
                : ''
            }
          </div>
          <div class="col-right">
            <div class="item-heading">${escapeHtml(compInfo?.name ?? comp.name)}</div>
            <div class="item-role">${escapeHtml(compInfo?.role ?? '')}</div>
            ${
              uniqueHighlights.length
                ? `<ul class="bullet-list exp-list">
                    ${uniqueHighlights.map(line => `<li>${escapeHtml(line)}</li>`).join('')}
                  </ul>`
                : ''
            }
            ${
              compAchievements.length
                ? `<div class="award-row">
                    ${compAchievements
                      .map(a => {
                        const linked = a.projectSlug ? c.projects[a.projectSlug]?.title : undefined
                        const title = c.achievements[a.id] ?? a.id
                        return `<span class="badge badge-ochre">${escapeHtml(title)}${linked ? ` · ${escapeHtml(linked)}` : ''}</span>`
                      })
                      .join('')}
                  </div>`
                : ''
            }
          </div>
        </div>`
  })
  const experienceFirstHtml = experienceBlocks[0] ?? ''
  const experienceRestHtml = experienceBlocks.slice(1).join('')

  // Dual-Lens Skills — clean non-wrapping skill tags so name + years never break apart
  const techCategories: SkillCategory[] = ['frontend', 'backend', 'database']
  const techRowsHtml = techCategories
    .map(cat => {
      const list = skills.filter(s => s.category === cat)
      if (!list.length) return ''
      return `
        <div class="skill-group">
          <div class="skill-group-name">${escapeHtml(ui.skillCategoryLabel[cat])}</div>
          <div class="skill-tag-list">${list
            .map(
              s =>
                `<span class="skill-tag skill-tag-sienna"><span class="skill-tag-name">${escapeHtml(
                  s.name
                )}</span><span class="skill-tag-yr">${escapeHtml(ui.yearsShort(skillYears(s, currentYear)))}</span></span>`
            )
            .join('')}</div>
        </div>`
    })
    .join('')

  const analysisSkills = skills.filter(s => s.category === 'analysis')
  const kitNames = data.meta.deliverableKit.map(code => c.deliverables[code] ?? code)

  const personalProjectsHtml = (data.resume.personalProjects ?? [])
    .map(p => renderPersonalProjectBlock(p, c, ui))
    .join('')
  const projectBlocks = projects.map(p => renderProjectBlock(p, c, ui, data))
  const projectsFirstHtml = projectBlocks[0] ?? ''
  const projectsRestHtml = projectBlocks.slice(1).join('')

  return `
    <div class="cv-locale" data-locale="${locale}">
      <!-- Signature Dual-Lens Top Rule (50% Forest Pine · 50% Burnt Sienna) -->
      <div class="monograph-accent-bar" aria-hidden="true">
        <span class="bar-pine"></span>
        <span class="bar-sienna"></span>
      </div>

      <!-- Masthead (with Career Objective & Profile Summary integrated directly) -->
      <header class="cv-header">
        <div class="cv-header-main">
          <div class="cv-role-line">${escapeHtml(ui.roleTransition(c.profile.role, c.profile.targetRole))}</div>
          <h1 class="cv-name">${escapeHtml(c.profile.name)}</h1>

          <div class="cv-summary-block">
            <p class="cv-objective">${escapeHtml(c.profile.objective)}</p>
            <p class="cv-identity">${escapeHtml(c.narrative.contact.identity)}</p>
          </div>

          <div class="contact-grid">
            <div class="contact-item">
              <span class="contact-label">${escapeHtml(ui.email)}</span>
              <a href="mailto:${escapeHtml(personalInfo.email)}">${escapeHtml(personalInfo.email)}</a>
            </div>
            <div class="contact-item">
              <span class="contact-label">${escapeHtml(ui.phone)}</span>
              <a href="tel:${escapeHtml(personalInfo.phone.replace(/^0/, '+84'))}">${escapeHtml(formatPhone(personalInfo.phone))}</a>
            </div>
            <div class="contact-item">
              <span class="contact-label">${escapeHtml(ui.address)}</span>
              <span>${escapeHtml(c.profile.location)}</span>
            </div>
            <div class="contact-item">
              <span class="contact-label">${escapeHtml(ui.portfolio)}</span>
              <a href="${PORTFOLIO_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(
                PORTFOLIO_URL.replace(/^https?:\/\//, '').replace(/\/$/, '')
              )}</a>
            </div>
            <div class="contact-item contact-item-wide">
              <span class="contact-label">${escapeHtml(ui.website)}</span>
              <span>${socialsHtml}</span>
            </div>
          </div>
        </div>

        <img class="cv-avatar" src="./avatar.jpg" alt="${escapeHtml(c.profile.name)}" />
      </header>

      <!-- Career Snapshot Ledger: 5 clean individual metrics with crisp lining numerals -->
      <div class="snapshot-strip">
        <div class="snapshot-cell">
          <div class="snapshot-val">${devYears}+</div>
          <div class="snapshot-lbl">${escapeHtml(ui.statDev)}</div>
        </div>
        <div class="snapshot-cell">
          <div class="snapshot-val val-pine">${baYears}+</div>
          <div class="snapshot-lbl">${escapeHtml(ui.statBa)}</div>
        </div>
        <div class="snapshot-cell">
          <div class="snapshot-val">${projects.length}</div>
          <div class="snapshot-lbl">${escapeHtml(ui.statProjects)}</div>
        </div>
        <div class="snapshot-cell">
          <div class="snapshot-val val-sienna">${domainCount}</div>
          <div class="snapshot-lbl">${escapeHtml(ui.statDomains)}</div>
        </div>
        <div class="snapshot-cell">
          <div class="snapshot-val val-ochre">${achievements.length}</div>
          <div class="snapshot-lbl">${escapeHtml(ui.statAwards)}</div>
        </div>
      </div>

      <!-- Dual-Lens Capabilities -->
      <section class="cv-section">
        <h2 class="section-heading">${escapeHtml(ui.skillsTitle)}</h2>
        <div class="lens-grid">
          <div class="lens-box lens-box-pine">
            <div class="lens-box-head">
              <span class="lens-box-title title-pine">${escapeHtml(ui.knowledgeAndBa)}</span>
              <span class="lens-box-meta title-pine">${escapeHtml(ui.yearsExp(baYears))}</span>
            </div>

            <div class="skill-group">
              <div class="skill-group-name">${escapeHtml(ui.analysisCoreLabel)}</div>
              <div class="skill-tag-list">${analysisSkills
                .map(
                  s =>
                    `<span class="skill-tag skill-tag-pine"><span class="skill-tag-name">${escapeHtml(
                      s.name
                    )}</span><span class="skill-tag-yr">${escapeHtml(ui.yearsShort(skillYears(s, currentYear)))}</span></span>`
                )
                .join('')}</div>
            </div>

            <div class="skill-group">
              <div class="skill-group-name">${escapeHtml(ui.deliverableKitLabel)}</div>
              <div class="chip-wrap">${kitNames.map(k => `<span class="chip chip-pine">${escapeHtml(k)}</span>`).join('')}</div>
            </div>

            <div class="skill-group">
              <div class="skill-group-name">${escapeHtml(ui.domainsCoveredLabel)} (${domainCount})</div>
              <div class="chip-wrap">${allDomainLabels
                .map(d => `<span class="chip chip-domain">${escapeHtml(d)}</span>`)
                .join('')}</div>
            </div>
          </div>

          <div class="lens-box lens-box-sienna">
            <div class="lens-box-head">
              <span class="lens-box-title title-sienna">${escapeHtml(ui.technicalSkills)}</span>
              <span class="lens-box-meta title-sienna">${escapeHtml(ui.yearsExp(devYears))}</span>
            </div>
            ${techRowsHtml}
          </div>
        </div>
      </section>

      <!-- Education (placed before Work Experience) -->
      <section class="cv-section">
        <h2 class="section-heading">${escapeHtml(ui.educationTitle)}</h2>
        <div class="two-col-row last">
          <div class="col-left">
            <div class="mono-period">${escapeHtml(education.period)}</div>
          </div>
          <div class="col-right edu-row">
            <div>
              <div class="item-heading">${escapeHtml(c.education.school)}</div>
              <div class="item-role">${escapeHtml(ui.major)}: ${escapeHtml(c.education.major)}</div>
            </div>
            <span class="badge badge-pine">${escapeHtml(ui.gpa)}: ${escapeHtml(education.gpa)}</span>
          </div>
        </div>
      </section>

      <!-- Work Experience -->
      <section class="cv-section">
        <div class="section-head-keep">
          <h2 class="section-heading">${escapeHtml(ui.experienceTitle)}</h2>
          ${experienceFirstHtml}
        </div>
        ${experienceRestHtml}
      </section>

      ${
        personalProjectsHtml
          ? `<!-- Flagship Personal Product (placed directly above Selected Projects) -->
      <section class="cv-section section-head-keep">
        <h2 class="section-heading">${escapeHtml(ui.personalProjectsTitle)}</h2>
        ${personalProjectsHtml}
      </section>`
          : ''
      }

      <!-- Selected Projects -->
      <section class="cv-section">
        <div class="section-head-keep">
          <h2 class="section-heading">${escapeHtml(ui.projectsTitle)}</h2>
          ${projectsFirstHtml}
        </div>
        ${projectsRestHtml}
      </section>
    </div>`
}

export function renderHtmlCv(data: CvData): string {
  const viBody = renderLocaleBody(data, 'vi')
  const enBody = renderLocaleBody(data, 'en')
  const titleVi = `${data.content.vi.profile.name} — CV`
  const titleEn = `${data.content.en.profile.name} — CV`
  const brandNameVi = data.content.vi.profile.name
  const brandNameEn = data.content.en.profile.name

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <!-- Google Tag -->
  <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-TGNFNFZJ"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
  </script>
  <title>${escapeHtml(titleVi)}</title>
  <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;1,400&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
    rel="stylesheet"
  />
  <style>
    :root {
      --ivory: #faf9f6;
      --ivory-muted: #f2efe8;
      --paper: #ffffff;
      --rule: #ded9ce;
      --rule-strong: #171614;
      --ink: #121210;
      --ink-secondary: #3e3c37;
      --ink-muted: #646058;
      --obsidian: #141413;
      --obsidian-border: #2e2d29;
      --obsidian-accent: #e5a06e;
      --pine: #1b4332;
      --pine-hover: #143326;
      --pine-soft: #eef5f1;
      --pine-border: #cde0d5;
      --sienna: #a63d1f;
      --sienna-soft: #fbf2ec;
      --sienna-border: #ebd2c3;
      --ochre: #8c5a10;
      --ochre-soft: #fbf5e6;
      --ochre-border: #eadab0;
      --font-display: 'Plus Jakarta Sans', 'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, sans-serif;
      --font-sans: 'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, sans-serif;
      --font-mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
    }

    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      font-family: var(--font-sans);
      color: var(--ink);
      background: var(--ivory);
      font-size: 14px;
      line-height: 1.55;
      font-variant-numeric: lining-nums tabular-nums;
      -webkit-font-smoothing: antialiased;
    }

    /* ============ Header Synced with Dual-Lens Monograph (AppHeader.vue) ============ */
    .site-header {
      position: sticky;
      top: 0;
      left: 0;
      width: 100%;
      z-index: 50;
      background: rgba(250, 249, 246, 0.95);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--rule);
    }
    .header-inner {
      max-width: 1152px;
      margin: 0 auto;
      height: 56px;
      padding: 0 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    @media (min-width: 768px) {
      .header-inner { height: 72px; padding: 0 28px; }
    }
    .header-left {
      display: flex;
      align-items: baseline;
      gap: 14px;
      min-width: 0;
    }
    .brand-link {
      font-family: var(--font-display);
      font-size: 17px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--ink);
      text-decoration: none;
      white-space: nowrap;
    }
    .brand-link:hover { color: var(--pine); }
    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 500;
      color: var(--ink-muted);
      text-decoration: none;
      white-space: nowrap;
      padding: 4px 8px;
      border: 1px solid transparent;
      transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease;
    }
    .back-link:hover {
      color: var(--ink);
      border-color: var(--rule);
      background: var(--paper);
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }

    /* Exact LanguageSwitcher (VI | EN) */
    .lang-toggle {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--rule);
      background: var(--paper);
      padding: 2px;
      flex-shrink: 0;
    }
    .lang-btn {
      border: 0;
      background: transparent;
      color: var(--ink-muted);
      height: 28px;
      min-width: 36px;
      padding: 0 10px;
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      user-select: none;
      transition: color 0.15s ease, background 0.15s ease;
    }
    .lang-btn:hover { color: var(--ink); }
    .lang-btn.active {
      background: var(--ink);
      color: var(--ivory);
    }

    .btn-download {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 34px;
      padding: 0 14px;
      border: 1px solid var(--ink);
      background: var(--ink);
      color: var(--ivory);
      font-family: var(--font-sans);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
    }
    .btn-download:hover { background: var(--pine); border-color: var(--pine); }
    .btn-download:disabled { opacity: 0.65; cursor: wait; }

    /* ============ A4 Monograph Sheet ============ */
    .page {
      max-width: 840px;
      margin: 28px auto 56px;
      background: var(--paper);
      border: 1px solid var(--rule);
      box-shadow: 0 8px 32px rgba(18, 18, 16, 0.06);
      padding: 36px 46px 46px;
    }

    .cv-locale { display: none; }
    .cv-locale.active { display: block; }

    /* Top Dual-Lens Accent Bar */
    .monograph-accent-bar {
      display: flex;
      height: 4px;
      width: 100%;
      margin-bottom: 22px;
    }
    .bar-pine { flex: 1; background: var(--pine); }
    .bar-sienna { flex: 1; background: var(--sienna); }

    /* Masthead */
    .cv-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 24px;
      padding-bottom: 18px;
      border-bottom: 1.5px solid var(--rule-strong);
    }
    .cv-header-main {
      flex: 1;
      min-width: 0;
    }
    .cv-role-line {
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 600;
      color: var(--pine);
      letter-spacing: 0.015em;
      margin-bottom: 4px;
    }
    .cv-name {
      margin: 0 0 8px;
      font-family: var(--font-display);
      font-size: 26px;
      font-weight: 700;
      color: var(--ink);
      line-height: 1.18;
      letter-spacing: -0.025em;
    }
    .cv-summary-block {
      margin: 0 0 14px;
      padding-left: 12px;
      border-left: 2.5px solid var(--pine);
    }
    .cv-objective {
      margin: 0;
      font-size: 13.5px;
      font-weight: 600;
      color: var(--ink);
      line-height: 1.5;
    }
    .cv-identity {
      margin: 3px 0 0;
      font-size: 13px;
      color: var(--ink-secondary);
      line-height: 1.5;
    }
    .contact-grid {
      display: flex;
      flex-wrap: wrap;
      row-gap: 5px;
      column-gap: 0;
    }
    .contact-item {
      flex: 0 0 50%;
      max-width: 50%;
      padding-right: 14px;
      display: flex;
      align-items: baseline;
      gap: 8px;
      font-size: 12.5px;
      min-width: 0;
    }
    .contact-item-wide {
      flex: 0 0 100%;
      max-width: 100%;
      padding-right: 0;
    }
    .contact-label {
      font-family: var(--font-mono);
      font-size: 12px;
      color: var(--ink-muted);
      text-transform: uppercase;
      min-width: 74px;
      flex-shrink: 0;
    }
    .contact-item a {
      color: var(--ink);
      text-decoration: none;
      border-bottom: 1px solid var(--rule);
    }
    .contact-item a:hover { color: var(--pine); border-bottom-color: var(--pine); }

    .cv-avatar {
      width: 110px;
      height: 138px;
      object-fit: cover;
      object-position: center top;
      border: 1px solid var(--rule);
      background: var(--ivory-muted);
      flex-shrink: 0;
      display: block;
    }

    /* Career Snapshot Strip: 5 equal-width cells locked to 100% width for html2canvas */
    .snapshot-strip {
      display: flex;
      width: 100%;
      border-left: 1px solid var(--rule);
      border-bottom: 1px solid var(--rule);
      background: var(--ivory);
      margin-bottom: 22px;
    }
    .snapshot-cell {
      flex: 1 1 0;
      width: 20%;
      min-width: 0;
      padding: 12px 8px;
      border-right: 1px solid var(--rule);
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 3px;
    }
    .snapshot-val {
      font-family: var(--font-display);
      font-size: 20px;
      font-weight: 700;
      line-height: 1.1;
      letter-spacing: -0.02em;
      font-variant-numeric: lining-nums tabular-nums;
      color: var(--ink);
    }
    .snapshot-val.val-pine { color: var(--pine); }
    .snapshot-val.val-sienna { color: var(--sienna); }
    .snapshot-val.val-ochre { color: var(--ochre); }
    .snapshot-lbl {
      font-family: var(--font-mono);
      font-size: 11.5px;
      color: var(--ink-muted);
      line-height: 1.3;
    }

    /* Sections */
    .cv-section {
      margin-top: 22px;
    }
    .section-heading {
      margin: 0 0 12px;
      padding-bottom: 5px;
      font-family: var(--font-display);
      font-size: 15.5px;
      font-weight: 700;
      color: var(--ink);
      letter-spacing: -0.015em;
      border-bottom: 1.5px solid var(--rule-strong);
    }

    /* Dual-Lens Skills Box — Explicit 49%/49% space-between (100% immune to html2canvas flex-gap/grid bugs) */
    .lens-grid {
      display: flex;
      align-items: stretch;
      justify-content: space-between;
      width: 100%;
    }
    .lens-box {
      flex: 0 0 49%;
      width: 49%;
      max-width: 49%;
      min-width: 0;
      padding: 14px 15px;
      border: 1px solid var(--rule);
      break-inside: avoid;
      page-break-inside: avoid;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .lens-box-pine {
      background: var(--pine-soft);
      border-color: var(--pine-border);
    }
    .lens-box-sienna {
      background: var(--sienna-soft);
      border-color: var(--sienna-border);
    }
    .lens-box-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 7px;
      border-bottom: 1px solid rgba(18, 18, 16, 0.12);
    }
    .lens-box-title {
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .lens-box-meta {
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 500;
      opacity: 0.85;
    }
    .title-pine { color: var(--pine); }
    .title-sienna { color: var(--sienna); }

    .skill-group {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .skill-group-name {
      font-family: var(--font-mono);
      font-size: 11.5px;
      font-weight: 600;
      color: var(--ink-muted);
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .skill-tag-list {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }
    .skill-tag {
      display: inline-flex;
      align-items: baseline;
      gap: 5px;
      padding: 3px 7px;
      background: var(--paper);
      border: 1px solid var(--rule);
      font-size: 11.5px;
      line-height: 1.35;
      white-space: nowrap;
      max-width: 100%;
    }
    .skill-tag-pine { border-color: var(--pine-border); }
    .skill-tag-sienna { border-color: var(--sienna-border); }
    .skill-tag-name {
      font-weight: 600;
      color: var(--ink);
    }
    .skill-tag-yr {
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--ink-muted);
    }
    .chip-wrap {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }

    /* Flagship Personal Project Card (Obsidian Header matching Web Showcase) */
    .flagship-card {
      border: 1.5px solid var(--obsidian);
      background: var(--paper);
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .flagship-head {
      background: var(--obsidian);
      color: #f5f4f0;
      padding: 13px 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 14px;
    }
    .flagship-kicker {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-bottom: 5px;
    }
    .flagship-badge {
      background: var(--obsidian-accent);
      color: var(--obsidian);
      font-family: var(--font-mono);
      font-size: 11.5px;
      font-weight: 600;
      padding: 2px 7px;
      letter-spacing: 0.04em;
    }
    .flagship-role {
      font-family: var(--font-mono);
      font-size: 12px;
      color: #bfbcb3;
    }
    .flagship-title {
      margin: 0;
      font-family: var(--font-display);
      font-size: 17px;
      font-weight: 700;
      color: #ffffff;
      line-height: 1.25;
      letter-spacing: -0.015em;
    }
    .flagship-tagline {
      font-size: 12.5px;
      color: var(--obsidian-accent);
      margin-top: 2px;
    }
    .flagship-right {
      text-align: right;
      flex-shrink: 0;
    }
    .flagship-period {
      font-family: var(--font-mono);
      font-size: 12px;
      color: #bfbcb3;
    }
    .flagship-url {
      display: inline-block;
      margin-top: 4px;
      font-family: var(--font-mono);
      font-size: 12px;
      color: #ffffff;
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .flagship-body {
      padding: 13px 16px;
    }
    .flagship-summary {
      margin: 0 0 8px;
      font-size: 13.5px;
      line-height: 1.55;
      color: var(--ink);
    }
    .flagship-subhead {
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      color: var(--pine);
      margin-bottom: 4px;
    }
    .flagship-tech {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: 9px;
      padding-top: 8px;
      border-top: 1px solid var(--rule);
    }

    /* Two-column Experience & Education Rows (explicit 24%/73% space-between for html2canvas) */
    .two-col-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      width: 100%;
      padding: 11px 0 13px;
      border-bottom: 1px solid var(--rule);
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .two-col-row.last {
      border-bottom: none;
      padding-bottom: 2px;
    }
    .col-left {
      flex: 0 0 24%;
      width: 24%;
      max-width: 24%;
      min-width: 0;
      font-size: 12.5px;
      color: var(--ink-secondary);
    }
    .mono-period {
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 500;
      color: var(--ink);
    }
    .client-pills {
      margin-top: 7px;
    }
    .client-label {
      display: block;
      font-family: var(--font-mono);
      font-size: 11.5px;
      text-transform: uppercase;
      color: var(--ink-muted);
      margin-bottom: 4px;
    }
    .col-right { flex: 0 0 73%; width: 73%; max-width: 73%; min-width: 0; }
    .item-heading {
      font-size: 15px;
      font-weight: 700;
      color: var(--ink);
    }
    .item-role {
      font-size: 13px;
      color: var(--ink-secondary);
      margin-top: 1px;
    }
    .edu-row {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
    }
    .award-row {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: 8px;
    }

    /* Prevent orphan section headings at the bottom of a PDF page */
    .section-head-keep {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    /* Shared Lists, Badges & Chips */
    .bullet-list {
      margin: 6px 0 0;
      padding-left: 16px;
      font-size: 12.5px;
      line-height: 1.55;
      color: var(--ink-secondary);
    }
    .bullet-list li {
      margin-bottom: 4px;
      word-break: normal;
      overflow-wrap: break-word;
    }
    .bullet-list li:last-child { margin-bottom: 0; }

    .badge {
      display: inline-block;
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 500;
      padding: 1.5px 7px;
      border: 1px solid transparent;
      line-height: 1.4;
      white-space: nowrap;
    }
    .badge-pine { background: var(--pine-soft); color: var(--pine); border-color: var(--pine-border); }
    .badge-sienna { background: var(--sienna-soft); color: var(--sienna); border-color: var(--sienna-border); }
    .badge-ochre { background: var(--ochre-soft); color: var(--ochre); border-color: var(--ochre-border); font-weight: 600; }
    .badge-neutral { background: var(--ivory-muted); color: var(--ink-secondary); border-color: var(--rule); }

    .chip {
      display: inline-block;
      font-family: var(--font-mono);
      font-size: 11.5px;
      padding: 2px 7px;
      border: 1px solid var(--rule);
      line-height: 1.4;
      white-space: nowrap;
    }
    .chip-pine { background: var(--paper); color: var(--pine); border-color: var(--pine-border); font-weight: 500; }
    .chip-domain { background: var(--paper); color: var(--ink-secondary); border-color: var(--pine-border); }
    .chip-tech { background: var(--ivory); color: var(--ink-secondary); border-color: var(--rule); }

    /* Monograph Project Blocks */
    .project-block {
      padding: 13px 15px;
      border: 1px solid var(--rule);
      background: var(--paper);
      margin-bottom: 12px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .project-block:last-child { margin-bottom: 0; }
    .project-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--rule);
      margin-bottom: 8px;
    }
    .project-head-main { min-width: 0; }
    .project-title {
      margin: 0 0 5px;
      font-size: 14.5px;
      font-weight: 700;
      color: var(--ink);
      line-height: 1.3;
    }
    .project-badges {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .project-meta-right {
      text-align: right;
      flex-shrink: 0;
    }
    .project-period {
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 500;
      color: var(--ink);
    }
    .project-client {
      font-family: var(--font-mono);
      font-size: 12px;
      color: var(--ink-muted);
      margin-top: 2px;
    }
    .project-summary {
      margin: 0;
      font-size: 13.5px;
      line-height: 1.55;
      color: var(--ink);
    }
    .project-foot {
      margin-top: 9px;
      padding-top: 7px;
      border-top: 1px dashed var(--rule);
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .foot-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px;
    }
    .foot-label {
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 600;
      margin-right: 3px;
    }
    .foot-label-pine { color: var(--pine); }
    .foot-label-sienna { color: var(--sienna); }
    .foot-chips {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 4px;
    }

    /* Mobile Responsive */
    @media (max-width: 680px) {
      .brand-link { display: none; }
      .page {
        margin: 0;
        padding: 20px 16px 32px;
        border: 0;
        box-shadow: none;
      }
      .cv-header {
        flex-direction: column-reverse;
        gap: 14px;
      }
      .cv-avatar {
        width: 88px;
        height: 110px;
      }
      .cv-name { font-size: 22px; }
      .contact-item {
        flex: 0 0 100%;
        max-width: 100%;
        padding-right: 0;
      }
      .lens-grid {
        flex-direction: column;
        gap: 12px;
      }
      .lens-box {
        flex: none;
        width: 100%;
        max-width: 100%;
      }
      .snapshot-strip {
        display: flex;
        flex-wrap: wrap;
      }
      .snapshot-cell {
        flex: 0 0 50%;
        width: 50%;
        border-bottom: 1px solid var(--rule);
      }
      .snapshot-cell:last-child {
        flex: 0 0 100%;
        width: 100%;
      }
      .two-col-row {
        flex-direction: column;
        gap: 6px;
      }
      .col-left,
      .col-right {
        flex: none;
        max-width: 100%;
        width: 100%;
      }
      .flagship-head,
      .project-head {
        flex-direction: column;
        gap: 6px;
      }
      .flagship-right,
      .project-meta-right {
        text-align: left;
      }
    }

    /* Crisp Print / Save-as-PDF Styling */
    @media print {
      @page {
        size: A4;
        margin: 12mm 13mm;
      }
      * {
        print-color-adjust: exact !important;
        -webkit-print-color-adjust: exact !important;
      }
      body {
        background: #ffffff;
        font-size: 12px;
        line-height: 1.45;
      }
      .site-header {
        display: none !important;
      }
      .page {
        max-width: none;
        margin: 0;
        padding: 0;
        border: 0;
        box-shadow: none;
      }
      .cv-name { font-size: 23px; }
      .section-heading { font-size: 14.5px; }
      a { text-decoration: none !important; border-bottom: none !important; }
    }
  </style>
</head>
<body>
  <header class="site-header">
    <div class="header-inner">
      <div class="header-left">
        <a class="brand-link" href="./" id="brand-link">${escapeHtml(brandNameVi)}</a>
        <a class="back-link" href="./" id="back-link">${escapeHtml(UI_LABELS.vi.backToPortfolio)}</a>
      </div>

      <div class="header-actions">
        <div class="lang-toggle" role="radiogroup" aria-label="Language">
          <button type="button" class="lang-btn" role="radio" data-set-lang="vi" title="Tiếng Việt">VI</button>
          <button type="button" class="lang-btn" role="radio" data-set-lang="en" title="English">EN</button>
        </div>
        <button type="button" class="btn-download" id="download-btn">${escapeHtml(UI_LABELS.vi.printPdf)}</button>
      </div>
    </div>
  </header>

  <main class="page">
    ${viBody}
    ${enBody}
  </main>

  <script>
    (function () {
      var TITLES = { vi: ${JSON.stringify(titleVi)}, en: ${JSON.stringify(titleEn)} };
      var BRANDS = { vi: ${JSON.stringify(brandNameVi)}, en: ${JSON.stringify(brandNameEn)} };
      var BACK = { vi: ${JSON.stringify(UI_LABELS.vi.backToPortfolio)}, en: ${JSON.stringify(UI_LABELS.en.backToPortfolio)} };
      var DOWNLOAD = { vi: ${JSON.stringify(UI_LABELS.vi.printPdf)}, en: ${JSON.stringify(UI_LABELS.en.printPdf)} };
      var LOADING = { vi: 'Đang tạo PDF...', en: 'Generating PDF...' };
      var FILENAMES = { vi: 'LeQuangTu_CV.pdf', en: 'LeQuangTu_CV_EN.pdf' };
      var HTML2PDF_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.2/html2pdf.bundle.min.js';
      var currentLang = 'vi';
      var html2pdfPromise = null;

      function resolveInitialLang() {
        var params = new URLSearchParams(window.location.search);
        var q = params.get('lang');
        if (q === 'vi' || q === 'en') return q;
        try {
          var saved = localStorage.getItem('locale');
          if (saved === 'vi' || saved === 'en') return saved;
        } catch (e) {}
        return 'vi';
      }

      function setLang(lang) {
        currentLang = lang === 'en' ? 'en' : 'vi';
        document.documentElement.lang = currentLang;
        document.title = TITLES[currentLang] || TITLES.vi;
        document.getElementById('brand-link').textContent = BRANDS[currentLang] || BRANDS.vi;
        document.getElementById('back-link').textContent = BACK[currentLang] || BACK.vi;
        var dlBtn = document.getElementById('download-btn');
        if (!dlBtn.disabled) dlBtn.textContent = DOWNLOAD[currentLang] || DOWNLOAD.vi;

        document.querySelectorAll('.cv-locale').forEach(function (el) {
          el.classList.toggle('active', el.getAttribute('data-locale') === currentLang);
        });
        document.querySelectorAll('[data-set-lang]').forEach(function (btn) {
          var isActive = btn.getAttribute('data-set-lang') === currentLang;
          btn.classList.toggle('active', isActive);
          btn.setAttribute('aria-checked', String(isActive));
        });

        try {
          localStorage.setItem('locale', currentLang);
          var url = new URL(window.location.href);
          url.searchParams.set('lang', currentLang);
          window.history.replaceState({}, '', url.toString());
        } catch (e) {}
      }

      function loadHtml2Pdf() {
        if (window.html2pdf) return Promise.resolve(window.html2pdf);
        if (html2pdfPromise) return html2pdfPromise;
        html2pdfPromise = new Promise(function (resolve, reject) {
          var s = document.createElement('script');
          s.src = HTML2PDF_CDN;
          s.onload = function () {
            if (window.html2pdf) resolve(window.html2pdf);
            else reject(new Error('html2pdf unavailable'));
          };
          s.onerror = function () {
            html2pdfPromise = null;
            reject(new Error('Failed to load html2pdf'));
          };
          document.head.appendChild(s);
        });
        return html2pdfPromise;
      }

      function downloadPdf() {
        var btn = document.getElementById('download-btn');
        var target = document.querySelector('.cv-locale.active');
        if (!target) return;

        btn.disabled = true;
        btn.textContent = LOADING[currentLang] || LOADING.vi;

        loadHtml2Pdf()
          .then(function (html2pdf) {
            var wrapper = document.createElement('div');
            wrapper.style.width = '680px';
            wrapper.style.maxWidth = '680px';
            wrapper.style.margin = '0';
            wrapper.style.padding = '0';
            wrapper.style.boxSizing = 'border-box';
            wrapper.style.background = '#ffffff';

            var clone = target.cloneNode(true);
            clone.style.display = 'block';
            clone.style.width = '100%';
            clone.style.boxSizing = 'border-box';
            wrapper.appendChild(clone);

            return html2pdf()
              .set({
                margin: [10, 12, 10, 12],
                filename: FILENAMES[currentLang] || FILENAMES.vi,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: {
                  scale: 2,
                  useCORS: true,
                  backgroundColor: '#ffffff',
                  scrollX: 0,
                  scrollY: 0
                },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
                pagebreak: { mode: ['css', 'legacy'], avoid: ['.section-head-keep', '.project-block', '.flagship-card', '.two-col-row', '.lens-box'] }
              })
              .from(wrapper)
              .save();
          })
          .catch(function () {
            window.print();
          })
          .finally(function () {
            btn.disabled = false;
            btn.textContent = DOWNLOAD[currentLang] || DOWNLOAD.vi;
          });
      }

      document.querySelectorAll('[data-set-lang]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          setLang(btn.getAttribute('data-set-lang'));
        });
      });
      document.getElementById('download-btn').addEventListener('click', downloadPdf);

      setLang(resolveInitialLang());
    })();
  </script>
</body>
</html>
`
}
