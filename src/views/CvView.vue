<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, ChevronDown, Download, Link2 } from '@lucide/vue'
import { useCv } from '@/composables/useCv'
import { useLocale } from '@/composables/useLocale'
import { resumeData } from '@/data/resume'
import { cvFileName, cvHref, telHref } from '@/utils/contact'
import { keyClientsOf } from '@/utils/customers'
import type { Locale, SkillCategory } from '@/types'
import ReturnLink from '@/components/ReturnLink.vue'

const { t } = useI18n()
const cv = useCv()
const { locale } = useLocale()

const copied = ref<null | Locale>(null)
const openMenu = ref<null | 'download' | 'copy'>(null)
const actionsRef = ref<HTMLElement | null>(null)
let copiedTimer: ReturnType<typeof setTimeout> | undefined

const pdfHref = (lang: Locale): string => cvHref(lang)
const pdfDownloadName = (lang: Locale): string => cvFileName(lang)

const activePdfLabel = computed(() => (locale.value === 'vi' ? 'PDF (VI)' : 'PDF (EN)'))

const copyPrimaryLabel = computed(() => {
  if (copied.value) {
    return t('cv.copiedCvLink', { lang: copied.value.toUpperCase() })
  }
  return t('cv.copyLink')
})

/** Format latest CV update date (e.g. "December 2026" / "Tháng 12, 2026") */
const lastUpdatedDate = computed(() => {
  const now = new Date()
  if (locale.value === 'vi') {
    return `Tháng ${now.getMonth() + 1}, ${now.getFullYear()}`
  }
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(now)
})

const toggleMenu = (menu: 'download' | 'copy'): void => {
  openMenu.value = openMenu.value === menu ? null : menu
}

const markCopied = (target: Locale): void => {
  copied.value = target
  if (copiedTimer) clearTimeout(copiedTimer)
  copiedTimer = setTimeout(() => {
    copied.value = null
  }, 2000)
}

const copyCvUrl = async (lang: Locale = locale.value): Promise<void> => {
  openMenu.value = null
  if (typeof window === 'undefined' || !navigator?.clipboard) return
  const url = new URL('/cv', window.location.origin)
  url.searchParams.set('lang', lang)
  try {
    await navigator.clipboard.writeText(url.toString())
    markCopied(lang)
  } catch {
    // ignore clipboard denial
  }
}

const onDocumentClick = (e: MouseEvent): void => {
  if (!openMenu.value) return
  if (actionsRef.value && !actionsRef.value.contains(e.target as Node)) {
    openMenu.value = null
  }
}

const onDocumentKeydown = (e: KeyboardEvent): void => {
  if (e.key === 'Escape' && openMenu.value) {
    e.preventDefault()
    openMenu.value = null
  }
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  window.addEventListener('keydown', onDocumentKeydown, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  window.removeEventListener('keydown', onDocumentKeydown, true)
  if (copiedTimer) clearTimeout(copiedTimer)
})

const githubUrl = computed(() => resumeData.personalInfo.socialLinks.find(s => s.icon === 'github')?.url)
const linkedinUrl = computed(() => resumeData.personalInfo.socialLinks.find(s => s.icon === 'linkedin')?.url)
const companiesChronological = computed(() => [...resumeData.companies].reverse())

const skillCategories: SkillCategory[] = ['analysis', 'frontend', 'backend', 'database']

const skillRows = computed(() =>
  skillCategories.map(cat => ({
    id: cat,
    label: t(`skills.categories.${cat}`),
    list: resumeData.skills
      .filter(s => s.category === cat)
      .map(s => s.name)
      .join(', '),
  })),
)

const companyScope = (companyName: string): string => {
  const clients = keyClientsOf(companyName).map(c => cv.value.customers[c.id])
  const domains = [
    ...new Set(
      resumeData.projects
        .filter(p => p.company === companyName)
        .map(p => cv.value.domains[p.domain] ?? p.domain),
    ),
  ]
  const parts: string[] = []
  if (clients.length) parts.push(clients.join(', '))
  parts.push(domains.slice(0, 4).join(', '))
  return parts.join(' · ')
}
</script>

<template>
  <section class="cv-page max-w-[56rem] mx-auto">
    <ReturnLink />

    <div class="mx-auto mb-8 print:hidden">
      <h1 class="text-[15px] font-semibold tracking-tight text-foreground m-0 mb-1">
        {{ t('cv.title') }}
      </h1>
      <p class="text-[13px] text-muted-foreground m-0">
        {{ t('cv.lastUpdated', { date: lastUpdatedDate }) }}
      </p>
    </div>

    <article class="prose mx-auto">
      <!-- Open editorial CV masthead -->
      <div class="cv-header mb-6">
        <div class="cv-header-top flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
          <div>
            <strong class="cv-name text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {{ cv.profile.name }}
            </strong>
          </div>
          <div class="cv-role-badges flex flex-wrap gap-1.5">
            <span class="cv-role-badge inline-flex items-center rounded border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">
              {{ cv.profile.role }}
            </span>
            <span class="cv-role-badge inline-flex items-center rounded border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">
              {{ cv.profile.targetRole }}
            </span>
            <span class="cv-role-badge inline-flex items-center rounded border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">
              Pre-sales
            </span>
          </div>
        </div>

        <div class="cv-contact-grid flex flex-wrap gap-x-4 gap-y-1.5 text-xs sm:text-sm text-foreground/85 pt-2 border-t border-border">
          <div>
            <strong class="text-muted-foreground">{{ t('cv.phone') }}:</strong>
            <a :href="telHref()" class="ml-1 hover:underline">{{ resumeData.personalInfo.phone }}</a>
          </div>
          <div>
            <strong class="text-muted-foreground">{{ t('cv.email') }}:</strong>
            <a :href="`mailto:${resumeData.personalInfo.email}`" class="ml-1 hover:underline">{{ resumeData.personalInfo.email }}</a>
          </div>
          <div>
            <strong class="text-muted-foreground">{{ t('cv.location') }}:</strong>
            <span class="cv-contact-val ml-1">{{ cv.profile.location }}</span>
          </div>
          <div v-if="githubUrl">
            <strong class="text-muted-foreground">GitHub:</strong>
            <a :href="githubUrl" target="_blank" rel="noopener noreferrer" class="ml-1 hover:underline">github.com/TuLeQuang</a>
          </div>
          <div v-if="linkedinUrl">
            <strong class="text-muted-foreground">LinkedIn:</strong>
            <a :href="linkedinUrl" target="_blank" rel="noopener noreferrer" class="ml-1 hover:underline">LinkedIn</a>
          </div>
        </div>

        <!-- Action buttons: Download PDF (EN/VI) + Copy Links (CV page / PDF VI / PDF EN) -->
        <div ref="actionsRef" class="flex flex-wrap items-center gap-2 my-4 print:hidden">
          <!-- Split Download PDF button (direct static PDF download, stays on /cv) -->
          <div class="relative inline-flex items-center">
            <a
              :href="pdfHref(locale)"
              :download="pdfDownloadName(locale)"
              data-slot="button"
              class="inline-flex items-center justify-center h-8 rounded-md rounded-r-none gap-1.5 px-3 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-all no-underline"
            >
              <Download class="size-4 shrink-0" aria-hidden="true" />
              <span>{{ activePdfLabel }}</span>
            </a>

            <button
              type="button"
              data-slot="button"
              class="inline-flex items-center justify-center h-8 rounded-md rounded-l-none border-0 border-l border-primary-foreground/20 px-2 bg-primary text-primary-foreground hover:bg-primary/90 transition-all"
              :aria-expanded="openMenu === 'download'"
              aria-haspopup="menu"
              :aria-label="t('cv.moreDownloadOptions')"
              @click="toggleMenu('download')"
            >
              <ChevronDown class="size-3.5 shrink-0" aria-hidden="true" />
            </button>

            <div
              v-if="openMenu === 'download'"
              role="menu"
              class="absolute left-0 top-full mt-1.5 z-50 w-52 rounded-md border border-border bg-popover text-popover-foreground p-1 shadow-md"
            >
              <div class="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                {{ t('cv.downloadPdfHeading') }}
              </div>
              <a
                :href="pdfHref('vi')"
                :download="pdfDownloadName('vi')"
                role="menuitem"
                data-slot="button"
                class="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-foreground hover:bg-accent hover:text-accent-foreground no-underline transition-colors"
                @click="openMenu = null"
              >
                <Download class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>{{ t('cv.downloadVi') }}</span>
              </a>
              <a
                :href="pdfHref('en')"
                :download="pdfDownloadName('en')"
                role="menuitem"
                data-slot="button"
                class="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-foreground hover:bg-accent hover:text-accent-foreground no-underline transition-colors"
                @click="openMenu = null"
              >
                <Download class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>{{ t('cv.downloadEn') }}</span>
              </a>
            </div>
          </div>

          <!-- Split Copy CV Link button (EN / VI page links) -->
          <div class="relative inline-flex items-center">
            <button
              type="button"
              data-slot="button"
              class="inline-flex items-center justify-center h-8 rounded-md rounded-r-none gap-1.5 px-3 text-sm font-medium border border-border bg-card text-foreground shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 transition-all"
              @click="copyCvUrl(locale)"
            >
              <Check v-if="copied !== null" class="size-4 shrink-0 text-primary" aria-hidden="true" />
              <Link2 v-else class="size-4 shrink-0" aria-hidden="true" />
              <span>{{ copyPrimaryLabel }}</span>
            </button>

            <button
              type="button"
              data-slot="button"
              class="inline-flex items-center justify-center h-8 rounded-md rounded-l-none border border-l-0 border-border px-2 bg-card text-foreground shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 transition-all"
              :aria-expanded="openMenu === 'copy'"
              aria-haspopup="menu"
              :aria-label="t('cv.moreCopyOptions')"
              @click="toggleMenu('copy')"
            >
              <ChevronDown class="size-3.5 shrink-0" aria-hidden="true" />
            </button>

            <div
              v-if="openMenu === 'copy'"
              role="menu"
              class="absolute left-0 top-full mt-1.5 z-50 w-52 rounded-md border border-border bg-popover text-popover-foreground p-1 shadow-md"
            >
              <div class="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                {{ t('cv.copyLinkHeading') }}
              </div>
              <button
                type="button"
                role="menuitem"
                class="w-full flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-left text-foreground hover:bg-accent hover:text-accent-foreground bg-transparent border-0 transition-colors"
                @click="copyCvUrl('vi')"
              >
                <Check v-if="copied === 'vi'" class="size-4 shrink-0 text-primary" aria-hidden="true" />
                <Link2 v-else class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>{{ copied === 'vi' ? t('cv.copiedCvLink', { lang: 'VI' }) : t('cv.copyCvVi') }}</span>
              </button>
              <button
                type="button"
                role="menuitem"
                class="w-full flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-left text-foreground hover:bg-accent hover:text-accent-foreground bg-transparent border-0 transition-colors"
                @click="copyCvUrl('en')"
              >
                <Check v-if="copied === 'en'" class="size-4 shrink-0 text-primary" aria-hidden="true" />
                <Link2 v-else class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>{{ copied === 'en' ? t('cv.copiedCvLink', { lang: 'EN' }) : t('cv.copyCvEn') }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Summary -->
      <h2>{{ t('cv.summaryHeading') }}</h2>
      <ul>
        <li>{{ cv.profile.tagline }}</li>
        <li>{{ cv.narrative.contact.identity }}</li>
        <li>{{ cv.profile.objective }}</li>
      </ul>

      <!-- Education & awards -->
      <h2>{{ t('cv.educationHeading') }}</h2>
      <table>
        <thead>
          <tr>
            <th>{{ t('cv.table.period') }}</th>
            <th>{{ t('cv.table.org') }}</th>
            <th>{{ t('cv.table.detail') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="whitespace-nowrap font-mono text-[0.9em] tabular-nums">{{ resumeData.education.period }}</td>
            <td><strong>{{ cv.education.school }}</strong></td>
            <td>{{ cv.education.major }} — GPA {{ resumeData.education.gpa }}</td>
          </tr>
          <tr v-for="ach in resumeData.achievements" :key="ach.id">
            <td class="whitespace-nowrap font-mono text-[0.9em] tabular-nums">
              {{ ach.id.match(/\d{4}/)?.[0] ?? '' }}
            </td>
            <td><strong>{{ ach.company }}</strong></td>
            <td>
              <strong>{{ cv.achievements[ach.id] }}</strong>
              <template v-if="ach.projectSlug"> — {{ cv.projects[ach.projectSlug]?.title }}</template>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Work experience -->
      <h2>{{ t('cv.experienceHeading') }}</h2>
      <table>
        <thead>
          <tr>
            <th>{{ t('cv.table.from') }}</th>
            <th>{{ t('cv.table.to') }}</th>
            <th>{{ t('cv.table.company') }}</th>
            <th>{{ t('cv.table.position') }}</th>
            <th>{{ t('cv.table.scope') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="company in companiesChronological" :key="company.i18nKey">
            <td class="whitespace-nowrap font-mono text-[0.9em] tabular-nums">{{ company.start }}</td>
            <td class="whitespace-nowrap font-mono text-[0.9em] tabular-nums">{{ company.end ?? t('cv.present') }}</td>
            <td class="whitespace-nowrap"><strong>{{ cv.companies[company.i18nKey]?.name }}</strong></td>
            <td>{{ cv.companies[company.i18nKey]?.role }}</td>
            <td>{{ companyScope(company.name) }}</td>
          </tr>
        </tbody>
      </table>

      <!-- Skills -->
      <h2>{{ t('cv.skillsHeading') }}</h2>
      <table>
        <thead>
          <tr>
            <th>{{ t('cv.table.domain') }}</th>
            <th>{{ t('cv.table.technologies') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in skillRows" :key="row.id">
            <td><strong>{{ row.label }}</strong></td>
            <td>{{ row.list }}</td>
          </tr>
        </tbody>
      </table>

      <!-- Personal product -->
      <template v-if="resumeData.personalProjects.length">
        <h2>{{ t('cv.personalHeading') }}</h2>
        <template v-for="item in resumeData.personalProjects" :key="item.slug">
          <h3 class="cv-entry-head">
            <span class="cv-entry-title">
              {{ cv.personalProjects[item.slug]?.title }}
              <span class="cv-entry-meta">
                — {{ cv.personalProjects[item.slug]?.tagline }} ·
                <a :href="item.url" target="_blank" rel="noopener noreferrer">
                  {{ item.url.replace(/^https?:\/\//, '').replace(/\/$/, '') }}
                </a>
              </span>
            </span>
            <span class="cv-entry-date">{{ item.period }}</span>
          </h3>
          <ul>
            <li><strong>{{ t('cv.role') }}:</strong> {{ cv.personalProjects[item.slug]?.role }}</li>
            <li>{{ cv.personalProjects[item.slug]?.summary }}</li>
            <li v-for="(hl, idx) in cv.personalProjects[item.slug]?.highlights" :key="idx">
              {{ hl }}
            </li>
            <li><strong>{{ t('cv.tech') }}:</strong> {{ item.technologies.join(', ') }}</li>
          </ul>
        </template>
      </template>

      <!-- Selected projects -->
      <h2>{{ t('cv.projectsHeading') }}</h2>
      <template v-for="project in resumeData.projects" :key="project.slug">
        <h3 class="cv-entry-head">
          <span class="cv-entry-title">
            {{ cv.projects[project.slug]?.title }}
            <span class="cv-entry-meta">
              — {{ cv.customers[project.customer] ?? project.customer }}
              <template v-if="(cv.customers[project.customer] ?? project.customer) !== project.company">
                ({{ project.company }})
              </template>
              · {{ cv.domains[project.domain] }}
            </span>
          </span>
          <span class="cv-entry-date">{{ project.period }}</span>
        </h3>
        <ul>
          <li>
            <strong>{{ t('cv.role') }}:</strong>
            {{ cv.roles[project.role] }} · {{ t('cv.team') }}: {{ project.teamSize }}
            <template v-if="project.achievementId"> · {{ cv.achievements[project.achievementId] }}</template>
          </li>
          <li>{{ cv.projects[project.slug]?.summary }}</li>
          <li v-for="(resp, idx) in cv.projects[project.slug]?.responsibilities" :key="idx">
            {{ resp }}
          </li>
          <li v-if="project.deliverables?.length">
            <strong>{{ t('cv.deliverables') }}:</strong>
            {{ project.deliverables.map(d => cv.deliverables[d]).join(', ') }}
          </li>
          <li><strong>{{ t('cv.tech') }}:</strong> {{ project.technologies.join(', ') }}</li>
        </ul>
      </template>
    </article>
  </section>
</template>
