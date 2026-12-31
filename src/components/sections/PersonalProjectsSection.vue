<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { resumeData } from '@/data/resume'
import { useCv } from '@/composables/useCv'

const { t } = useI18n()
const cv = useCv()
const projects = resumeData.personalProjects
</script>

<template>
  <!-- Full-bleed Obsidian Ink Showcase: Concise executive overview linking to the dedicated SRS-Platform landing page -->
  <section
    v-if="projects.length"
    id="personal-projects"
    class="w-full bg-obsidian text-obsidian-text py-12 md:py-16 border-b border-obsidian-border"
  >
    <div class="max-w-6xl mx-auto px-gutter-mobile sm:px-gutter">
      <article
        v-for="project in projects"
        :key="project.slug"
        v-reveal
        class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
      >
        <!-- Left: Concise Narrative + Primary CTA -->
        <div class="lg:col-span-7 flex flex-col gap-4">
          <div class="flex flex-wrap items-center gap-2 font-mono-label text-[12px]">
            <span class="px-2.5 py-0.5 bg-obsidian-accent text-obsidian font-semibold">
              {{ t('personalProjects.badge') }}
            </span>
            <span class="text-obsidian-muted">{{ cv.personalProjects[project.slug]?.role }}</span>
            <span class="text-obsidian-muted" aria-hidden="true">·</span>
            <span class="text-obsidian-muted">{{ project.period }}</span>
          </div>

          <h2 class="font-display text-[26px] leading-[32px] sm:text-[30px] sm:leading-[37px] font-bold text-white tracking-[-0.025em]">
            {{ cv.personalProjects[project.slug]?.title }}
          </h2>

          <p class="text-[16px] text-obsidian-accent font-medium leading-snug">
            {{ cv.personalProjects[project.slug]?.tagline }}
          </p>

          <p class="text-[15px] leading-relaxed text-obsidian-muted max-w-[60ch]">
            {{ cv.personalProjects[project.slug]?.summary }}
          </p>

          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="tech in project.technologies"
              :key="tech"
              class="px-2.5 py-1 border border-obsidian-border bg-obsidian-card font-mono-label text-[12px] text-obsidian-text/80"
            >
              {{ tech }}
            </span>
          </div>

          <div class="flex flex-wrap items-center gap-x-5 gap-y-3 pt-2">
            <a
              :href="project.url"
              target="_blank"
              rel="noopener noreferrer"
              class="min-h-11 px-5 py-2.5 bg-ivory text-obsidian text-[14px] font-semibold inline-flex items-center gap-2 hover:bg-ivory-deep transition-colors"
            >
              <span>{{ t('personalProjects.visit') }}</span>
              <span class="material-symbols-outlined text-[17px]" aria-hidden="true">arrow_outward</span>
            </a>

            <a
              :href="project.url"
              target="_blank"
              rel="noopener noreferrer"
              class="group inline-flex items-center gap-2 font-mono-label text-[13px] text-obsidian-text/80 hover:text-obsidian-accent transition-colors"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
              <span class="border-b border-obsidian-border group-hover:border-obsidian-accent pb-0.5 transition-colors">
                {{ project.url.replace(/^https?:\/\//, '').replace(/\/$/, '') }}
              </span>
            </a>
          </div>
        </div>

        <!-- Right: Compact Scannable Highlights -->
        <div class="lg:col-span-5">
          <h3 class="font-mono-label text-[12px] uppercase tracking-wider text-obsidian-muted pb-3">
            {{ t('personalProjects.highlights') }}
          </h3>
          <ul class="border-y border-obsidian-border divide-y divide-obsidian-border">
            <li
              v-for="(item, idx) in cv.personalProjects[project.slug]?.highlights ?? []"
              :key="idx"
              class="py-3.5 flex items-start gap-2.5 text-[14px] leading-relaxed text-obsidian-text/90"
            >
              <span class="material-symbols-outlined text-[17px] text-obsidian-accent shrink-0 mt-0.5" aria-hidden="true">
                check
              </span>
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>
      </article>
    </div>
  </section>
</template>
