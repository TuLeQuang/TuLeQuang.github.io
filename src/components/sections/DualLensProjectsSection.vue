<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import AwardBadge from '@/components/common/AwardBadge.vue'
import DomainBadge from '@/components/common/DomainBadge.vue'
import { resumeData } from '@/data/resume'
import { useBreakpoint } from '@/composables/useBreakpoint'
import { useFocus } from '@/composables/useFocus'
import { useProjectSheet } from '@/composables/useProjectSheet'
import { focusLabel, useCv } from '@/composables/useCv'
import { customerOf, keyClientsOf } from '@/utils/customers'
import { projectMatchesFocus } from '@/utils/focusMatch'
import { roleStyles, techMatchesSkill } from '@/utils/styleMaps'
import type { CompanyId, FilterOption, Project, SkillCategory } from '@/types'

type LensMode = 'all' | 'ba' | 'tech'

const { t } = useI18n()
const cv = useCv()
const { isMobile } = useBreakpoint()
const { focus, focusCompany, focusCustomer, focusTech, clear } = useFocus()
const { openProject } = useProjectSheet()

const lens = ref<LensMode>('all')
const activeFilter = ref<string>('all')
const showAll = ref(false)
const openDrawers = ref<Record<string, boolean>>({})

const INITIAL_COUNT = 6

const matchesToolbarFilter = (project: Project, id: string): boolean => {
  if (id === 'all') return true
  const [kind, value] = id.split(':')
  if (kind === 'company') return project.company === value
  if (kind === 'customer') return project.customer === value
  return true
}

const filterOptions = computed<FilterOption[]>(() => {
  const byCompany = [...resumeData.companies].reverse().flatMap(company => {
    const parentId = `company:${company.name}`
    const clients = keyClientsOf(company.name).map(client => ({
      id: `customer:${client.id}`,
      label: client.name,
      parentId,
      hint: t('card.clientOf', { customer: client.name, company: company.name })
    }))
    return [{ id: parentId, label: company.name }, ...clients]
  })
  const counted = byCompany.map(o => ({
    ...o,
    count: resumeData.projects.filter(p => matchesToolbarFilter(p, o.id)).length
  }))
  return [{ id: 'all', label: '', count: resumeData.projects.length }, ...counted].filter(o => o.count > 0)
})

/** Synchronize toolbar + lens with global focus (from Credentials, Domain Ledger, or Skill Directory). */
watch(
  () => focus.value,
  current => {
    if (!current) {
      activeFilter.value = 'all'
      return
    }
    if (current.kind === 'company') {
      activeFilter.value = `company:${current.value}`
    } else if (current.kind === 'customer') {
      activeFilter.value = `customer:${current.value}`
    } else {
      activeFilter.value = 'all'
      if (current.kind === 'skill') {
        lens.value = current.value === 'analysis' ? 'ba' : 'tech'
      }
    }
  },
  { immediate: true }
)

const selectFilter = (id: string): void => {
  if (id === 'all' || activeFilter.value === id) {
    activeFilter.value = 'all'
    clear()
    return
  }
  activeFilter.value = id
  const [kind, value] = id.split(':')
  if (kind === 'company') focusCompany(value as CompanyId, 'none', 'analyst')
  else if (kind === 'customer') focusCustomer(value, 'none')
}

const selectLens = (mode: LensMode): void => {
  lens.value = mode
}

/** Filtered + lens-prioritized project list. */
const filteredProjects = computed(() => {
  let list = resumeData.projects.slice()

  if (focus.value) {
    list = list.filter(p => projectMatchesFocus(p, focus.value!))
  } else if (activeFilter.value !== 'all') {
    list = list.filter(p => matchesToolbarFilter(p, activeFilter.value))
  }

  if (lens.value === 'ba') {
    list = list.filter(p => p.tracks.includes('analyst'))
  } else if (lens.value === 'tech') {
    list = list.filter(p => p.tracks.includes('builder'))
  }

  return list
})

const hasActiveFilter = computed(() => lens.value !== 'all' || activeFilter.value !== 'all' || focus.value !== null)

const visibleProjects = computed(() => {
  if (showAll.value || hasActiveFilter.value) return filteredProjects.value
  return filteredProjects.value.slice(0, INITIAL_COUNT)
})

const hiddenCount = computed(() => Math.max(0, filteredProjects.value.length - visibleProjects.value.length))

const matchCategory = computed<SkillCategory | null>(() =>
  focus.value?.kind === 'skill' ? (focus.value.value as SkillCategory) : null
)

const activeFocusTag = computed(() => {
  if (!focus.value) return null
  if (focus.value.kind === 'company' || focus.value.kind === 'customer') return null
  return focusLabel(focus.value)
})

const ownerOf = (project: Project): string => {
  const customer = customerOf(project)
  return customer.keyClient
    ? t('card.clientOf', { customer: customer.name, company: customer.company })
    : customer.name
}

const isAnalystProject = (project: Project): boolean => project.tracks.includes('analyst')

const toggleRow = (project: Project): void => {
  if (isMobile.value) {
    openProject(project.slug, isAnalystProject(project) ? 'analyst' : 'builder')
    return
  }
  openDrawers.value[project.slug] = !openDrawers.value[project.slug]
}

const resetAll = (): void => {
  lens.value = 'all'
  activeFilter.value = 'all'
  clear()
}
</script>

<template>
  <section id="dual-lens-projects" class="w-full bg-ivory text-ink border-b border-rule py-14 md:py-20">
    <div class="max-w-6xl mx-auto px-gutter-mobile sm:px-gutter flex flex-col gap-8">
      <!-- Header + Dual-Lens Segmented Switcher -->
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-rule-strong">
        <div class="max-w-2xl">
          <h2 class="font-display text-headline-xl-mobile md:text-headline-xl text-ink tracking-tight">
            {{ t('dualLens.title') }}
          </h2>
          <p class="text-[15px] leading-relaxed text-ink-secondary mt-2 max-w-[60ch]">
            {{ t('dualLens.subtitle') }}
          </p>
        </div>

        <!-- Signature Dual-Lens Toggle: Both | BA & Pre-sale | Fullstack Tech -->
        <div
          class="inline-grid grid-cols-3 border border-ink bg-paper self-start lg:self-end shrink-0 max-sm:w-full"
          role="group"
          :aria-label="t('dualLens.title')"
        >
          <button
            type="button"
            class="min-h-10 px-3 sm:px-4 py-2 text-[13px] font-medium transition-colors border-r border-rule"
            :class="lens === 'all' ? 'bg-ink text-ivory' : 'text-ink hover:bg-ivory-muted'"
            :aria-pressed="lens === 'all'"
            @click="selectLens('all')"
          >
            {{ t('dualLens.lensAll') }}
          </button>
          <button
            type="button"
            class="min-h-10 px-3 sm:px-4 py-2 text-[13px] font-medium transition-colors border-r border-rule"
            :class="lens === 'ba' ? 'bg-pine text-ivory' : 'text-pine hover:bg-pine-soft'"
            :aria-pressed="lens === 'ba'"
            @click="selectLens('ba')"
          >
            {{ t('dualLens.lensBa') }}
          </button>
          <button
            type="button"
            class="min-h-10 px-3 sm:px-4 py-2 text-[13px] font-medium transition-colors"
            :class="lens === 'tech' ? 'bg-sienna text-ivory' : 'text-sienna hover:bg-sienna-soft'"
            :aria-pressed="lens === 'tech'"
            @click="selectLens('tech')"
          >
            {{ t('dualLens.lensTech') }}
          </button>
        </div>
      </div>

      <!-- Company / Key Client Filter Strip + Active Domain/Skill/Award Pill -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div
          class="flex items-center gap-1.5 max-md:w-full max-md:flex-nowrap max-md:overflow-x-auto max-md:no-scrollbar max-md:mask-fade-x md:flex-wrap"
          role="toolbar"
        >
          <button
            v-for="option in filterOptions"
            :key="option.id"
            type="button"
            :aria-pressed="activeFilter === option.id && !activeFocusTag"
            :title="option.hint"
            class="min-h-9 px-3 py-1.5 border font-mono-label text-[12px] font-medium transition-colors inline-flex items-center gap-1 max-md:shrink-0 max-md:whitespace-nowrap"
            :class="
              activeFilter === option.id && !activeFocusTag
                ? 'bg-ink text-ivory border-ink'
                : 'bg-paper text-ink-secondary border-rule hover:border-ink hover:text-ink'
            "
            @click="selectFilter(option.id)"
          >
            <span v-if="option.parentId" class="material-symbols-outlined text-[14px] opacity-70" aria-hidden="true">
              subdirectory_arrow_right
            </span>
            <span>{{ option.id === 'all' ? t('filters.all', { n: option.count }) : `${option.label} (${option.count})` }}</span>
          </button>
        </div>

        <button
          v-if="activeFocusTag"
          type="button"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-pine text-ivory font-mono-label text-[12px] font-medium"
          @click="clear"
        >
          <span>{{ t('nav.clearHighlight', { label: activeFocusTag }) }}</span>
          <span class="material-symbols-outlined text-[15px]" aria-hidden="true">close</span>
        </button>
      </div>

      <!-- Empty State -->
      <div v-if="!visibleProjects.length" class="p-8 border border-rule bg-paper text-center flex flex-col items-center gap-3">
        <p class="text-[15px] text-ink-secondary">{{ t('dualLens.empty') }}</p>
        <button
          type="button"
          class="px-4 py-2 bg-ink text-ivory text-[13px] font-medium hover:bg-pine transition-colors"
          @click="resetAll"
        >
          {{ t('dualLens.resetFilter') }}
        </button>
      </div>

      <!-- Unified 3-Column Dual-Lens Editorial Monograph Rows -->
      <div v-else class="flex flex-col border-t border-rule-strong">
        <article
          v-for="project in visibleProjects"
          :id="`project-${project.slug}`"
          :key="project.slug"
          class="scroll-mt-24 py-7 border-b border-rule grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start transition-colors"
          :class="focus && projectMatchesFocus(project, focus) ? 'bg-ivory-muted/50 -mx-3 px-3' : ''"
        >
          <!-- Column 1: Project Identity & Metadata (3 cols) -->
          <div class="lg:col-span-3 flex flex-col gap-2">
            <div class="flex flex-wrap items-center gap-1.5">
              <DomainBadge :domain="project.domain" />
              <AwardBadge v-if="project.achievementId" :achievement-id="project.achievementId" />
            </div>

            <h3 class="font-display text-[18px] leading-snug font-semibold tracking-[-0.015em] text-ink mt-0.5">
              {{ cv.projects[project.slug]?.title }}
            </h3>

            <div class="flex flex-col gap-1 font-mono-label text-[12px] text-ink-muted">
              <span class="text-ink-secondary font-medium">{{ ownerOf(project) }}</span>
              <span>{{ project.period }} · {{ t('common.team', { n: project.teamSize }) }}</span>
            </div>

            <div class="pt-1">
              <span class="inline-block px-2.5 py-0.5 font-mono-label text-[11px] font-medium" :class="roleStyles[project.role]">
                {{ cv.roles[project.role] }}
              </span>
            </div>
          </div>

          <!-- Column 2: Business / BA & Pre-sale Lens (5 cols) -->
          <div
            class="lg:col-span-5 p-4 sm:p-5 bg-pine-soft/75 border border-pine-border flex flex-col justify-between gap-3.5 transition-opacity duration-200"
            :class="lens === 'tech' ? 'lg:opacity-40' : ''"
          >
            <div>
              <span class="font-mono-label text-[11px] font-semibold uppercase tracking-wider text-pine block mb-2">
                {{ isAnalystProject(project) ? t('dualLens.colBa') : t('dualLens.colBaSystem') }}
              </span>
              <p class="text-[14px] leading-relaxed text-ink max-w-[54ch]">
                {{ cv.projects[project.slug]?.summary }}
              </p>
            </div>

            <div v-if="project.deliverables?.length" class="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-pine-border/80">
              <span class="font-mono-label text-[11px] text-pine/80 mr-1">{{ t('dualLens.deliverablesLabel') }}</span>
              <span
                v-for="code in project.deliverables"
                :key="code"
                class="px-2 py-0.5 font-mono-label text-[11px] border"
                :class="
                  matchCategory === 'analysis'
                    ? 'bg-pine text-ivory border-pine font-medium'
                    : 'bg-paper text-pine border-pine-border'
                "
              >
                {{ cv.deliverables[code] }}
              </span>
            </div>
          </div>

          <!-- Column 3: Fullstack Tech Lens (4 cols) -->
          <div
            class="lg:col-span-4 p-4 sm:p-5 bg-sienna-soft/75 border border-sienna-border flex flex-col justify-between gap-3.5 transition-opacity duration-200"
            :class="lens === 'ba' ? 'lg:opacity-40' : ''"
          >
            <div>
              <span class="font-mono-label text-[11px] font-semibold uppercase tracking-wider text-sienna block mb-2">
                {{ t('dualLens.colTech') }}
              </span>
              <ul class="flex flex-col gap-1.5 text-[13px] leading-relaxed text-ink-secondary">
                <li
                  v-for="(item, idx) in (cv.projects[project.slug]?.responsibilities ?? []).slice(0, 2)"
                  :key="idx"
                  class="flex items-start gap-2"
                >
                  <span class="text-sienna shrink-0" aria-hidden="true">—</span>
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>

            <div class="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-sienna-border/80">
              <button
                v-for="tech in project.technologies"
                :key="tech"
                type="button"
                class="px-2 py-0.5 font-mono-label text-[11px] border transition-colors"
                :class="
                  matchCategory && techMatchesSkill(tech, matchCategory)
                    ? 'bg-sienna text-ivory border-sienna font-medium'
                    : 'bg-paper text-ink-secondary border-sienna-border hover:border-sienna hover:text-sienna'
                "
                @click="focusTech(tech)"
              >
                {{ tech }}
              </button>
            </div>
          </div>

          <!-- Row Action: Expand full responsibilities (desktop drawer / mobile ProjectSheet) -->
          <div class="lg:col-span-9 lg:col-start-4 flex flex-col">
            <button
              type="button"
              class="self-start inline-flex items-center gap-1.5 font-mono-label text-[12px] text-ink-muted hover:text-ink transition-colors py-1"
              :aria-expanded="!!openDrawers[project.slug]"
              :aria-controls="`drawer-${project.slug}`"
              @click="toggleRow(project)"
            >
              <span>{{ openDrawers[project.slug] ? t('card.hideDetails') : t('card.viewDetails') }}</span>
              <span
                class="material-symbols-outlined text-[16px] transition-transform duration-200"
                :class="{ 'rotate-180': openDrawers[project.slug] }"
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>

            <div
              v-if="!isMobile"
              :id="`drawer-${project.slug}`"
              class="grid transition-[grid-template-rows,opacity] duration-200 ease-out"
              :class="openDrawers[project.slug] ? 'grid-rows-[1fr] opacity-100 mt-2' : 'grid-rows-[0fr] opacity-0'"
            >
              <div class="overflow-hidden">
                <div class="p-4 bg-paper border border-rule">
                  <span class="font-mono-label text-[11px] uppercase tracking-wider text-ink-muted block mb-2">
                    {{ t('card.responsibilities') }}
                  </span>
                  <ul class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[13px] text-ink-secondary">
                    <li
                      v-for="(item, idx) in cv.projects[project.slug]?.responsibilities ?? []"
                      :key="idx"
                      class="flex items-start gap-2"
                    >
                      <span class="text-pine shrink-0" aria-hidden="true">—</span>
                      <span>{{ item }}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>

      <!-- Show More / Collapse Control -->
      <div v-if="!hasActiveFilter && (hiddenCount > 0 || showAll)" class="flex justify-center pt-2">
        <button
          type="button"
          class="min-h-11 px-6 py-2.5 border border-ink bg-paper text-ink font-mono-label text-[13px] font-medium hover:bg-ink hover:text-ivory transition-colors inline-flex items-center gap-2"
          @click="showAll = !showAll"
        >
          <span>{{ showAll ? t('dualLens.showLess') : t('dualLens.showAll', { n: hiddenCount }) }}</span>
          <span class="material-symbols-outlined text-[17px]" aria-hidden="true">
            {{ showAll ? 'expand_less' : 'expand_more' }}
          </span>
        </button>
      </div>
    </div>
  </section>
</template>
