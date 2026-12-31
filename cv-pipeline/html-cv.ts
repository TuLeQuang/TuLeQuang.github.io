/**
 * Generates clean, print-ready A4 editorial HTML for a single locale (`en` | `vi`) directly
 * from CvData (`content/cv.md`), matching the `/cv` page and `tuquet.com/cv` A4 PDF layout.
 * Used by `cv-pipeline/pdf-cv.ts` to render vector PDFs (`public/cv/LeQuangTu_CV_{EN,VI}.pdf`).
 */
import type { CvContent, CvData, Locale, PersonalProject, Project, SkillCategory } from '../src/types/index.ts'

const PORTFOLIO_HOST = 'tulequang.github.io'
const PORTFOLIO_URL = `https://${PORTFOLIO_HOST}/`

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const formatPhone = (phone: string): string => phone.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3')

interface Labels {
  phone: string
  email: string
  location: string
  website: string
  summaryHeading: string
  educationHeading: string
  experienceHeading: string
  skillsHeading: string
  personalHeading: string
  projectsHeading: string
  role: string
  team: string
  keyImpact: string
  deliverables: string
  techStack: string
  present: string
  table: {
    period: string
    org: string
    detail: string
    from: string
    to: string
    company: string
    position: string
    scope: string
    domain: string
    technologies: string
  }
  skillCategories: Record<SkillCategory, string>
}

const LABELS: Record<Locale, Labels> = {
  en: {
    phone: 'Phone:',
    email: 'Email:',
    location: 'Location:',
    website: 'Website:',
    summaryHeading: 'Summary',
    educationHeading: 'Education & awards',
    experienceHeading: 'Work experience',
    skillsHeading: 'Skills',
    personalHeading: 'Personal product',
    projectsHeading: 'Selected projects',
    role: 'Role:',
    team: 'Team',
    keyImpact: 'Key Impact:',
    deliverables: 'Deliverables:',
    techStack: 'Tech Stack:',
    present: 'Present',
    table: {
      period: 'Period',
      org: 'Organization / School',
      detail: 'Award / Major',
      from: 'From',
      to: 'To',
      company: 'Company',
      position: 'Role',
      scope: 'Key Scope',
      domain: 'Area',
      technologies: 'Skills & tools',
    },
    skillCategories: {
      analysis: 'Analysis & Specification',
      frontend: 'Frontend',
      backend: 'Backend',
      database: 'Database & Data',
    },
  },
  vi: {
    phone: 'Điện thoại:',
    email: 'Email:',
    location: 'Địa điểm:',
    website: 'Website:',
    summaryHeading: 'Tóm tắt',
    educationHeading: 'Học vấn & giải thưởng',
    experienceHeading: 'Kinh nghiệm làm việc',
    skillsHeading: 'Kỹ năng chuyên môn',
    personalHeading: 'Dự án cá nhân',
    projectsHeading: 'Dự án tiêu biểu',
    role: 'Vai trò:',
    team: 'Quy mô',
    keyImpact: 'Đóng góp chính:',
    deliverables: 'Deliverables:',
    techStack: 'Công nghệ:',
    present: 'Hiện tại',
    table: {
      period: 'Thời gian',
      org: 'Tổ chức / Trường',
      detail: 'Giải thưởng / Chuyên ngành',
      from: 'Từ',
      to: 'Đến',
      company: 'Doanh nghiệp',
      position: 'Vị trí',
      scope: 'Phạm vi chính',
      domain: 'Nhóm kỹ năng',
      technologies: 'Công nghệ & công cụ',
    },
    skillCategories: {
      analysis: 'Phân tích & Đặc tả',
      frontend: 'Frontend',
      backend: 'Backend',
      database: 'Cơ sở dữ liệu',
    },
  },
}

const SKILL_CATEGORIES: SkillCategory[] = ['analysis', 'frontend', 'backend', 'database']

const buildCompanyScope = (companyName: string, data: CvData, c: CvContent): string => {
  const clients = data.resume.customers
    .filter(cust => cust.company === companyName && cust.keyClient)
    .map(cust => c.customers[cust.id] ?? cust.name)
  const domains = [
    ...new Set(
      data.resume.projects
        .filter(p => p.company === companyName)
        .map(p => c.domains[p.domain] ?? p.domain),
    ),
  ]
  const parts: string[] = []
  if (clients.length) parts.push(clients.join(', '))
  parts.push(domains.slice(0, 4).join(', '))
  return parts.join(' · ')
}

const renderPersonalProject = (item: PersonalProject, c: CvContent, ui: Labels): string => {
  const pc = c.personalProjects[item.slug]
  if (!pc) return ''
  const displayHost = item.url.replace(/^https?:\/\//, '').replace(/\/$/, '')
  const subBullets = [
    `<li>${escapeHtml(pc.summary)}</li>`,
    ...pc.highlights.map(hl => `<li>${escapeHtml(hl)}</li>`),
  ].join('')

  return `
    <div class="cv-entry">
      <h3 class="cv-entry-head">
        <span class="cv-entry-title">
          ${escapeHtml(pc.title)}
          <span class="cv-entry-meta">— ${escapeHtml(pc.tagline)} · <a href="${escapeHtml(item.url)}">${escapeHtml(displayHost)}</a></span>
        </span>
        <span class="cv-entry-date">${escapeHtml(item.period)}</span>
      </h3>
      <ul class="cv-bullets">
        <li><strong>${escapeHtml(ui.role)}</strong> ${escapeHtml(pc.role)}</li>
        <li>
          <strong>${escapeHtml(ui.keyImpact)}</strong>
          <ul class="cv-sub-bullets">${subBullets}</ul>
        </li>
        <li><strong>${escapeHtml(ui.techStack)}</strong> ${escapeHtml(item.technologies.join(', '))}</li>
      </ul>
    </div>
  `
}

const renderProject = (project: Project, c: CvContent, ui: Labels): string => {
  const pc = c.projects[project.slug]
  if (!pc) return ''

  const customerLabel = c.customers[project.customer] ?? project.customer
  const orgMeta =
    customerLabel !== project.company
      ? `${customerLabel} (${project.company})`
      : customerLabel
  const domainLabel = c.domains[project.domain] ?? project.domain
  const roleLabel = c.roles[project.role] ?? project.role
  const awardLabel = project.achievementId ? c.achievements[project.achievementId] ?? '' : ''
  const roleLine = [roleLabel, `${ui.team}: ${project.teamSize}`, awardLabel]
    .filter(Boolean)
    .join(' · ')

  const subBullets = [
    `<li>${escapeHtml(pc.summary)}</li>`,
    ...pc.responsibilities.map(r => `<li>${escapeHtml(r)}</li>`),
  ].join('')

  const deliverables = (project.deliverables ?? []).map(d => c.deliverables[d] ?? d)
  const deliverablesLi = deliverables.length
    ? `<li><strong>${escapeHtml(ui.deliverables)}</strong> ${escapeHtml(deliverables.join(', '))}</li>`
    : ''

  return `
    <div class="cv-entry">
      <h3 class="cv-entry-head">
        <span class="cv-entry-title">
          ${escapeHtml(pc.title)}
          <span class="cv-entry-meta">— ${escapeHtml(orgMeta)} · ${escapeHtml(domainLabel)}</span>
        </span>
        <span class="cv-entry-date">${escapeHtml(project.period)}</span>
      </h3>
      <ul class="cv-bullets">
        <li><strong>${escapeHtml(ui.role)}</strong> ${escapeHtml(roleLine)}</li>
        <li>
          <strong>${escapeHtml(ui.keyImpact)}</strong>
          <ul class="cv-sub-bullets">${subBullets}</ul>
        </li>
        ${deliverablesLi}
        <li><strong>${escapeHtml(ui.techStack)}</strong> ${escapeHtml(project.technologies.join(', '))}</li>
      </ul>
    </div>
  `
}

export function renderHtmlCv(data: CvData, locale: Locale = 'en'): string {
  const c = data.content[locale]
  const ui = LABELS[locale]
  const { personalInfo, education, companies, skills, achievements, personalProjects, projects } = data.resume

  const github = personalInfo.socialLinks.find(s => s.icon === 'github')
  const phoneDisplay = formatPhone(personalInfo.phone)
  const phoneHref = `tel:${personalInfo.phone.replace(/^0/, '+84')}`

  const educationRows = `
    <tr>
      <td class="col-time">${escapeHtml(education.period)}</td>
      <td class="col-org"><strong>${escapeHtml(c.education.school)}</strong></td>
      <td>${escapeHtml(c.education.major)} — GPA ${escapeHtml(education.gpa)}</td>
    </tr>
    ${achievements
      .map(ach => {
        const year = ach.id.match(/\d{4}/)?.[0] ?? ''
        const title = c.achievements[ach.id] ?? ach.id
        const proj = ach.projectSlug ? c.projects[ach.projectSlug]?.title ?? '' : ''
        return `
          <tr>
            <td class="col-time">${escapeHtml(year)}</td>
            <td class="col-org"><strong>${escapeHtml(ach.company)}</strong></td>
            <td><strong>${escapeHtml(title)}</strong>${proj ? ` — ${escapeHtml(proj)}` : ''}</td>
          </tr>
        `
      })
      .join('')}
  `

  const companyRows = [...companies]
    .reverse()
    .map(comp => {
      const compInfo = c.companies[comp.i18nKey]
      const name = compInfo?.name ?? comp.name
      const role = compInfo?.role ?? ''
      const scope = buildCompanyScope(comp.name, data, c)
      return `
        <tr>
          <td class="col-time">${escapeHtml(comp.start)}</td>
          <td class="col-time">${escapeHtml(comp.end ?? ui.present)}</td>
          <td class="col-org"><strong>${escapeHtml(name)}</strong></td>
          <td>${escapeHtml(role)}</td>
          <td>${escapeHtml(scope)}</td>
        </tr>
      `
    })
    .join('')

  const skillRows = SKILL_CATEGORIES.map(cat => {
    const list = skills
      .filter(s => s.category === cat)
      .map(s => s.name)
      .join(', ')
    return `
      <tr>
        <td class="col-domain">${escapeHtml(ui.skillCategories[cat])}</td>
        <td>${escapeHtml(list)}</td>
      </tr>
    `
  }).join('')

  const personalSection = personalProjects.length
    ? `
      <h2>${escapeHtml(ui.personalHeading)}</h2>
      ${personalProjects.map(item => renderPersonalProject(item, c, ui)).join('')}
    `
    : ''

  const projectsHtml = projects.map(p => renderProject(p, c, ui)).join('')

  return `<!doctype html>
<html lang="${locale}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(c.profile.name)} — CV</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
    rel="stylesheet"
  />
  <style>
    @page {
      size: A4;
      margin: 11mm 13mm 14mm 13mm;
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    html,
    body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #27272a;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
      font-size: 9.35px;
      line-height: 1.38;
      -webkit-font-smoothing: antialiased;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    /* Open editorial masthead matching tuquet.com/cv PDF */
    .cv-header {
      border-bottom: 1px solid #d4d4d8;
      padding: 0 0 9px;
      margin-bottom: 12px;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .cv-header-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .cv-name {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      line-height: 1.1;
      letter-spacing: -0.03em;
      color: #09090b;
    }

    .cv-role-badges {
      display: flex;
      flex-wrap: nowrap;
      gap: 4.5px;
      flex-shrink: 0;
    }

    .cv-role-badge {
      font-size: 7.9px;
      font-weight: 500;
      color: #3f3f46;
      background: transparent;
      border: 1px solid #d4d4d8;
      border-radius: 4px;
      padding: 2px 6.5px;
      white-space: nowrap;
    }

    .cv-contact-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 2px 14px;
      margin-top: 7px;
      font-size: 8.75px;
      line-height: 1.38;
      color: #18181b;
    }

    .cv-contact-grid strong {
      color: #71717a;
      font-weight: 500;
    }

    .cv-contact-grid a,
    .cv-contact-grid span {
      color: #18181b;
      font-weight: 500;
      text-decoration: none;
    }

    /* Section headings */
    h2 {
      font-size: 11.4px;
      font-weight: 700;
      letter-spacing: -0.015em;
      color: #09090b;
      margin: 12px 0 4.5px;
      line-height: 1.3;
      break-after: avoid;
      page-break-after: avoid;
    }

    .cv-header + h2 {
      margin-top: 0;
    }

    /* Horizontal editorial ledger tables */
    .cv-table {
      width: 100%;
      border-collapse: collapse;
      margin: 0 0 2px;
      font-size: 8.85px;
      line-height: 1.39;
      text-align: left;
    }

    .cv-table thead th {
      color: #52525b;
      font-size: 8px;
      font-weight: 600;
      letter-spacing: 0.02em;
      border-bottom: 1px solid #d4d4d8;
      padding: 2px 10px 4px 0;
      vertical-align: bottom;
      white-space: nowrap;
    }

    .cv-table tbody tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .cv-table tbody td {
      padding: 3.3px 10px 3.3px 0;
      border-bottom: 1px solid #e4e4e7;
      vertical-align: top;
      color: #27272a;
    }

    .cv-table th:last-child,
    .cv-table td:last-child {
      padding-right: 0;
    }

    .cv-table td strong {
      color: #09090b;
      font-weight: 600;
    }

    .cv-table .col-time {
      font-variant-numeric: tabular-nums;
      color: #52525b;
      font-weight: 500;
      white-space: nowrap;
    }

    .cv-table .col-org,
    .cv-table .col-domain {
      white-space: nowrap;
      color: #52525b;
      font-weight: 500;
    }

    /* Two-end editorial project entries */
    .cv-entry {
      margin-top: 8px;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    h2 + .cv-entry {
      margin-top: 3px;
    }

    .cv-entry-head {
      display: flex;
      flex-wrap: nowrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 10px;
      margin: 0 0 2px;
      break-after: avoid;
      page-break-after: avoid;
    }

    .cv-entry-title {
      flex: 1 1 auto;
      min-width: 0;
      font-size: 9.95px;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: #09090b;
      line-height: 1.3;
    }

    .cv-entry-meta,
    .cv-entry-meta a {
      font-size: 8.9px;
      font-weight: 400;
      color: #52525b;
      text-decoration: none;
    }

    .cv-entry-date {
      font-size: 8.5px;
      font-weight: 500;
      color: #71717a;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      flex-shrink: 0;
    }

    /* Bullet lists */
    .cv-bullets {
      margin: 1.5px 0 3.5px;
      padding-left: 13px;
      list-style-type: disc;
    }

    .cv-bullets > li {
      margin: 1px 0;
      color: #27272a;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .cv-bullets > li::marker {
      color: #a1a1aa;
    }

    .cv-bullets strong {
      color: #09090b;
      font-weight: 600;
    }

    .cv-sub-bullets {
      margin: 1.5px 0 1.5px;
      padding-left: 13px;
      list-style-type: circle;
    }

    .cv-sub-bullets > li {
      margin: 0.9px 0;
      color: #27272a;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .cv-sub-bullets > li::marker {
      color: #a1a1aa;
    }
  </style>
</head>
<body>
  <header class="cv-header">
    <div class="cv-header-top">
      <h1 class="cv-name">${escapeHtml(c.profile.name)}</h1>
      <div class="cv-role-badges">
        <span class="cv-role-badge">${escapeHtml(c.profile.role)}</span>
        <span class="cv-role-badge">${escapeHtml(c.profile.targetRole)}</span>
        <span class="cv-role-badge">Pre-sales</span>
      </div>
    </div>
    <div class="cv-contact-grid">
      <div><strong>${escapeHtml(ui.phone)}</strong> <a href="${escapeHtml(phoneHref)}">${escapeHtml(phoneDisplay)}</a></div>
      <div><strong>${escapeHtml(ui.email)}</strong> <a href="mailto:${escapeHtml(personalInfo.email)}">${escapeHtml(personalInfo.email)}</a></div>
      <div><strong>${escapeHtml(ui.location)}</strong> <span>${escapeHtml(c.profile.location)}</span></div>
      <div><strong>${escapeHtml(ui.website)}</strong> <a href="${PORTFOLIO_URL}">${PORTFOLIO_HOST}</a></div>
      ${github ? `<div><strong>GitHub:</strong> <a href="${escapeHtml(github.url)}">github.com/TuLeQuang</a></div>` : ''}
    </div>
  </header>

  <h2>${escapeHtml(ui.summaryHeading)}</h2>
  <ul class="cv-bullets">
    <li>${escapeHtml(c.profile.tagline)}</li>
    <li>${escapeHtml(c.narrative.contact.identity)}</li>
    <li>${escapeHtml(c.profile.objective)}</li>
  </ul>

  <h2>${escapeHtml(ui.educationHeading)}</h2>
  <table class="cv-table">
    <thead>
      <tr>
        <th>${escapeHtml(ui.table.period)}</th>
        <th>${escapeHtml(ui.table.org)}</th>
        <th>${escapeHtml(ui.table.detail)}</th>
      </tr>
    </thead>
    <tbody>${educationRows}</tbody>
  </table>

  <h2>${escapeHtml(ui.experienceHeading)}</h2>
  <table class="cv-table">
    <thead>
      <tr>
        <th>${escapeHtml(ui.table.from)}</th>
        <th>${escapeHtml(ui.table.to)}</th>
        <th>${escapeHtml(ui.table.company)}</th>
        <th>${escapeHtml(ui.table.position)}</th>
        <th>${escapeHtml(ui.table.scope)}</th>
      </tr>
    </thead>
    <tbody>${companyRows}</tbody>
  </table>

  <h2>${escapeHtml(ui.skillsHeading)}</h2>
  <table class="cv-table">
    <thead>
      <tr>
        <th>${escapeHtml(ui.table.domain)}</th>
        <th>${escapeHtml(ui.table.technologies)}</th>
      </tr>
    </thead>
    <tbody>${skillRows}</tbody>
  </table>

  ${personalSection}

  <h2>${escapeHtml(ui.projectsHeading)}</h2>
  ${projectsHtml}
</body>
</html>
`
}
