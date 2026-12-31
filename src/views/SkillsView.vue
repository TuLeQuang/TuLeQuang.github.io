<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { cvMeta, fill, useCv } from '@/composables/useCv'
import { resumeData } from '@/data/resume'
import { careerYears, skillYears } from '@/utils/experience'
import type { SkillCategory } from '@/types'
import ReturnLink from '@/components/ReturnLink.vue'

const { t } = useI18n()
const cv = useCv()

const categoryOrder: SkillCategory[] = ['analysis', 'frontend', 'backend', 'database']

const skillGroups = computed(() =>
  categoryOrder.map(cat => ({
    id: cat,
    title: t(`skills.categories.${cat}`),
    items: resumeData.skills.filter(s => s.category === cat),
  })),
)

const domainRows = computed(() => {
  const counts = new Map<string, number>()
  for (const project of resumeData.projects) {
    counts.set(project.domain, (counts.get(project.domain) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([domain, count]) => ({
      domain,
      label: cv.value.domains[domain] ?? domain,
      count,
    }))
    .sort((a, b) => b.count - a.count)
})

const analystProjectCount = computed(
  () => resumeData.projects.filter(p => p.tracks.includes('analyst') && p.company === 'CMC Global').length,
)

const bestBaAchievement = computed(() => resumeData.achievements.find(a => a.track === 'analyst'))

const strengthItems = computed(() => {
  const s = cv.value.narrative.strengths
  const baDomainLabels = resumeData.baDomains.map(d => cv.value.domains[d] ?? d).join(', ')
  const ach = bestBaAchievement.value
  const awardLabel = ach ? cv.value.achievements[ach.id] ?? '' : ''
  const awardProject = ach?.projectSlug ? cv.value.projects[ach.projectSlug]?.title ?? '' : ''

  const paramsMap: Record<string, Record<string, string | number>> = {
    bilingual: { n: careerYears(), start: 2019 },
    deliverables: {},
    presale: { n: analystProjectCount.value },
    domains: { n: resumeData.baDomains.length, domains: baDomainLabels },
    feasible: {},
    recognized: { award: awardLabel, project: awardProject },
  }

  return Object.entries(s).map(([key, item]) => ({
    key,
    title: item.title,
    proof: fill(item.proof, paramsMap[key] ?? {}),
  }))
})
</script>

<template>
  <section class="max-w-[620px] mx-auto">
    <ReturnLink />

    <header class="mb-8">
      <h1 class="text-[15px] font-semibold tracking-tight text-foreground m-0 mb-1">
        {{ t('skills.title') }}
      </h1>
      <p class="text-[14px] text-muted-foreground m-0">
        {{ t('skills.subtitle') }}
      </p>
    </header>

    <div class="flex flex-col gap-12">
      <!-- Core BA + Technical Strengths -->
      <div>
        <div class="flex items-center gap-3 mb-4">
          <h2 class="text-[13px] font-semibold tracking-tight text-foreground m-0 whitespace-nowrap">
            {{ t('skills.strengthsHeading') }}
          </h2>
          <div class="h-px flex-1 bg-border/60" />
        </div>

        <div class="divide-y divide-border/40">
          <div v-for="item in strengthItems" :key="item.key" class="py-3.5 first:pt-0">
            <div class="text-[14px] font-medium text-foreground">
              {{ item.title }}
            </div>
            <p class="text-[13.5px] leading-[1.55] text-muted-foreground m-0 mt-1">
              {{ item.proof }}
            </p>
          </div>
        </div>
      </div>

      <!-- Deliverable kit -->
      <div>
        <div class="flex items-center gap-3 mb-4">
          <h2 class="text-[13px] font-semibold tracking-tight text-foreground m-0 whitespace-nowrap">
            {{ t('skills.deliverablesHeading') }}
          </h2>
          <div class="h-px flex-1 bg-border/60" />
        </div>

        <div class="flex flex-wrap gap-2">
          <span
            v-for="code in cvMeta.deliverableKit"
            :key="code"
            class="text-[12px] font-mono text-foreground px-2.5 py-1 rounded-md border border-border/80 bg-secondary/70 dark:bg-zinc-900/50"
          >
            {{ cv.deliverables[code] }}
          </span>
        </div>
      </div>

      <!-- Domains covered -->
      <div>
        <div class="flex items-center gap-3 mb-4">
          <h2 class="text-[13px] font-semibold tracking-tight text-foreground m-0 whitespace-nowrap">
            {{ t('skills.domainsHeading') }}
          </h2>
          <div class="h-px flex-1 bg-border/60" />
        </div>

        <div class="divide-y divide-border/40">
          <div
            v-for="row in domainRows"
            :key="row.domain"
            class="py-3 first:pt-0 flex items-baseline justify-between gap-4"
          >
            <span class="text-[14px] text-foreground">{{ row.label }}</span>
            <span class="font-mono text-[12px] tabular-nums text-muted-foreground">
              {{ t('skills.projectCount', row.count) }}
            </span>
          </div>
        </div>
      </div>

      <!-- Technical & analysis stack -->
      <div v-for="group in skillGroups" :key="group.id">
        <div class="flex items-center gap-3 mb-4">
          <h2 class="text-[13px] font-semibold tracking-tight text-foreground m-0 whitespace-nowrap">
            {{ group.title }}
          </h2>
          <div class="h-px flex-1 bg-border/60" />
        </div>

        <div class="divide-y divide-border/40">
          <div
            v-for="skill in group.items"
            :key="skill.name"
            class="py-3 first:pt-0 flex items-baseline justify-between gap-4"
          >
            <span class="text-[14px] text-foreground">{{ skill.name }}</span>
            <span class="font-mono text-[12px] tabular-nums text-muted-foreground">
              {{ t('skills.years', skillYears(skill)) }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
