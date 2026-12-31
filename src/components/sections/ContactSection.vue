<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import ContactActions from '@/components/common/ContactActions.vue'
import SectionHeader from '@/components/common/SectionHeader.vue'
import { resumeData } from '@/data/resume'
import { cvFileName, cvHref, cvHtmlHref } from '@/utils/contact'
import { formatPhone, socialIcons } from '@/utils/styleMaps'
import type { Locale } from '@/types'
import { useCv } from '@/composables/useCv'

const { t, locale } = useI18n()
const cv = useCv()
const current = computed(() => locale.value as Locale)
const { email, phone, socialLinks } = resumeData.personalInfo
const socials = socialLinks.filter(link => link.url)
</script>

<template>
  <section id="contact" class="w-full bg-obsidian text-obsidian-text py-14 md:py-20">
    <div class="max-w-6xl mx-auto px-gutter-mobile sm:px-gutter flex flex-col gap-10">
      <SectionHeader
        tone="contact"
        :eyebrow="t('contact.eyebrow')"
        :title="t('contact.title')"
        :subtitle="cv.narrative.contact.subtitle"
      />

      <!-- Mobile: large 48px+ tap targets (Email · Call · Online CV · PDF CV) -->
      <div v-reveal class="md:hidden flex flex-col gap-3">
        <ContactActions tone="dark" />
        <div class="flex items-center justify-center gap-2 py-1 text-[13px] text-obsidian-muted">
          <span class="material-symbols-outlined text-[18px] text-obsidian-accent" aria-hidden="true">pin_drop</span>
          <span>{{ cv.profile.location }}</span>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 border-t border-l border-obsidian-border bg-obsidian-card">
        <!-- Identity & Objective -->
        <div v-reveal class="p-6 border-r border-b border-obsidian-border flex flex-col justify-between gap-4">
          <div>
            <h3 class="font-display text-[19px] font-semibold tracking-[-0.015em] text-white">{{ cv.profile.name }}</h3>
            <p class="font-mono-label text-[12px] text-obsidian-accent mt-1">
              {{ cv.profile.role }} → {{ cv.profile.targetRole }}
            </p>
            <p class="text-[14px] text-obsidian-muted leading-relaxed mt-3">
              {{ cv.narrative.contact.identity }}
            </p>
          </div>
          <div class="flex items-start gap-2 pt-3 border-t border-obsidian-border text-[13px] text-obsidian-text">
            <span class="material-symbols-outlined text-[18px] text-obsidian-accent shrink-0 mt-0.5" aria-hidden="true">verified</span>
            <span>{{ cv.profile.objective }}</span>
          </div>
        </div>

        <!-- Direct coordinates + Online/PDF CV (desktop) -->
        <div v-reveal="80" class="max-md:hidden p-6 border-r border-b border-obsidian-border flex flex-col gap-3">
          <h4 class="font-mono-label text-[12px] uppercase tracking-wider text-obsidian-muted mb-1">
            {{ t('contact.direct') }}
          </h4>
          <a
            class="flex items-center gap-3 py-2 text-[14px] text-obsidian-text hover:text-obsidian-accent transition-colors"
            :href="`mailto:${email}`"
          >
            <span class="material-symbols-outlined text-[19px] text-obsidian-accent" aria-hidden="true">mail</span>
            <span class="select-all">{{ email }}</span>
          </a>
          <div class="flex items-center gap-3 py-2 text-[14px] text-obsidian-muted">
            <span class="material-symbols-outlined text-[19px] text-obsidian-accent" aria-hidden="true">call</span>
            <span class="select-all">{{ formatPhone(phone) }}</span>
          </div>
          <div class="flex items-center gap-3 py-2 text-[14px] text-obsidian-muted">
            <span class="material-symbols-outlined text-[19px] text-obsidian-accent" aria-hidden="true">pin_drop</span>
            <span>{{ cv.profile.location }}</span>
          </div>
          <div class="pt-3 mt-auto border-t border-obsidian-border flex flex-col gap-2">
            <a
              class="min-h-10 px-3.5 py-2 bg-ivory text-obsidian text-[13px] font-semibold inline-flex items-center justify-between hover:bg-ivory-deep transition-colors"
              :href="cvHtmlHref(current)"
              target="_blank"
              rel="noopener"
            >
              <span class="inline-flex items-center gap-2">
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">description</span>
                <span>{{ t('contact.viewCvOnline') }}</span>
              </span>
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_outward</span>
            </a>
            <a
              class="min-h-10 px-3.5 py-2 border border-obsidian-border text-obsidian-text text-[13px] font-medium inline-flex items-center justify-between hover:border-obsidian-accent transition-colors"
              :href="cvHref(current)"
              :download="cvFileName(current)"
              target="_blank"
              rel="noopener"
            >
              <span class="inline-flex items-center gap-2">
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">download</span>
                <span>{{ t('contact.downloadCv') }}</span>
              </span>
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">download</span>
            </a>
          </div>
        </div>

        <!-- Profiles & Networks -->
        <div v-reveal="140" class="p-6 border-r border-b border-obsidian-border flex flex-col gap-3">
          <h4 class="font-mono-label text-[12px] uppercase tracking-wider text-obsidian-muted mb-1">
            {{ t('contact.profiles') }}
          </h4>
          <div class="flex flex-col divide-y divide-obsidian-border border-t border-b border-obsidian-border">
            <a
              v-for="link in socials"
              :key="link.platform"
              class="flex items-center justify-between py-3.5 text-[14px] font-medium text-obsidian-text hover:text-obsidian-accent transition-colors"
              :href="link.url"
              rel="noopener noreferrer"
              target="_blank"
            >
              <span class="inline-flex items-center gap-2.5">
                <span class="material-symbols-outlined text-[18px] text-obsidian-muted" aria-hidden="true">{{ socialIcons[link.icon] }}</span>
                <span>{{ link.platform }}</span>
              </span>
              <span class="material-symbols-outlined text-[17px]" aria-hidden="true">arrow_outward</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
