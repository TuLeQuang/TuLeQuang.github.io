<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import LanguageSwitcher from './LanguageSwitcher.vue'
import MobileMenuSheet from './MobileMenuSheet.vue'
import { useFocus } from '@/composables/useFocus'
import { useScrollSpy } from '@/composables/useScrollSpy'
import { navParams, scrollToSection, SECTION_IDS, SECTION_NAV_KEYS, TRACK_SECTION, type SectionId } from '@/utils/sections'
import { focusLabel, useCv } from '@/composables/useCv'

const { t } = useI18n()
const cv = useCv()
const { active } = useScrollSpy()
const { focus, clear } = useFocus()
const menuOpen = ref(false)

const navLabel = (id: SectionId): string => t(SECTION_NAV_KEYS[id], navParams(id))

/** Mobile: header slides away while scrolling down and returns when scrolling up. */
const hidden = ref(false)
let lastY = 0
const onScroll = (): void => {
  const y = window.scrollY
  hidden.value = y > 80 && y > lastY
  lastY = y
}
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

const crumbs = computed(() => {
  if (!focus.value) return null
  const track = focus.value.track
  return {
    label: focusLabel(focus.value),
    sectionId: TRACK_SECTION[track],
    sectionLabel: t(track === 'builder' ? 'nav.builderShort' : 'nav.analystShort')
  }
})
</script>

<template>
  <header
    class="fixed top-0 left-0 w-full z-50 bg-ivory/95 backdrop-blur-md border-b border-rule transition-transform duration-300"
    :class="{ 'max-md:-translate-y-full': hidden && !menuOpen }"
  >
    <div class="max-w-6xl mx-auto h-14 md:h-[72px] w-full px-gutter-mobile sm:px-gutter flex items-center justify-between gap-space-sm">
      <a
        class="flex items-baseline gap-2.5 group shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine rounded-sm"
        href="#all-about-me"
        :aria-label="cv.profile.name"
      >
        <span class="font-display text-[16px] md:text-[18px] font-bold tracking-[-0.02em] text-ink group-hover:text-pine transition-colors">
          {{ cv.profile.name }}
        </span>
        <span class="hidden sm:inline font-mono-label text-[12px] text-ink-muted">
          {{ cv.profile.targetRole }}
        </span>
      </a>

      <nav class="hidden lg:flex items-center gap-1" aria-label="Primary">
        <a
          v-for="id in SECTION_IDS"
          :key="id"
          :href="`#${id}`"
          :aria-current="active === id ? 'page' : undefined"
          class="px-3 py-1.5 text-[13px] font-medium transition-colors rounded-sm"
          :class="
            active === id
              ? 'bg-ink text-ivory'
              : 'text-ink-secondary hover:text-ink hover:bg-ivory-muted'
          "
        >
          {{ navLabel(id) }}
        </a>
      </nav>

      <div class="flex items-center gap-2 shrink-0">
        <LanguageSwitcher />
        <button
          type="button"
          class="lg:hidden w-11 h-11 -mr-2 rounded-sm flex items-center justify-center text-ink hover:bg-ivory-muted transition-colors"
          :aria-label="t('mobileNav.menu')"
          :aria-expanded="menuOpen"
          @click="menuOpen = true"
        >
          <span class="material-symbols-outlined text-[24px]">menu</span>
        </button>
      </div>
    </div>
    <MobileMenuSheet :open="menuOpen" @close="menuOpen = false" />

    <!-- Context breadcrumb: desktop only (mobile uses FocusChip) -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-1"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <div
        v-if="crumbs"
        class="h-10 border-t border-rule bg-ivory-muted hidden md:flex items-center"
      >
        <div class="max-w-6xl mx-auto w-full px-gutter-mobile sm:px-gutter flex items-center gap-1.5 text-label-sm font-mono-label text-ink-muted">
          <button type="button" class="hover:text-pine transition-colors" @click="scrollToSection('all-about-me')">
            {{ t('nav.breadcrumbRoot') }}
          </button>
          <span class="material-symbols-outlined text-[15px] text-ink-muted" aria-hidden="true">chevron_right</span>
          <span class="text-pine font-semibold">{{ crumbs.label }}</span>
          <span class="material-symbols-outlined text-[15px] text-ink-muted" aria-hidden="true">chevron_right</span>
          <button type="button" class="hover:text-pine transition-colors" @click="scrollToSection(crumbs.sectionId)">
            {{ crumbs.sectionLabel }}
          </button>
          <button
            type="button"
            class="ml-auto inline-flex items-center gap-1 px-2.5 py-0.5 border border-rule bg-paper text-ink hover:border-ink transition-colors"
            :aria-label="t('nav.clearFocus')"
            @click="clear"
          >
            <span class="material-symbols-outlined text-[14px]" aria-hidden="true">close</span>
            <span>{{ t('nav.clearFocus') }}</span>
          </button>
        </div>
      </div>
    </Transition>
  </header>
</template>
