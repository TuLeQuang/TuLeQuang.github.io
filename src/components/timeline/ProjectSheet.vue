<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import BottomSheet from '@/components/common/BottomSheet.vue'
import AwardBadge from '@/components/common/AwardBadge.vue'
import DomainBadge from '@/components/common/DomainBadge.vue'
import { useProjectSheet } from '@/composables/useProjectSheet'
import { resumeData } from '@/data/resume'
import { customerOf } from '@/utils/customers'
import { roleStyles } from '@/utils/styleMaps'
import { useCv } from '@/composables/useCv'

const { t } = useI18n()
const cv = useCv()
const { current, closeProject } = useProjectSheet()

const project = computed(() => {
  const slug = current.value?.slug
  return slug ? resumeData.projects.find(p => p.slug === slug) ?? null : null
})
const isAnalyst = computed(() => current.value?.track === 'analyst')
const title = computed(() => (project.value ? cv.value.projects[project.value.slug]?.title ?? '' : ''))

const owner = computed(() => {
  if (!project.value) return ''
  const customer = customerOf(project.value)
  return customer.keyClient ? t('card.clientOf', { customer: customer.name, company: customer.company }) : customer.name
})
const responsibilities = computed(() =>
  project.value ? cv.value.projects[project.value.slug]?.responsibilities ?? [] : []
)
const heading = 'font-mono-label text-[11px] text-ink-muted uppercase tracking-wider block mb-2'
</script>

<template>
  <BottomSheet :open="!!project" :label="title" @close="closeProject">
    <article v-if="project" class="flex flex-col gap-5 text-ink-secondary text-[14px]">
      <header class="flex flex-col gap-2 pb-4 border-b border-rule">
        <div class="flex flex-wrap items-center gap-1.5">
          <DomainBadge :domain="project.domain" />
          <AwardBadge v-if="project.achievementId" :achievement-id="project.achievementId" />
        </div>
        <h3 class="font-display text-[19px] font-semibold tracking-[-0.015em] text-ink leading-snug">{{ title }}</h3>
        <div class="flex flex-wrap items-center gap-2 font-mono-label text-[12px]">
          <span class="px-2.5 py-0.5 font-medium" :class="roleStyles[project.role]">
            {{ cv.roles[project.role] }} · {{ t('common.team', { n: project.teamSize }) }}
          </span>
          <span class="text-ink-muted">{{ project.period }}</span>
        </div>
        <p class="font-mono-label text-[12px] text-ink-muted">{{ t('card.client') }}: {{ owner }}</p>
      </header>

      <p class="text-[15px] leading-relaxed text-ink">{{ cv.projects[project.slug]?.summary }}</p>

      <section>
        <span :class="heading">{{ t('card.responsibilities') }}</span>
        <ul class="flex flex-col gap-1.5">
          <li v-for="(item, index) in responsibilities" :key="index" class="flex items-start gap-2">
            <span class="text-ink-muted" aria-hidden="true">—</span>
            <span>{{ item }}</span>
          </li>
        </ul>
      </section>

      <section v-if="project.deliverables?.length">
        <span :class="heading">{{ t('card.deliverables') }}</span>
        <div class="flex flex-wrap gap-1.5">
          <span
            v-for="code in project.deliverables"
            :key="code"
            class="px-2.5 py-0.5 bg-pine-soft text-pine border border-pine-border font-mono-label text-[12px] font-medium"
          >{{ cv.deliverables[code] }}</span>
        </div>
      </section>

      <section>
        <span :class="heading">{{ t('card.techStack') }}</span>
        <div class="flex flex-wrap gap-1.5">
          <span
            v-for="tech in project.technologies"
            :key="tech"
            class="px-2.5 py-0.5 font-mono-label text-[12px] border"
            :class="isAnalyst ? 'bg-ivory-muted text-ink-secondary border-rule' : 'bg-sienna-soft text-sienna border-sienna-border'"
          >{{ tech }}</span>
        </div>
      </section>
    </article>
  </BottomSheet>
</template>
