<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { fill, useCv } from '@/composables/useCv'
import { resumeData } from '@/data/resume'
import { keyClientsOf } from '@/utils/customers'
import { careerYears } from '@/utils/experience'
import ReturnLink from '@/components/ReturnLink.vue'

const { t } = useI18n()
const cv = useCv()

type Track = 'analyst' | 'builder'
const activeTrack = ref<Track>('analyst')

const companiesChronological = computed(() => [...resumeData.companies].reverse())

const milestones = computed(() => {
  const list = activeTrack.value === 'analyst' ? resumeData.analystTimeline : resumeData.builderTimeline
  return [...list].reverse()
})

const transitionQuote = computed(() =>
  fill(cv.value.narrative.transition.quote, { n: careerYears() }),
)
</script>

<template>
  <section class="max-w-[620px] mx-auto">
    <ReturnLink />

    <header class="mb-8">
      <h1 class="text-[15px] font-semibold tracking-tight text-foreground m-0 mb-1">
        {{ t('experience.title') }}
      </h1>
      <p class="text-[14px] text-muted-foreground m-0">
        {{ t('experience.subtitle') }}
      </p>
    </header>

    <div class="flex flex-col gap-12">
      <!-- Companies -->
      <div>
        <div class="flex items-center gap-3 mb-4">
          <h2 class="text-[13px] font-semibold tracking-tight text-foreground m-0 whitespace-nowrap">
            {{ t('experience.companiesHeading') }}
          </h2>
          <div class="h-px flex-1 bg-border/60" />
        </div>

        <div class="divide-y divide-border/40">
          <div
            v-for="company in companiesChronological"
            :key="company.i18nKey"
            class="py-3.5 first:pt-0 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-6"
          >
            <div class="min-w-0 flex-1">
              <div class="text-[15px] font-medium text-foreground tracking-tight">
                {{ cv.companies[company.i18nKey]?.name }}
              </div>
              <div class="text-[13.5px] leading-[1.55] text-muted-foreground mt-0.5">
                {{ cv.companies[company.i18nKey]?.role }}
              </div>
              <div
                v-if="keyClientsOf(company.name).length"
                class="text-[13px] text-muted-foreground mt-1.5"
              >
                <span class="mr-1">{{ t('experience.keyClients') }}</span>
                <span class="text-foreground font-medium">
                  {{ keyClientsOf(company.name).map(c => cv.customers[c.id]).join(', ') }}
                </span>
              </div>
            </div>

            <div class="font-mono text-[12px] tabular-nums text-muted-foreground whitespace-nowrap shrink-0">
              {{ company.start }} – {{ company.end ?? t('experience.present') }}
            </div>
          </div>
        </div>
      </div>

      <!-- Transition quote -->
      <blockquote class="m-0 pl-4 border-l-2 border-border text-[14.5px] leading-[1.65] text-zinc-600 dark:text-zinc-400">
        <p class="m-0">{{ transitionQuote }}</p>
        <p class="m-0 mt-1.5 text-[13px] text-muted-foreground">
          {{ cv.narrative.transition.bodyShort }}
        </p>
      </blockquote>

      <!-- Milestones -->
      <div>
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div class="flex items-center gap-3 flex-1 min-w-[120px]">
            <h2 class="text-[13px] font-semibold tracking-tight text-foreground m-0 whitespace-nowrap">
              {{ t('experience.milestonesHeading') }}
            </h2>
            <div class="h-px flex-1 bg-border/60" />
          </div>

          <div class="inline-flex items-center gap-1 text-[12px]" role="tablist">
            <button
              type="button"
              role="tab"
              :aria-selected="activeTrack === 'analyst'"
              class="px-2 py-0.5 rounded-md border transition-colors"
              :class="activeTrack === 'analyst'
                ? 'border-border bg-secondary text-foreground font-medium'
                : 'border-transparent text-muted-foreground hover:text-foreground bg-transparent'"
              @click="activeTrack = 'analyst'"
            >
              {{ t('experience.trackAnalyst') }}
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="activeTrack === 'builder'"
              class="px-2 py-0.5 rounded-md border transition-colors"
              :class="activeTrack === 'builder'
                ? 'border-border bg-secondary text-foreground font-medium'
                : 'border-transparent text-muted-foreground hover:text-foreground bg-transparent'"
              @click="activeTrack = 'builder'"
            >
              {{ t('experience.trackBuilder') }}
            </button>
          </div>
        </div>

        <div class="divide-y divide-border/40">
          <div
            v-for="item in milestones"
            :key="item.id"
            class="py-3.5 first:pt-0 grid grid-cols-1 sm:grid-cols-[92px_1fr] gap-1 sm:gap-4 items-baseline"
          >
            <div class="font-mono text-[12px] tabular-nums text-muted-foreground">
              {{ item.year }}
            </div>
            <div class="min-w-0">
              <div class="flex items-baseline gap-2 flex-wrap">
                <span class="text-[14.5px] font-medium text-foreground">
                  {{ cv.milestones[item.id]?.title }}
                </span>
                <span class="text-[12px] text-muted-foreground">
                  {{ item.company }}
                </span>
                <span
                  v-if="item.achievementId"
                  class="text-[11px] font-mono text-muted-foreground"
                >
                  · {{ cv.achievements[item.achievementId] }}
                </span>
              </div>
              <p class="text-[13.5px] leading-[1.55] text-muted-foreground m-0 mt-1">
                {{ cv.milestones[item.id]?.desc }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Education & recognition -->
      <div>
        <div class="flex items-center gap-3 mb-4">
          <h2 class="text-[13px] font-semibold tracking-tight text-foreground m-0 whitespace-nowrap">
            {{ t('experience.educationHeading') }}
          </h2>
          <div class="h-px flex-1 bg-border/60" />
        </div>

        <div class="divide-y divide-border/40">
          <div class="py-3.5 first:pt-0 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4">
            <div>
              <div class="text-[14.5px] font-medium text-foreground">
                {{ cv.education.school }}
              </div>
              <div class="text-[13.5px] leading-[1.55] text-muted-foreground mt-0.5">
                {{ cv.education.major }} · {{ t('experience.gpa', { gpa: resumeData.education.gpa }) }}
              </div>
            </div>
            <div class="font-mono text-[12px] tabular-nums text-muted-foreground whitespace-nowrap">
              {{ resumeData.education.period }}
            </div>
          </div>

          <div
            v-for="ach in resumeData.achievements"
            :key="ach.id"
            class="py-3.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4"
          >
            <div class="text-[14px] text-foreground font-medium">
              {{ cv.achievements[ach.id] }}
              <span v-if="ach.projectSlug" class="font-normal text-muted-foreground">
                — {{ cv.projects[ach.projectSlug]?.title }}
              </span>
            </div>
            <div class="text-[12.5px] text-muted-foreground whitespace-nowrap">
              {{ ach.company }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
