<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCv } from '@/composables/useCv'
import { navigate } from '@/composables/useRouter'
import { resumeData } from '@/data/resume'
import ReturnLink from '@/components/ReturnLink.vue'

const { t } = useI18n()
const cv = useCv()

type TrackFilter = 'all' | 'analyst' | 'builder'

const activeFilter = ref<TrackFilter>('all')
const expandedSlugs = ref<Set<string>>(new Set())

const toggleExpand = (slug: string): void => {
  const next = new Set(expandedSlugs.value)
  if (next.has(slug)) next.delete(slug)
  else next.add(slug)
  expandedSlugs.value = next
}

const isExpanded = (slug: string): boolean => expandedSlugs.value.has(slug)

const analystCount = computed(() => resumeData.projects.filter(p => p.tracks.includes('analyst')).length)
const builderCount = computed(() => resumeData.projects.filter(p => p.tracks.includes('builder')).length)

const filteredProjects = computed(() => {
  if (activeFilter.value === 'all') return resumeData.projects
  return resumeData.projects.filter(p => p.tracks.includes(activeFilter.value as 'analyst' | 'builder'))
})

const formatHost = (url: string): string => {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

const customerLabel = (customerId: string): string => cv.value.customers[customerId] ?? customerId
</script>

<template>
  <section class="max-w-[620px] mx-auto">
    <ReturnLink />

    <header class="mb-8">
      <h1 class="text-[15px] font-semibold tracking-tight text-foreground m-0 mb-1">
        {{ t('projects.title') }}
      </h1>
      <p class="text-[14px] text-muted-foreground m-0">
        {{ t('projects.subtitle') }}
      </p>
    </header>

    <!-- Personal product(s) — exact tuquet.com ProjectsLedger rhythm -->
    <div v-if="resumeData.personalProjects.length" class="mb-10">
      <div class="flex flex-col gap-1">
        <div
          v-for="item in resumeData.personalProjects"
          :key="item.slug"
          class="py-5 first:pt-1"
        >
          <a
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            class="group flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-6 no-underline transition-opacity hover:opacity-80"
          >
            <div class="min-w-0 flex-1">
              <div class="flex items-baseline gap-2">
                <span class="text-[15px] font-medium text-foreground tracking-tight">
                  {{ cv.personalProjects[item.slug]?.title }}
                </span>
                <span class="text-[12px] text-muted-foreground font-normal">
                  {{ t('projects.live') }}
                </span>
              </div>
              <p class="text-[14px] leading-[1.55] text-muted-foreground m-0 mt-1">
                {{ cv.personalProjects[item.slug]?.summary }}
              </p>
            </div>

            <span class="text-[13px] text-muted-foreground/80 group-hover:text-foreground transition-colors whitespace-nowrap shrink-0 sm:text-right">
              {{ formatHost(item.url) }}
            </span>
          </a>

          <div class="mt-2 flex items-center gap-3">
            <button
              type="button"
              class="text-[12px] text-muted-foreground hover:text-foreground transition-colors bg-transparent border-0 p-0"
              :aria-expanded="isExpanded(item.slug)"
              @click="toggleExpand(item.slug)"
            >
              {{ isExpanded(item.slug) ? t('projects.hide') : t('projects.details') }}
            </button>
          </div>

          <div
            v-if="isExpanded(item.slug)"
            class="mt-3 pl-3.5 border-l border-border flex flex-col gap-2 text-[13.5px] leading-[1.6] text-zinc-600 dark:text-zinc-400"
          >
            <ul class="pl-4 flex flex-col gap-1 list-disc">
              <li v-for="(hl, idx) in cv.personalProjects[item.slug]?.highlights" :key="idx">
                {{ hl }}
              </li>
            </ul>
            <div class="font-mono text-[11.5px] text-muted-foreground">
              {{ item.technologies.join(' · ') }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Enterprise projects ledger -->
    <div>
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-3 flex-1 min-w-[140px]">
          <h2 class="text-[13px] font-semibold tracking-tight text-foreground m-0 whitespace-nowrap">
            {{ t('projects.enterpriseHeading') }}
          </h2>
          <div class="h-px flex-1 bg-border/60" />
        </div>

        <div class="inline-flex items-center gap-1 text-[12px]" role="tablist">
          <button
            type="button"
            role="tab"
            :aria-selected="activeFilter === 'all'"
            class="px-2 py-0.5 rounded-md border transition-colors"
            :class="activeFilter === 'all'
              ? 'border-border bg-secondary text-foreground font-medium'
              : 'border-transparent text-muted-foreground hover:text-foreground bg-transparent'"
            @click="activeFilter = 'all'"
          >
            {{ t('projects.filterAll') }} ({{ resumeData.projects.length }})
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="activeFilter === 'analyst'"
            class="px-2 py-0.5 rounded-md border transition-colors"
            :class="activeFilter === 'analyst'
              ? 'border-border bg-secondary text-foreground font-medium'
              : 'border-transparent text-muted-foreground hover:text-foreground bg-transparent'"
            @click="activeFilter = 'analyst'"
          >
            {{ t('projects.filterAnalyst') }} ({{ analystCount }})
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="activeFilter === 'builder'"
            class="px-2 py-0.5 rounded-md border transition-colors"
            :class="activeFilter === 'builder'
              ? 'border-border bg-secondary text-foreground font-medium'
              : 'border-transparent text-muted-foreground hover:text-foreground bg-transparent'"
            @click="activeFilter = 'builder'"
          >
            {{ t('projects.filterBuilder') }} ({{ builderCount }})
          </button>
        </div>
      </div>

      <div class="flex flex-col gap-1">
        <article
          v-for="project in filteredProjects"
          :key="project.slug"
          class="py-5 first:pt-1"
        >
          <button
            type="button"
            class="group w-full text-left bg-transparent border-0 p-0 transition-opacity hover:opacity-80"
            :aria-expanded="isExpanded(project.slug)"
            @click="toggleExpand(project.slug)"
          >
            <div class="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-6">
              <div class="min-w-0 flex-1">
                <div class="flex items-baseline gap-2 flex-wrap">
                  <span class="text-[15px] font-medium text-foreground tracking-tight">
                    {{ cv.projects[project.slug]?.title }}
                  </span>
                  <span class="text-[12px] text-muted-foreground font-normal">
                    {{ cv.roles[project.role] }}
                  </span>
                  <span
                    v-if="project.achievementId"
                    class="text-[11px] font-mono text-muted-foreground"
                  >
                    · {{ cv.achievements[project.achievementId] }}
                  </span>
                </div>
                <p class="text-[14px] leading-[1.55] text-muted-foreground m-0 mt-1">
                  {{ cv.projects[project.slug]?.summary }}
                </p>
              </div>

              <span class="text-[13px] text-muted-foreground/80 group-hover:text-foreground transition-colors whitespace-nowrap shrink-0 sm:text-right">
                {{ customerLabel(project.customer) }}
              </span>
            </div>
          </button>

          <div
            v-if="isExpanded(project.slug)"
            class="mt-3.5 pl-3.5 border-l border-border flex flex-col gap-2.5 text-[13.5px] leading-[1.6] text-zinc-600 dark:text-zinc-400"
          >
            <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted-foreground font-mono">
              <span class="tabular-nums">{{ project.period }}</span>
              <span class="opacity-40">·</span>
              <span>{{ project.company }}</span>
              <span class="opacity-40">·</span>
              <span>{{ cv.domains[project.domain] }}</span>
              <span class="opacity-40">·</span>
              <span>{{ t('projects.team', { n: project.teamSize }) }}</span>
            </div>

            <ul class="pl-4 flex flex-col gap-1 list-disc">
              <li v-for="(item, idx) in cv.projects[project.slug]?.responsibilities" :key="idx">
                {{ item }}
              </li>
            </ul>

            <div v-if="project.deliverables?.length" class="text-[12px] text-muted-foreground">
              <span class="text-foreground font-medium mr-1">{{ t('projects.deliverables') }}:</span>
              <span>{{ project.deliverables.map(d => cv.deliverables[d]).join(', ') }}</span>
            </div>

            <div class="font-mono text-[11.5px] text-muted-foreground">
              {{ project.technologies.join(' · ') }}
            </div>
          </div>
        </article>
      </div>
    </div>

    <div class="mt-8 pt-4 text-[13px] text-muted-foreground">
      {{ t('projects.viewExperiencePrefix') }}
      <a
        href="/experience"
        class="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground transition-colors"
        @click.prevent="navigate('/experience')"
      >
        {{ t('projects.viewExperienceLink') }}
      </a>
    </div>
  </section>
</template>
