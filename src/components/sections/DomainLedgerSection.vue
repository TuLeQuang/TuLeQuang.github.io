<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { resumeData } from '@/data/resume'
import { useFocus } from '@/composables/useFocus'
import { useCv } from '@/composables/useCv'
import { domainStyles } from '@/utils/styleMaps'
import type { ProjectDomain } from '@/types'

const { t } = useI18n()
const cv = useCv()
const { focus, focusDomain } = useFocus()

/** Extract 4-digit years from a period string like "02/2026 – 03/2026, 10/2026 – 11/2026". */
const extractYears = (period: string): number[] =>
  (period.match(/\b(19|20)\d{2}\b/g) ?? []).map(Number)

interface DomainEntry {
  domain: ProjectDomain
  minYear: number
  maxYear: number
  span: string
  count: number
  sampleSlugs: string[]
}

/** Dynamically build the chronological Domain Learning Ledger from content/cv.md projects. */
const ledger = computed<DomainEntry[]>(() => {
  const map = new Map<ProjectDomain, { years: number[]; slugs: string[] }>()
  for (const project of resumeData.projects) {
    const entry = map.get(project.domain) ?? { years: [], slugs: [] }
    entry.years.push(...extractYears(project.period))
    entry.slugs.push(project.slug)
    map.set(project.domain, entry)
  }

  return Array.from(map.entries())
    .map(([domain, info]) => {
      const minYear = Math.min(...info.years)
      const maxYear = Math.max(...info.years)
      return {
        domain,
        minYear,
        maxYear,
        span: minYear === maxYear ? `${minYear}` : `${minYear} – ${maxYear}`,
        count: info.slugs.length,
        sampleSlugs: info.slugs.slice(0, 2)
      }
    })
    .sort((a, b) => a.minYear - b.minYear || a.maxYear - b.maxYear)
})

const isActive = (domain: ProjectDomain): boolean => focus.value?.kind === 'domain' && focus.value.value === domain
</script>

<template>
  <section id="domain-ledger" class="w-full bg-ivory-muted text-ink border-b border-rule py-14 md:py-20">
    <div class="max-w-6xl mx-auto px-gutter-mobile sm:px-gutter flex flex-col gap-8">
      <header class="max-w-2xl">
        <h2 class="font-display text-headline-xl-mobile md:text-headline-xl text-ink tracking-tight">
          {{ t('domainsLedger.title') }}
        </h2>
        <p class="text-[15px] leading-relaxed text-ink-secondary mt-2 max-w-[60ch]">
          {{ t('domainsLedger.subtitle') }}
        </p>
      </header>

      <!-- 4×2 Editorial Border-Grid Ledger (2×4 on mobile) -->
      <div class="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-rule-strong bg-paper">
        <button
          v-for="item in ledger"
          :key="item.domain"
          type="button"
          :aria-pressed="isActive(item.domain)"
          class="p-4 sm:p-5 border-r border-b border-rule text-left flex flex-col justify-between gap-3 transition-colors"
          :class="isActive(item.domain) ? 'bg-pine text-ivory' : 'hover:bg-ivory-muted/70'"
          @click="focusDomain(item.domain, 'track')"
        >
          <div>
            <div class="flex items-center justify-between gap-2 font-mono-label text-[11px] mb-2">
              <span class="inline-flex items-center gap-1.5" :class="isActive(item.domain) ? 'text-ivory/80' : 'text-ink-muted'">
                <span
                  class="w-2 h-2 rounded-full shrink-0"
                  :class="isActive(item.domain) ? 'bg-ivory' : domainStyles[item.domain]?.dot"
                  aria-hidden="true"
                />
                <span>{{ item.span }}</span>
              </span>
              <span :class="isActive(item.domain) ? 'text-ivory/80' : 'text-ink-muted'">
                {{ t('domainsLedger.count', item.count) }}
              </span>
            </div>

            <h3 class="text-[15px] sm:text-[16px] font-semibold leading-snug" :class="isActive(item.domain) ? 'text-ivory' : 'text-ink'">
              {{ cv.domains[item.domain] ?? item.domain }}
            </h3>
          </div>

          <p
            class="text-[12px] sm:text-[13px] leading-snug line-clamp-2"
            :class="isActive(item.domain) ? 'text-ivory/85' : 'text-ink-secondary'"
          >
            {{ item.sampleSlugs.map(slug => cv.projects[slug]?.title).filter(Boolean).join(' · ') }}
          </p>
        </button>
      </div>
    </div>
  </section>
</template>
