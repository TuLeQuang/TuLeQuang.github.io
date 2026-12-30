/**
 * CLI for the CV pipeline (Node ≥ 22.18 runs .ts directly).
 *
 *   npm run cv:check   validate content/cv.md against the template + cv_transform_rules.md
 *   npm run cv:json    print the generated CvData (what the website receives)
 *   npm run cv:html    print the generated standalone HTML CV
 */
import { loadCv } from './index.ts'
import { scaffoldAiKnowledge } from './ai-scaffold.ts'
import { renderHtmlCv } from './html-cv.ts'

const command = process.argv[2] ?? 'check'

try {
  const { data, source, warnings } = loadCv()
  for (const w of warnings) console.warn(`⚠️  ${w}`)
  if (command === 'json') {
    process.stdout.write(`${JSON.stringify(data, null, 2)}\n`)
  } else if (command === 'html') {
    process.stdout.write(renderHtmlCv(data))
  } else {
    const r = data.resume
    console.log(
      `✅ content/cv.md is valid (schema v${data.schemaVersion}): ${r.projects.length} projects, ${r.companies.length} companies, ` +
        `${r.customers.length} customers, ${r.achievements.length} achievements, ` +
        `${r.builderTimeline.length + r.analystTimeline.length} milestones, ${r.skills.length} skills` +
        (warnings.length ? ` — ${warnings.length} warning(s)` : '')
    )

    // Tự động kiểm tra và scaffold template cho AI Chat nếu có dự án / thành tựu mới
    const scaffold = scaffoldAiKnowledge(source)
    if (scaffold.addedProjects.length > 0 || scaffold.addedPersonalProjects.length > 0 || scaffold.addedAchievements.length > 0) {
      if (scaffold.addedProjects.length > 0) {
        console.log(`✨ [AI Scaffold] Đã tự động tạo template cho dự án mới: ${scaffold.addedProjects.map(p => `'${p}'`).join(', ')} trong ${scaffold.filePath}`)
      }
      if (scaffold.addedPersonalProjects.length > 0) {
        console.log(`✨ [AI Scaffold] Đã tự động tạo template cho dự án cá nhân mới: ${scaffold.addedPersonalProjects.map(p => `'${p}'`).join(', ')} trong ${scaffold.filePath}`)
      }
      if (scaffold.addedAchievements.length > 0) {
        console.log(`✨ [AI Scaffold] Đã tự động tạo template cho thành tựu mới: ${scaffold.addedAchievements.map(a => `'${a}'`).join(', ')} trong ${scaffold.filePath}`)
      }
      console.log(`👉 Bạn chỉ cần mở file '${scaffold.filePath}' và điền nội dung vào các mục [CẦN ĐIỀN]!`)
    } else if (!scaffold.skipped) {
      console.log(`✨ [AI Scaffold] Hồ sơ tri thức AI (${scaffold.filePath}) đã đồng bộ đầy đủ các ID dự án & thành tựu.`)
    }
  }
} catch (error) {
  console.error(`❌ ${(error as Error).message}`)
  process.exit(1)
}
