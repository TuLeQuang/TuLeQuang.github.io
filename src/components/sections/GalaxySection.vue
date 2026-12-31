<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { resumeData } from '@/data/resume'
import { useFocus } from '@/composables/useFocus'
import { useCv } from '@/composables/useCv'
import { baYears, careerYears, companyYears } from '@/utils/experience'
import { cvFileName, cvHref, cvHtmlHref } from '@/utils/contact'
import { keyClientsOf } from '@/utils/customers'
import { scrollToSection } from '@/utils/sections'
import type { Locale } from '@/types'

const { t, locale } = useI18n()
const cv = useCv()
const currentLocale = computed(() => locale.value as Locale)
const avatarSrc = `${import.meta.env.BASE_URL}avatar.jpg`

const { focus, focusCompany, focusCustomer, focusAchievement } = useFocus()

const companiesDesc = computed(() => [...resumeData.companies].reverse())
const devYrs = computed(() => careerYears())
const baYrs = computed(() => baYears())
</script>

<template>
  <section id="all-about-me" class="w-full bg-ivory text-ink border-b border-rule">
    <div class="max-w-6xl mx-auto px-gutter-mobile sm:px-gutter pt-10 pb-12 md:pt-16 md:pb-16">
      <!-- True PA3 Dual-Lens Monograph Hero: Spacious 2-col Editorial Composition -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-12 md:pb-14 border-b border-rule-strong">
        <div class="lg:col-span-7 flex flex-col gap-5">
          <p class="font-mono-label text-[12px] text-ink-muted">
            <span class="text-pine font-medium">{{ cv.profile.role }} → {{ cv.profile.targetRole }}</span>
            <span class="mx-2" aria-hidden="true">·</span>
            <span>{{ cv.profile.location }}</span>
          </p>

          <h1 class="font-display text-[30px] leading-[36px] sm:text-[38px] sm:leading-[45px] lg:text-[44px] lg:leading-[51px] font-bold tracking-[-0.03em] text-ink">
            {{ t('profile.heroLine1') }}<br />
            <span class="text-pine">{{ t('profile.heroLine2') }}</span><br />
            {{ t('profile.heroLine3') }}
          </h1>

          <p class="text-[16px] leading-[26px] text-ink-secondary max-w-[56ch]">
            {{ cv.profile.tagline }} {{ cv.profile.objective }}
          </p>

          <!-- Primary CTAs: SRS-Platform, Online CV, Download PDF CV -->
          <div class="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
            <button
              type="button"
              class="min-h-11 px-4 py-2.5 bg-ink text-ivory text-[14px] font-medium inline-flex items-center justify-center gap-2 hover:bg-pine transition-colors whitespace-nowrap"
              @click="scrollToSection('personal-projects')"
            >
              <span>{{ t('hero.ctaAnalyst') }}</span>
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_downward</span>
            </button>

            <a
              :href="cvHtmlHref(currentLocale)"
              target="_blank"
              rel="noopener"
              class="min-h-11 px-4 py-2.5 border border-ink text-ink text-[14px] font-medium inline-flex items-center justify-center gap-2 hover:bg-ivory-muted transition-colors whitespace-nowrap"
            >
              <span class="material-symbols-outlined text-[17px]" aria-hidden="true">description</span>
              <span>{{ t('profile.viewCv') }}</span>
            </a>

            <a
              :href="cvHref(currentLocale)"
              :download="cvFileName(currentLocale)"
              target="_blank"
              rel="noopener"
              class="min-h-11 px-4 py-2.5 border border-rule bg-paper text-ink-secondary text-[14px] font-medium inline-flex items-center justify-center gap-2 hover:border-ink hover:text-ink transition-colors whitespace-nowrap"
            >
              <span class="material-symbols-outlined text-[17px]" aria-hidden="true">download</span>
              <span>{{ t('profile.downloadCv') }}</span>
            </a>
          </div>
        </div>

        <!-- Editorial Right Column with Vertical Rule: Portrait + Identity + Dual-Lens Legend -->
        <aside class="lg:col-span-5 lg:border-l lg:border-rule lg:pl-8 flex flex-col gap-5">
          <div class="flex items-center gap-4">
            <img
              :src="avatarSrc"
              :alt="cv.profile.name"
              width="76"
              height="76"
              class="w-[72px] h-[72px] object-cover border border-rule bg-ivory-muted shrink-0"
            />
            <div class="min-w-0">
              <p class="font-display text-[19px] font-semibold tracking-[-0.015em] text-ink leading-snug">{{ cv.profile.name }}</p>
              <p class="font-mono-label text-[12px] text-ink-muted mt-0.5">
                {{ devYrs }}+ {{ t('transition.stats.devYears') }} · {{ baYrs }}+ {{ t('transition.stats.baYears') }}
              </p>
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5">
                <a
                  v-for="link in resumeData.personalInfo.socialLinks"
                  :key="link.platform"
                  :href="link.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="font-mono-label text-[12px] text-ink-secondary underline underline-offset-4 hover:text-pine transition-colors"
                >
                  {{ link.platform }}
                </a>
              </div>
            </div>
          </div>

          <p class="text-[14px] leading-relaxed text-ink-secondary">
            {{ cv.narrative.contact.identity }}
          </p>

          <div class="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-rule font-mono-label text-[12px]">
            <button
              type="button"
              class="inline-flex items-center gap-2 text-pine hover:underline underline-offset-4"
              @click="scrollToSection('dual-lens-projects')"
            >
              <span class="w-2.5 h-2.5 rounded-full bg-pine shrink-0" aria-hidden="true" />
              <span>{{ t('profile.lensBa') }}</span>
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-2 text-sienna hover:underline underline-offset-4"
              @click="scrollToSection('dual-lens-projects')"
            >
              <span class="w-2.5 h-2.5 rounded-full bg-sienna shrink-0" aria-hidden="true" />
              <span>{{ t('profile.lensTech') }}</span>
            </button>
          </div>
        </aside>
      </div>

      <!-- CV Credentials Ledger: Education (Degree & GPA) · Work Experience · Awards & Recognition -->
      <div class="pt-10 md:pt-12">
        <div class="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <h2 class="font-display text-[19px] md:text-[22px] font-semibold tracking-[-0.02em] text-ink">
            {{ t('profile.credentialsHeading') }}
          </h2>
          <p class="font-mono-label text-[12px] text-ink-muted">
            {{ t('galaxy.hint') }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 border-t border-l border-rule bg-paper">
          <!-- Column 1: Education & Degree -->
          <div class="p-5 sm:p-6 border-r border-b border-rule flex flex-col justify-between gap-4">
            <div>
              <div class="flex items-center gap-2 font-mono-label text-[12px] text-pine uppercase tracking-wider mb-3">
                <span class="material-symbols-outlined text-[16px]" aria-hidden="true">school</span>
                <span>{{ t('galaxy.satellites.education') }}</span>
              </div>
              <h3 class="text-[16px] font-semibold text-ink leading-snug">
                {{ cv.education.school }}
              </h3>
              <p class="text-[14px] text-ink-secondary mt-1">
                {{ cv.education.major }}
              </p>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-rule font-mono-label text-[12px]">
              <span class="text-ink-muted">{{ resumeData.education.period }}</span>
              <span class="px-2.5 py-0.5 bg-pine-soft text-pine border border-pine-border font-semibold">
                {{ t('galaxy.education.gpa', { gpa: resumeData.education.gpa }) }}
              </span>
            </div>
          </div>

          <!-- Column 2: Work Experience & Key Clients -->
          <div class="p-5 sm:p-6 border-r border-b border-rule flex flex-col gap-3.5">
            <div class="flex items-center gap-2 font-mono-label text-[12px] text-sienna uppercase tracking-wider">
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">business_center</span>
              <span>{{ t('galaxy.satellites.tenures') }}</span>
            </div>
            <div class="flex flex-col divide-y divide-rule">
              <div
                v-for="company in companiesDesc"
                :key="company.name"
                class="py-3 first:pt-0 last:pb-0 flex flex-col gap-1"
              >
                <button
                  type="button"
                  class="text-left group flex items-baseline justify-between gap-2"
                  :class="focus?.kind === 'company' && focus.value === company.name ? 'text-pine' : 'text-ink'"
                  @click="focusCompany(company.name)"
                >
                  <span class="text-[15px] font-semibold group-hover:text-pine transition-colors">
                    {{ cv.companies[company.i18nKey]?.name ?? company.name }}
                  </span>
                  <span class="font-mono-label text-[12px] text-ink-muted shrink-0">
                    {{ company.start }} – {{ company.end ?? t('common.present') }}
                  </span>
                </button>
                <p class="text-[13px] text-ink-secondary">
                  {{ cv.companies[company.i18nKey]?.role }}
                  <span class="font-mono-label text-[12px] text-ink-muted">
                    ({{ t('common.years', { n: companyYears(company) }) }})
                  </span>
                </p>
                <div v-if="keyClientsOf(company.name).length" class="flex flex-wrap items-center gap-1.5 pt-1">
                  <span class="font-mono-label text-[11px] text-ink-muted">{{ t('galaxy.keyClientsLabel') }}</span>
                  <button
                    v-for="client in keyClientsOf(company.name)"
                    :key="client.id"
                    type="button"
                    class="px-2 py-0.5 font-mono-label text-[11px] border transition-colors"
                    :class="
                      focus?.kind === 'customer' && focus.value === client.id
                        ? 'bg-ink text-ivory border-ink'
                        : 'bg-ivory-muted text-ink border-rule hover:border-ink'
                    "
                    @click="focusCustomer(client.id)"
                  >
                    {{ cv.customers[client.id] ?? client.name }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Column 3: Awards & Recognition -->
          <div class="p-5 sm:p-6 border-r border-b border-rule flex flex-col gap-3">
            <div class="flex items-center gap-2 font-mono-label text-[12px] text-ochre uppercase tracking-wider">
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">workspace_premium</span>
              <span>{{ t('galaxy.satellites.accolades') }}</span>
            </div>
            <ul class="flex flex-col divide-y divide-rule">
              <li
                v-for="award in resumeData.achievements"
                :key="award.id"
                class="py-2.5 first:pt-0 last:pb-0"
              >
                <button
                  type="button"
                  class="w-full text-left flex items-start justify-between gap-2 group py-0.5"
                  :class="focus?.kind === 'achievement' && focus.value === award.id ? 'text-ochre' : 'text-ink'"
                  @click="focusAchievement(award.id)"
                >
                  <div class="min-w-0">
                    <p class="text-[14px] font-semibold group-hover:text-pine transition-colors leading-snug">
                      {{ cv.achievements[award.id] }}
                    </p>
                    <p class="font-mono-label text-[12px] text-ink-muted mt-0.5">
                      {{ award.company }}
                      <span v-if="award.projectSlug && cv.projects[award.projectSlug]">
                        · {{ cv.projects[award.projectSlug]?.title }}
                      </span>
                    </p>
                  </div>
                  <span class="material-symbols-outlined text-[16px] text-ink-muted group-hover:text-pine shrink-0 mt-0.5" aria-hidden="true">
                    north_east
                  </span>
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
