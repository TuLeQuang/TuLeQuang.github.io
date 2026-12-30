/**
 * Generates a standalone, bilingual (VI / EN), print-ready A4 HTML CV directly from CvData (content/cv.md),
 * formatted to match the classic structured CV layout (header info table, 2-column Education/Experience/Skills,
 * and bordered 2-column Project tables).
 *
 * Served live at `/cv.html` in dev mode and emitted as `dist/cv.html` at build time by `vite-plugin-cv.ts`.
 */
import type { CvContent, CvData, Locale, PersonalProject, Project, Skill, SkillCategory } from '../src/types/index.ts'

const PORTFOLIO_URL = 'https://tulequang.github.io/'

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
  role: string
  phone: string
  email: string
  address: string
  portfolio: string
  website: string
  objectiveTitle: string
  educationTitle: string
  major: string
  gpa: string
  experienceTitle: string
  present: string
  mainResponsibilities: string
  keyClients: string
  achievements: string
  skillsTitle: string
  technicalSkills: string
  knowledgeAndBa: string
  deliverableKitLabel: string
  projectsTitle: string
  personalProjectsTitle: string
  link: string
  keyHighlights: string
  customer: string
  description: string
  teamSize: string
  myPosition: string
  myResponsibilities: string
  deliverables: string
  technologiesUsed: string
  yearsExp: (n: number) => string
  skillCategoryLabel: Record<SkillCategory, string>
}

const UI_LABELS: Record<Locale, Labels> = {
  vi: {
    backToPortfolio: '← Về Portfolio',
    printPdf: 'Download CV',
    role: 'Vị trí:',
    phone: 'Điện thoại:',
    email: 'Email:',
    address: 'Địa chỉ:',
    portfolio: 'Website:',
    website: 'Liên kết:',
    objectiveTitle: 'MỤC TIÊU NGHỀ NGHIỆP',
    educationTitle: 'HỌC VẤN',
    major: 'Chuyên ngành:',
    gpa: 'GPA:',
    experienceTitle: 'KINH NGHIỆM LÀM VIỆC',
    present: 'Hiện tại',
    mainResponsibilities: 'Trách nhiệm chính:',
    keyClients: 'Khách hàng tiêu biểu:',
    achievements: 'Thành tựu:',
    skillsTitle: 'KỸ NĂNG',
    technicalSkills: 'Kỹ năng kỹ thuật',
    knowledgeAndBa: 'Phân tích nghiệp vụ & Kiến thức',
    deliverableKitLabel: 'Bộ tài liệu BA:',
    projectsTitle: 'DỰ ÁN',
    personalProjectsTitle: 'DỰ ÁN CÁ NHÂN',
    link: 'Liên kết',
    keyHighlights: 'Điểm nổi bật',
    customer: 'Khách hàng',
    description: 'Mô tả',
    teamSize: 'Quy mô nhóm',
    myPosition: 'Vị trí đảm nhận',
    myResponsibilities: 'Trách nhiệm chính',
    deliverables: 'Tài liệu bàn giao',
    technologiesUsed: 'Công nghệ sử dụng',
    yearsExp: n => `${n} năm kinh nghiệm`,
    skillCategoryLabel: {
      frontend: 'Frontend',
      backend: 'Backend',
      database: 'Cơ sở dữ liệu',
      analysis: 'Phân tích & Thiết kế'
    }
  },
  en: {
    backToPortfolio: '← Back to Portfolio',
    printPdf: 'Download CV',
    role: 'Position:',
    phone: 'Phone:',
    email: 'Email:',
    address: 'Address:',
    portfolio: 'Website:',
    website: 'Profiles:',
    objectiveTitle: 'OBJECTIVE',
    educationTitle: 'EDUCATION',
    major: 'Major:',
    gpa: 'GPA:',
    experienceTitle: 'WORK EXPERIENCE',
    present: 'Present',
    mainResponsibilities: 'Main responsibilities:',
    keyClients: 'Key clients:',
    achievements: 'Achievements:',
    skillsTitle: 'SKILLS',
    technicalSkills: 'Technical Skills',
    knowledgeAndBa: 'Business Analysis & Knowledge',
    deliverableKitLabel: 'BA Deliverables:',
    projectsTitle: 'PROJECTS',
    personalProjectsTitle: 'PERSONAL PROJECTS',
    link: 'Website',
    keyHighlights: 'Key highlights',
    customer: 'Customer',
    description: 'Description',
    teamSize: 'Team size',
    myPosition: 'My position',
    myResponsibilities: 'My responsibilities',
    deliverables: 'Deliverables',
    technologiesUsed: 'Technologies used',
    yearsExp: n => (n === 1 ? '1 year of experience' : `${n} years of experience`),
    skillCategoryLabel: {
      frontend: 'Frontend',
      backend: 'Backend',
      database: 'Databases',
      analysis: 'Analysis & Design'
    }
  }
}

const renderProjectTable = (project: Project, c: CvContent, ui: Labels, data: CvData): string => {
  const pc = c.projects[project.slug]
  if (!pc) return ''

  const roleLabel = c.roles[project.role] ?? project.role
  const customerLabel = c.customers[project.customer] ?? project.customer
  const award = project.achievementId ? data.resume.achievements.find(a => a.id === project.achievementId) : undefined
  const awardLabel = award ? c.achievements[award.id] ?? award.id : ''
  const positionText = awardLabel ? `${roleLabel} (${awardLabel})` : roleLabel

  const deliverables = (project.deliverables ?? []).map(d => c.deliverables[d] ?? d)
  const respHtml = pc.responsibilities.map(item => `<div>- ${escapeHtml(item)}</div>`).join('')
  const techText = project.technologies.length ? `- ${project.technologies.join(', ')}` : ''

  return `
    <div class="project-block">
      <div class="project-title">${escapeHtml(pc.title)}</div>
      <div class="project-period">(${escapeHtml(project.period)})</div>
      <table class="project-table">
        <tbody>
          <tr>
            <th>${escapeHtml(ui.customer)}</th>
            <td>${escapeHtml(customerLabel)}</td>
          </tr>
          <tr>
            <th>${escapeHtml(ui.description)}</th>
            <td>${escapeHtml(pc.summary)}</td>
          </tr>
          <tr>
            <th>${escapeHtml(ui.teamSize)}</th>
            <td>${escapeHtml(String(project.teamSize))}</td>
          </tr>
          <tr>
            <th>${escapeHtml(ui.myPosition)}</th>
            <td>${escapeHtml(positionText)}</td>
          </tr>
          <tr>
            <th>${escapeHtml(ui.myResponsibilities)}</th>
            <td>${respHtml}</td>
          </tr>
          ${
            deliverables.length
              ? `<tr>
            <th>${escapeHtml(ui.deliverables)}</th>
            <td>- ${escapeHtml(deliverables.join(', '))}</td>
          </tr>`
              : ''
          }
          <tr>
            <th>${escapeHtml(ui.technologiesUsed)}</th>
            <td>${escapeHtml(techText)}</td>
          </tr>
        </tbody>
      </table>
    </div>`
}

const renderPersonalProjectTable = (project: PersonalProject, c: CvContent, ui: Labels): string => {
  const pc = c.personalProjects[project.slug]
  if (!pc) return ''
  const highlightsHtml = pc.highlights.map(item => `<div>- ${escapeHtml(item)}</div>`).join('')
  const techText = project.technologies.length ? `- ${project.technologies.join(', ')}` : ''

  return `
    <div class="project-block">
      <div class="project-title">${escapeHtml(pc.title)} — ${escapeHtml(pc.tagline)}</div>
      <div class="project-period">(${escapeHtml(project.period)})</div>
      <table class="project-table">
        <tbody>
          <tr>
            <th>${escapeHtml(ui.link)}</th>
            <td><a href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(project.url)}</a></td>
          </tr>
          <tr>
            <th>${escapeHtml(ui.myPosition)}</th>
            <td>${escapeHtml(pc.role)}</td>
          </tr>
          <tr>
            <th>${escapeHtml(ui.description)}</th>
            <td>${escapeHtml(pc.summary)}</td>
          </tr>
          <tr>
            <th>${escapeHtml(ui.keyHighlights)}</th>
            <td>${highlightsHtml}</td>
          </tr>
          <tr>
            <th>${escapeHtml(ui.technologiesUsed)}</th>
            <td>${escapeHtml(techText)}</td>
          </tr>
        </tbody>
      </table>
    </div>`
}

const renderLocaleBody = (data: CvData, locale: Locale): string => {
  const c = data.content[locale]
  const ui = UI_LABELS[locale]
  const { personalInfo, education, companies, customers, skills, achievements, projects, builderTimeline, analystTimeline } =
    data.resume
  const currentYear = new Date().getFullYear()
  const devYears = Math.max(1, currentYear - data.meta.careerStart)
  const baYears = Math.max(1, currentYear - data.meta.baStart)

  const socialsHtml = personalInfo.socialLinks
    .filter(s => s.url)
    .map(s => `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.platform)}</a>`)
    .join(' · ')

  // Work Experience (reverse chronological, matching screenshots)
  const allMilestones = [...analystTimeline, ...builderTimeline]
  const orderedCompanies = [...companies].reverse()
  const experienceHtml = orderedCompanies
    .map((comp, idx) => {
      const compInfo = c.companies[comp.i18nKey]
      const period = `${comp.start} - ${comp.end ?? ui.present}`
      const keyClients = customers.filter(cu => cu.company === comp.name && cu.keyClient)
      const compAchievements = achievements.filter(a => a.company === comp.name)

      // Collect concise milestone highlights for this company (deduped)
      const compMilestones = allMilestones
        .filter(m => m.company === comp.name)
        .map(m => c.milestones[m.id]?.desc)
        .filter((d): d is string => Boolean(d))
      const uniqueHighlights = [...new Set(compMilestones)]

      return `
        <div class="two-col-row${idx === orderedCompanies.length - 1 ? ' last' : ''}">
          <div class="col-left">${escapeHtml(period)}</div>
          <div class="col-right">
            <div class="item-heading">${escapeHtml(compInfo?.name ?? comp.name)}</div>
            <div class="item-sub">${escapeHtml(compInfo?.role ?? '')}</div>
            ${
              keyClients.length
                ? `<div class="item-line">${escapeHtml(ui.keyClients)} ${keyClients
                    .map(kc => escapeHtml(c.customers[kc.id] ?? kc.name))
                    .join(', ')}</div>`
                : ''
            }
            ${
              uniqueHighlights.length
                ? `<div class="sub-block">
                    <div>${escapeHtml(ui.mainResponsibilities)}</div>
                    ${uniqueHighlights.map(line => `<div>- ${escapeHtml(line)}</div>`).join('')}
                  </div>`
                : ''
            }
            ${
              compAchievements.length
                ? `<div class="sub-block">
                    <div>${escapeHtml(ui.achievements)}</div>
                    ${compAchievements
                      .map(a => {
                        const linked = a.projectSlug ? c.projects[a.projectSlug]?.title : undefined
                        const title = c.achievements[a.id] ?? a.id
                        return `<div>- ${escapeHtml(title)}${linked ? ` (${escapeHtml(linked)})` : ''}</div>`
                      })
                      .join('')}
                  </div>`
                : ''
            }
          </div>
        </div>`
    })
    .join('')

  // Skills section (2-column format like Screenshot 2: Technical Skills / Business Analysis & Knowledge)
  const techCategories: SkillCategory[] = ['frontend', 'backend', 'database']
  const techLines = techCategories
    .map(cat => {
      const list = skills.filter(s => s.category === cat).map(s => s.name)
      if (!list.length) return ''
      return `<div>- ${escapeHtml(ui.skillCategoryLabel[cat])}: ${escapeHtml(list.join(', '))}.</div>`
    })
    .join('')

  const analysisSkills = skills.filter(s => s.category === 'analysis')
  const kitNames = data.meta.deliverableKit.map(code => c.deliverables[code] ?? code)
  const highlightSkills = skills.filter(s => ['PHP / Laravel', 'Java / Spring', 'Vue.js (2 & 3)', 'React'].includes(s.name))

  const knowledgeLines = [
    ...highlightSkills.map(s => `- ${ui.yearsExp(skillYears(s, currentYear))}: ${s.name}.`),
    `- ${ui.yearsExp(baYears)}: ${analysisSkills.map(s => s.name).join(', ')}.`,
    `- ${ui.deliverableKitLabel} ${kitNames.join(', ')}.`,
    `- ${c.narrative.transition.quote.replace('{n}', String(devYears))}`
  ]
    .map(line => `<div>${escapeHtml(line)}</div>`)
    .join('')

  const projectsHtml = projects.map(p => renderProjectTable(p, c, ui, data)).join('')
  const personalProjectsHtml = (data.resume.personalProjects ?? [])
    .map(p => renderPersonalProjectTable(p, c, ui))
    .join('')

  return `
    <div class="cv-locale" data-locale="${locale}">
      <!-- Header -->
      <header class="cv-header">
        <img class="cv-avatar" src="./avatar.jpg" alt="${escapeHtml(c.profile.name)}" />
        <div class="cv-header-info">
          <h1 class="cv-name">${escapeHtml(c.profile.name)}</h1>
          <table class="info-table">
            <tbody>
              <tr>
                <th>${escapeHtml(ui.role)}</th>
                <td>${escapeHtml(c.profile.role)} → ${escapeHtml(c.profile.targetRole)}</td>
              </tr>
              <tr>
                <th>${escapeHtml(ui.phone)}</th>
                <td><a href="tel:${escapeHtml(personalInfo.phone.replace(/^0/, '+84'))}">${escapeHtml(formatPhone(personalInfo.phone))}</a></td>
              </tr>
              <tr>
                <th>${escapeHtml(ui.email)}</th>
                <td><a href="mailto:${escapeHtml(personalInfo.email)}">${escapeHtml(personalInfo.email)}</a></td>
              </tr>
              <tr>
                <th>${escapeHtml(ui.address)}</th>
                <td>${escapeHtml(c.profile.location)}</td>
              </tr>
              <tr>
                <th>${escapeHtml(ui.portfolio)}</th>
                <td><a href="${PORTFOLIO_URL}" target="_blank" rel="noopener noreferrer">${PORTFOLIO_URL}</a></td>
              </tr>
              <tr>
                <th>${escapeHtml(ui.website)}</th>
                <td>${socialsHtml}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </header>

      <!-- Objective -->
      <section class="cv-section">
        <h2 class="section-heading">${escapeHtml(ui.objectiveTitle)}</h2>
        <p class="body-para">${escapeHtml(c.profile.objective)} ${escapeHtml(c.narrative.contact.identity)}</p>
      </section>

      <!-- Education -->
      <section class="cv-section">
        <h2 class="section-heading">${escapeHtml(ui.educationTitle)}</h2>
        <div class="two-col-row last">
          <div class="col-left">${escapeHtml(education.period)}</div>
          <div class="col-right">
            <div class="item-heading">${escapeHtml(c.education.school)}</div>
            <div>${escapeHtml(ui.major)} ${escapeHtml(c.education.major)}</div>
            <div>${escapeHtml(ui.gpa)} ${escapeHtml(education.gpa)}</div>
          </div>
        </div>
      </section>

      <!-- Work Experience -->
      <section class="cv-section">
        <h2 class="section-heading">${escapeHtml(ui.experienceTitle)}</h2>
        ${experienceHtml}
      </section>

      <!-- Skills -->
      <section class="cv-section">
        <h2 class="section-heading">${escapeHtml(ui.skillsTitle)}</h2>
        <div class="two-col-row">
          <div class="col-left bold">${escapeHtml(ui.technicalSkills)}</div>
          <div class="col-right">${techLines}</div>
        </div>
        <div class="two-col-row last">
          <div class="col-left bold">${escapeHtml(ui.knowledgeAndBa)}</div>
          <div class="col-right">${knowledgeLines}</div>
        </div>
      </section>

      <!-- Projects -->
      <section class="cv-section">
        <h2 class="section-heading">${escapeHtml(ui.projectsTitle)}</h2>
        ${projectsHtml}
      </section>

      ${
        personalProjectsHtml
          ? `<!-- Personal Projects -->
      <section class="cv-section">
        <h2 class="section-heading">${escapeHtml(ui.personalProjectsTitle)}</h2>
        ${personalProjectsHtml}
      </section>`
          : ''
      }
    </div>`
}

export function renderHtmlCv(data: CvData): string {
  const viBody = renderLocaleBody(data, 'vi')
  const enBody = renderLocaleBody(data, 'en')
  const titleVi = `${data.content.vi.profile.name} — CV`
  const titleEn = `${data.content.en.profile.name} — CV`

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
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #eef2f6;
      --paper: #ffffff;
      --ink: #111111;
      --navy: #1b2f5c;
      --rule: #222222;
      --row-divider: #e5e7eb;
      --table-border: #8c8c8c;
      /* Portfolio design tokens (src/style.css) */
      --surface-lowest: rgba(6, 14, 32, 0.8);
      --surface-container: #171f33;
      --on-surface: #dae2fd;
      --on-surface-variant: #c3c6d7;
      --primary: #b4c5ff;
      --primary-container: #2563eb;
      --on-primary-container: #eeefff;
      --primary-blue-dark: #1d4ed8;
    }

    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      font-family: Arial, Helvetica, 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: var(--ink);
      background: var(--bg);
      font-size: 13.5px;
      line-height: 1.55;
      -webkit-font-smoothing: antialiased;
    }

    /* Portfolio-synced Header (matches src/components/layout/AppHeader.vue) */
    .site-header {
      position: sticky;
      top: 0;
      left: 0;
      width: 100%;
      z-index: 50;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      background: var(--surface-lowest);
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      box-shadow: 0 1px 8px rgba(0, 0, 0, 0.04);
    }
    .header-inner {
      height: 56px;
      width: 100%;
      padding: 0 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    @media (min-width: 640px) {
      .header-inner { padding: 0 24px; }
    }
    @media (min-width: 768px) {
      .header-inner { height: 80px; }
    }
    @media (min-width: 1024px) {
      .header-inner { padding: 0 32px; }
    }
    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 32px;
      padding: 0 12px;
      border-radius: 8px;
      text-decoration: none;
      font-size: 13px;
      font-weight: 600;
      color: var(--on-surface-variant);
      background: var(--surface-container);
      white-space: nowrap;
      transition: color 0.15s ease, background 0.15s ease;
    }
    .back-link:hover {
      color: var(--on-surface);
      background: #222a3d;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    @media (min-width: 640px) {
      .header-actions { gap: 12px; }
    }

    /* Exact LanguageSwitcher pill (matches LanguageSwitcher.vue) */
    .lang-toggle {
      display: inline-flex;
      align-items: center;
      height: 32px;
      border-radius: 9999px;
      background: var(--surface-container);
      padding: 2px;
      flex-shrink: 0;
    }
    .lang-btn {
      border: 0;
      background: transparent;
      color: var(--on-surface-variant);
      height: 28px;
      padding: 0 10px;
      border-radius: 9999px;
      font-family: inherit;
      font-size: 12px;
      line-height: 16px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      user-select: none;
      transition: color 0.15s ease, background 0.15s ease;
    }
    .lang-btn:hover { color: var(--on-surface); }
    .lang-btn.active {
      background: var(--primary-container);
      color: var(--on-primary-container);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
    }
    .lang-flag { font-size: 15px; line-height: 1; }

    .btn-download {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 32px;
      padding: 0 14px;
      border-radius: 8px;
      border: 0;
      background: var(--primary-container);
      color: var(--on-primary-container);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s ease, opacity 0.15s ease;
    }
    .btn-download:hover { background: var(--primary-blue-dark); }
    .btn-download:disabled { opacity: 0.65; cursor: wait; }

    /* Classic A4 Sheet */
    .page {
      max-width: 820px;
      margin: 24px auto 48px;
      background: var(--paper);
      box-shadow: 0 4px 24px rgba(15, 23, 42, 0.1);
      padding: 44px 52px;
    }

    .cv-locale { display: none; }
    .cv-locale.active { display: block; }

    /* Header matching Screenshot 1 */
    .cv-header {
      display: flex;
      align-items: flex-start;
      gap: 28px;
      margin-bottom: 24px;
    }
    .cv-avatar {
      width: 118px;
      height: 152px;
      object-fit: cover;
      object-position: center top;
      border-radius: 3px;
      border: 1px solid #e2e8f0;
      flex-shrink: 0;
      display: block;
    }
    .cv-header-info {
      flex: 1;
      min-width: 0;
    }
    .cv-name {
      margin: 0 0 10px;
      font-size: 30px;
      font-weight: 700;
      color: var(--navy);
      line-height: 1.2;
    }
    .info-table {
      border-collapse: collapse;
    }
    .info-table th,
    .info-table td {
      padding: 2.5px 0;
      text-align: left;
      vertical-align: top;
      font-size: 13.5px;
    }
    .info-table th {
      width: 125px;
      font-weight: 700;
      color: var(--ink);
      padding-right: 12px;
    }
    .info-table a {
      color: var(--ink);
      text-decoration: none;
    }
    .info-table a:hover {
      color: var(--navy);
      text-decoration: underline;
    }

    /* Section Headings (ALL CAPS + solid bottom rule) */
    .cv-section {
      margin-top: 24px;
    }
    .section-heading {
      margin: 0 0 12px;
      padding-bottom: 5px;
      font-size: 15px;
      font-weight: 700;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      color: var(--ink);
      border-bottom: 1.5px solid var(--rule);
    }

    .body-para {
      margin: 0;
      text-align: left;
    }

    /* Classic 2-Column Layout for Education, Work Experience, Skills */
    .two-col-row {
      display: grid;
      grid-template-columns: 28% minmax(0, 1fr);
      gap: 0 16px;
      padding: 10px 0 14px;
      border-bottom: 1px solid var(--row-divider);
    }
    .two-col-row.last {
      border-bottom: none;
      padding-bottom: 4px;
    }
    .col-left {
      color: var(--ink);
      font-size: 13.5px;
    }
    .col-left.bold {
      font-weight: 700;
    }
    .col-right {
      font-size: 13.5px;
      min-width: 0;
      overflow-wrap: break-word;
    }
    .item-heading {
      font-weight: 700;
      color: var(--ink);
    }
    .item-sub {
      margin-bottom: 2px;
    }
    .item-line {
      margin-top: 2px;
    }
    .sub-block {
      margin-top: 8px;
    }

    /* Classic Bordered Project Tables matching Screenshots 3, 4, 5 */
    .project-block {
      margin-bottom: 20px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .project-block:last-child {
      margin-bottom: 0;
    }
    .project-title {
      font-size: 14.5px;
      font-weight: 700;
      color: var(--ink);
      line-height: 1.35;
    }
    .project-period {
      font-size: 12.5px;
      color: var(--ink);
      margin-bottom: 6px;
    }
    .project-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }
    .project-table th,
    .project-table td {
      border: 1px solid var(--table-border);
      padding: 6px 9px;
      text-align: left;
      vertical-align: middle;
      font-size: 13px;
      line-height: 1.5;
      overflow-wrap: break-word;
      word-break: break-word;
    }
    .project-table th {
      width: 24%;
      font-weight: 700;
      color: var(--ink);
      background: #ffffff;
    }
    .project-table td {
      width: 76%;
      color: var(--ink);
    }

    @media (max-width: 680px) {
      .page {
        margin: 0;
        padding: 20px 16px;
        box-shadow: none;
      }
      .cv-header {
        flex-direction: column;
        gap: 14px;
      }
      .cv-avatar {
        width: 96px;
        height: 124px;
      }
      .two-col-row {
        grid-template-columns: 1fr;
        gap: 4px;
      }
      .project-table th {
        width: 34%;
      }
      .project-table td {
        width: 66%;
      }
    }

    @media print {
      @page {
        size: A4;
        margin: 14mm 15mm;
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
        box-shadow: none;
      }
      .cv-name { font-size: 24px; }
      .section-heading { font-size: 13.5px; }
      .project-table th,
      .project-table td {
        font-size: 11.5px;
        padding: 5px 7px;
      }
      a {
        color: inherit !important;
        text-decoration: none !important;
      }
    }
  </style>
</head>
<body>
  <header class="site-header">
    <div class="header-inner">
      <a class="back-link" href="./" id="back-link">${escapeHtml(UI_LABELS.vi.backToPortfolio)}</a>

      <div class="header-actions">
        <div class="lang-toggle" role="radiogroup" aria-label="Language">
          <button type="button" class="lang-btn" role="radio" data-set-lang="en" title="English">
            <span class="lang-flag" aria-hidden="true">🇬🇧</span>
            <span>ENG</span>
          </button>
          <button type="button" class="lang-btn" role="radio" data-set-lang="vi" title="Tiếng Việt">
            <span class="lang-flag" aria-hidden="true">🇻🇳</span>
            <span>VN</span>
          </button>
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
            wrapper.style.padding = '0 6px 0 0';
            wrapper.style.boxSizing = 'border-box';
            wrapper.style.background = '#ffffff';

            var clone = target.cloneNode(true);
            clone.style.display = 'block';
            clone.style.width = '100%';
            wrapper.appendChild(clone);

            return html2pdf()
              .set({
                margin: [12, 12, 12, 12],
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
                pagebreak: { mode: ['css', 'legacy'], avoid: ['.project-block', '.two-col-row'] }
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
