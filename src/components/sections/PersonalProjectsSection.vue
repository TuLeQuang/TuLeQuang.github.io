<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { resumeData } from '@/data/resume'
import { useCv } from '@/composables/useCv'

const { t } = useI18n()
const cv = useCv()
const projects = resumeData.personalProjects
</script>

<template>
  <section
    v-if="projects.length"
    id="personal-projects"
    class="w-full bg-content-surface text-text-primary px-gutter-mobile sm:px-gutter lg:px-margin py-space-2xl md:py-space-3xl border-t border-border-subtle"
  >
    <div class="max-w-7xl mx-auto flex flex-col gap-space-xl">
      <header class="flex flex-col gap-space-xs">
        <span class="text-label-sm font-bold uppercase tracking-widest text-domain-ai">
          {{ t('personalProjects.eyebrow') }}
        </span>
        <h2 class="text-headline-xl-mobile md:text-headline-xl text-text-primary tracking-tight">
          {{ t('personalProjects.title') }}
        </h2>
        <p class="text-body-lg text-text-secondary max-w-2xl">
          {{ t('personalProjects.subtitle') }}
        </p>
      </header>

      <div class="grid grid-cols-1 gap-space-lg">
        <article
          v-for="project in projects"
          :key="project.slug"
          v-reveal
          class="bg-content-bg rounded-2xl border border-border-subtle shadow-md hover:shadow-xl transition-shadow p-space-lg sm:p-space-xl flex flex-col gap-space-md"
        >
          <div class="flex flex-col md:flex-row md:items-start justify-between gap-space-md">
            <div class="flex flex-col gap-space-xs">
              <div class="flex flex-wrap items-center gap-space-xs">
                <span class="px-space-sm py-0.5 rounded-full bg-domain-ai-bg text-domain-ai-text text-label-sm font-bold uppercase">
                  {{ t('personalProjects.badge') }}
                </span>
                <span class="px-space-sm py-0.5 rounded-full bg-primary-blue-light text-primary-blue-dark text-label-sm font-semibold">
                  {{ cv.personalProjects[project.slug]?.role }}
                </span>
                <span class="text-label-sm text-text-muted">{{ project.period }}</span>
              </div>

              <h3 class="text-headline-lg text-text-primary">
                {{ cv.personalProjects[project.slug]?.title }}
              </h3>
              <p class="text-body-md font-medium text-domain-ai-text">
                {{ cv.personalProjects[project.slug]?.tagline }}
              </p>
            </div>

            <a
              :href="project.url"
              target="_blank"
              rel="noopener noreferrer"
              class="shrink-0 inline-flex items-center justify-center gap-1.5 px-space-md py-2.5 rounded-xl bg-primary-container hover:bg-primary-blue-dark text-on-primary-container text-label-md font-semibold shadow-sm transition-colors"
            >
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">language</span>
              <span>{{ t('personalProjects.visit') }}</span>
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">open_in_new</span>
            </a>
          </div>

          <p class="text-body-lg text-text-secondary leading-relaxed">
            {{ cv.personalProjects[project.slug]?.summary }}
          </p>

          <div>
            <span class="text-label-sm text-text-muted uppercase tracking-wider font-semibold block mb-space-xs">
              {{ t('personalProjects.highlights') }}
            </span>
            <ul class="grid grid-cols-1 md:grid-cols-2 gap-space-xs text-body-md text-text-secondary">
              <li
                v-for="(item, idx) in cv.personalProjects[project.slug]?.highlights ?? []"
                :key="idx"
                class="flex items-start gap-2"
              >
                <span class="material-symbols-outlined text-[16px] text-domain-ai shrink-0 mt-0.5" aria-hidden="true">check_circle</span>
                <span>{{ item }}</span>
              </li>
            </ul>
          </div>

          <div class="pt-space-sm border-t border-border-subtle flex flex-wrap items-center justify-between gap-space-sm">
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="tech in project.technologies"
                :key="tech"
                class="px-2.5 py-0.5 rounded-full bg-slate-100 text-text-secondary text-label-sm font-medium"
              >
                {{ tech }}
              </span>
            </div>
            <a
              :href="project.url"
              target="_blank"
              rel="noopener noreferrer"
              class="text-label-md font-semibold text-primary-container hover:underline inline-flex items-center gap-1"
            >
              <span>{{ project.url }}</span>
              <span class="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_outward</span>
            </a>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
