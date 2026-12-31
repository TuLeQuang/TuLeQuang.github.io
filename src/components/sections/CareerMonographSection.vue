<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import AwardBadge from '@/components/common/AwardBadge.vue'
import { resumeData } from '@/data/resume'
import { useFocus } from '@/composables/useFocus'
import { cvMeta, fill, useCv } from '@/composables/useCv'
import { baYears, careerYears, skillYears } from '@/utils/experience'
import { milestoneMatchesFocus } from '@/utils/focusMatch'
import type { ProjectTrack, SkillCategory, TimelineMilestone } from '@/types'

const { t } = useI18n()
const cv = useCv()
const { focus, focusSkill } = useFocus()

const stats = computed(() => [
  { key: 'devYears', value: `${careerYears()}+` },
  { key: 'baYears', value: `${baYears()}+` },
  { key: 'projects', value: `${resumeData.projects.length}` },
  { key: 'domains', value: `${new Set(resumeData.projects.map(p => p.domain)).size}` },
  { key: 'honors', value: `${resumeData.achievements.length}` }
])

interface UnifiedMilestone extends TimelineMilestone {
  track: ProjectTrack
  sortYear: number
}

const endYearOf = (yearStr: string): number => {
  const nums = (yearStr.match(/\b(19|20)\d{2}\b/g) ?? []).map(Number)
  return nums.length ? Math.max(...nums) : 0
}

/** Merge BA & Fullstack milestones into one chronological editorial ledger (newest first). */
const timeline = computed<UnifiedMilestone[]>(() => {
  const analyst: UnifiedMilestone[] = resumeData.analystTimeline.map(m => ({
    ...m,
    track: 'analyst',
    sortYear: endYearOf(m.year)
  }))
  const builder: UnifiedMilestone[] = resumeData.builderTimeline.map(m => ({
    ...m,
    track: 'builder',
    sortYear: endYearOf(m.year)
  }))
  return [...analyst, ...builder].sort((a, b) => {
    if (b.sortYear !== a.sortYear) return b.sortYear - a.sortYear
    if (a.track !== b.track) return a.track === 'analyst' ? -1 : 1
    return 0
  })
})

const skillGroups: Array<{ id: SkillCategory; tone: 'pine' | 'sienna' }> = [
  { id: 'analysis', tone: 'pine' },
  { id: 'frontend', tone: 'sienna' },
  { id: 'backend', tone: 'sienna' },
  { id: 'database', tone: 'sienna' }
]

const skillsOf = (category: SkillCategory) => resumeData.skills.filter(s => s.category === category)
const isSkillActive = (category: SkillCategory): boolean =>
  focus.value?.kind === 'skill' && focus.value.value === category

const isMilestoneHighlighted = (m: UnifiedMilestone): boolean =>
  focus.value ? milestoneMatchesFocus(m, focus.value) : false

const deliverableKit = cvMeta.deliverableKit
</script>

<template>
  <section id="career-monograph" class="w-full bg-ivory text-ink border-b border-rule py-14 md:py-20">
    <div class="max-w-6xl mx-auto px-gutter-mobile sm:px-gutter flex flex-col gap-12">
      <!-- Top Editorial Pivot Statement + 5-Stat Ledger -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-rule-strong">
        <div class="lg:col-span-7 flex flex-col gap-3">
          <p class="font-mono-label text-[12px] uppercase tracking-wider text-pine">
            {{ t('transition.eyebrow') }}
          </p>
          <blockquote class="font-display text-[20px] leading-[28px] sm:text-[25px] sm:leading-[34px] font-semibold text-ink tracking-[-0.02em]">
            {{ fill(cv.narrative.transition.quote, { n: careerYears() }) }}
          </blockquote>
          <p class="text-[15px] leading-relaxed text-ink-secondary max-w-[58ch]">
            {{ cv.narrative.transition.body }}
          </p>
        </div>

        <dl class="lg:col-span-5 grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-3 border-t border-l border-rule bg-paper">
          <div
            v-for="(stat, index) in stats"
            :key="stat.key"
            class="p-4 border-r border-b border-rule flex flex-col"
            :class="{ 'col-span-2 sm:col-span-1 lg:col-span-2': index === stats.length - 1 }"
          >
            <dt class="order-2 font-mono-label text-[11px] text-ink-muted mt-1 leading-tight">
              {{ t(`transition.stats.${stat.key}`) }}
            </dt>
            <dd class="order-1 font-display text-[24px] leading-none font-semibold text-ink">
              {{ stat.value }}
            </dd>
          </div>
        </dl>
      </div>

      <!-- 2-Column Editorial Split: Unified Career Timeline (Left) | Typographic Skill Index (Right) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <!-- Left: Unified Chronological Career Timeline -->
        <div class="lg:col-span-7 flex flex-col gap-5">
          <h2 class="font-display text-[20px] font-semibold tracking-[-0.015em] text-ink">
            {{ t('career.timelineHeading') }}
          </h2>

          <ol class="flex flex-col border-t border-rule">
            <li
              v-for="m in timeline"
              :key="m.id"
              class="py-4 border-b border-rule grid grid-cols-1 sm:grid-cols-[108px_minmax(0,1fr)] gap-2 sm:gap-5 transition-colors"
              :class="isMilestoneHighlighted(m) ? 'bg-pine-soft/50 -mx-3 px-3' : ''"
            >
              <div class="flex sm:flex-col items-baseline sm:items-start justify-between gap-1">
                <span class="font-mono-label text-[13px] font-semibold text-ink">{{ m.year }}</span>
                <span
                  class="font-mono-label text-[11px]"
                  :class="m.track === 'analyst' ? 'text-pine' : 'text-sienna'"
                >
                  {{ m.track === 'analyst' ? t('career.trackBa') : t('career.trackTech') }}
                </span>
              </div>

              <div class="min-w-0 flex flex-col gap-1">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-[15px] font-semibold text-ink leading-snug">
                    {{ cv.milestones[m.id]?.title }}
                  </h3>
                  <AwardBadge v-if="m.achievementId" :achievement-id="m.achievementId" />
                </div>
                <p class="text-[14px] leading-relaxed text-ink-secondary max-w-[56ch]">
                  {{ cv.milestones[m.id]?.desc }}
                </p>
              </div>
            </li>
          </ol>
        </div>

        <!-- Right: Typographic Capability Index (No clunky progress bars!) -->
        <div class="lg:col-span-5 flex flex-col gap-5 lg:sticky lg:top-24">
          <div>
            <h2 class="font-display text-[20px] font-semibold tracking-[-0.015em] text-ink">
              {{ t('career.skillsHeading') }}
            </h2>
            <p class="font-mono-label text-[12px] text-ink-muted mt-1">
              {{ t('career.skillsHint') }}
            </p>
          </div>

          <div class="flex flex-col border-t border-rule bg-paper border-x">
            <button
              v-for="group in skillGroups"
              :key="group.id"
              type="button"
              class="w-full text-left p-5 border-b border-rule transition-colors flex flex-col gap-3"
              :class="
                isSkillActive(group.id)
                  ? group.tone === 'pine'
                    ? 'bg-pine text-ivory'
                    : 'bg-sienna text-ivory'
                  : 'hover:bg-ivory-muted/70'
              "
              :aria-pressed="isSkillActive(group.id)"
              @click="focusSkill(group.id, 'track')"
            >
              <div class="flex items-center justify-between gap-2 w-full">
                <h3
                  class="font-mono-label text-[12px] font-semibold uppercase tracking-wider"
                  :class="
                    isSkillActive(group.id)
                      ? 'text-ivory'
                      : group.tone === 'pine'
                        ? 'text-pine'
                        : 'text-sienna'
                  "
                >
                  {{ t(`builder.skills.${group.id}`) }}
                </h3>
                <span
                  class="material-symbols-outlined text-[16px]"
                  :class="isSkillActive(group.id) ? 'text-ivory' : 'text-ink-muted'"
                  aria-hidden="true"
                >
                  north_east
                </span>
              </div>

              <div class="flex flex-wrap gap-x-4 gap-y-1.5">
                <span
                  v-for="skill in skillsOf(group.id)"
                  :key="skill.name"
                  class="text-[13px] inline-flex items-baseline gap-1.5"
                >
                  <span class="font-medium" :class="isSkillActive(group.id) ? 'text-ivory' : 'text-ink'">
                    {{ skill.name }}
                  </span>
                  <span
                    class="font-mono-label text-[11px]"
                    :class="isSkillActive(group.id) ? 'text-ivory/75' : 'text-ink-muted'"
                  >
                    {{ t('common.years', { n: skillYears(skill) }) }}
                  </span>
                </span>
              </div>
            </button>
          </div>

          <!-- Standard BA Deliverable Kit -->
          <div class="p-5 bg-pine-soft/60 border border-pine-border">
            <span class="font-mono-label text-[11px] font-semibold uppercase tracking-wider text-pine block mb-2.5">
              {{ t('career.deliverableKit') }}
            </span>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="code in deliverableKit"
                :key="code"
                class="px-2.5 py-1 bg-paper border border-pine-border font-mono-label text-[12px] text-pine"
              >
                {{ cv.deliverables[code] }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
