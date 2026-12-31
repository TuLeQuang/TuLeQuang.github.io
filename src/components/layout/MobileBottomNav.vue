<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useScrollSpy } from '@/composables/useScrollSpy'
import { scrollToSection, type SectionId } from '@/utils/sections'

/** Mobile bottom navigation: 5 stops matching the Dual-Lens Monograph structure. */
const { t } = useI18n()
const { active } = useScrollSpy()

const tabs: { id: SectionId; icon: string; key: string }[] = [
  { id: 'all-about-me', icon: 'person', key: 'mobileNav.profile' },
  { id: 'personal-projects', icon: 'layers', key: 'mobileNav.personalProjects' },
  { id: 'dual-lens-projects', icon: 'view_column', key: 'mobileNav.projects' },
  { id: 'career-monograph', icon: 'timeline', key: 'mobileNav.career' },
  { id: 'contact', icon: 'mail', key: 'mobileNav.contact' }
]
</script>

<template>
  <nav
    class="md:hidden fixed bottom-0 inset-x-0 z-50 bg-ivory/95 backdrop-blur-md border-t border-rule pb-[env(safe-area-inset-bottom)]"
    :aria-label="t('mobileNav.menuTitle')"
  >
    <div class="h-16 grid grid-cols-5">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        class="relative flex flex-col items-center justify-center gap-0.5 text-[11px] transition-colors"
        :class="active === tab.id ? 'text-pine font-semibold' : 'text-ink-muted'"
        :aria-current="active === tab.id ? 'page' : undefined"
        @click="scrollToSection(tab.id)"
      >
        <span
          class="absolute top-0 h-[2px] w-8 bg-pine transition-opacity"
          :class="active === tab.id ? 'opacity-100' : 'opacity-0'"
          aria-hidden="true"
        />
        <span
          class="material-symbols-outlined text-[21px]"
          :style="active === tab.id ? { fontVariationSettings: `'FILL' 1` } : undefined"
          aria-hidden="true"
        >{{ tab.icon }}</span>
        <span>{{ t(tab.key) }}</span>
      </button>
    </div>
  </nav>
</template>
