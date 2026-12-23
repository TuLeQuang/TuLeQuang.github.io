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
const logoSrc = `${import.meta.env.BASE_URL}favicon.svg`
const { active } = useScrollSpy()
const { focus, clear } = useFocus()
const menuOpen = ref(false)

const navLabel = (id: SectionId): string => t(SECTION_NAV_KEYS[id], navParams(id))

/** Mobile: header slides away while scrolling down and comes back when scrolling up. */
const hidden = ref(false)
let lastY = 0
const onScroll = (): void => {
  const y = window.scrollY
  hidden.value = y > 80 && y > lastY
  lastY = y
}
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

/** Galaxy › <focused item> › The Builder / The Analyst */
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
    class="fixed top-0 left-0 w-full z-50 bg-surface-container-lowest/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] transition-transform duration-300"
    :class="{ 'max-md:-translate-y-full': hidden && !menuOpen }"
  >
    <div class="h-14 md:h-20 w-full px-gutter-mobile sm:px-gutter lg:px-margin flex items-center justify-between gap-space-sm">
      <a
        class="flex items-center group shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        href="#all-about-me"
        :aria-label="cv.profile.name"
        :title="cv.profile.name"
      >
        <img
          :src="logoSrc"
          :alt="cv.profile.name"
          width="40"
          height="40"
          class="w-9 h-9 md:w-10 md:h-10 rounded-xl shadow-sm group-hover:scale-105 group-hover:shadow-[0_0_16px_rgba(180,197,255,0.35)] transition-all duration-200"
        />
      </a>

      <nav class="hidden xl:flex items-center gap-space-lg">
        <a
          v-for="id in SECTION_IDS"
          :key="id"
          :href="`#${id}`"
          :aria-current="active === id ? 'page' : undefined"
          class="transition-colors py-space-xs px-space-sm rounded-lg"
          :class="
            active === id
              ? 'bg-primary-container text-on-primary-container text-headline-sm'
              : 'text-body-md text-on-surface-variant hover:text-on-surface'
          "
        >
          {{ navLabel(id) }}
        </a>
      </nav>

      <div class="flex items-center gap-space-sm sm:gap-space-md shrink-0">
        <LanguageSwitcher />
        <button
          type="button"
          class="md:hidden w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container"
          :aria-label="t('mobileNav.menu')"
          :aria-expanded="menuOpen"
          @click="menuOpen = true"
        >
          <span class="material-symbols-outlined text-[24px]">menu</span>
        </button>
      </div>
    </div>
    <MobileMenuSheet :open="menuOpen" @close="menuOpen = false" />

    <!-- Context breadcrumb (ui_plan_v2): desktop only — mobile uses FocusChip above the bottom nav -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-1"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <div
        v-if="crumbs"
        class="h-10 px-gutter-mobile sm:px-gutter lg:px-margin hidden md:flex items-center gap-space-xs bg-surface-container-low/90 text-label-md text-on-surface-variant"
      >
        <button type="button" class="hover:text-primary transition-colors" @click="scrollToSection('all-about-me')">
          {{ t('nav.breadcrumbRoot') }}
        </button>
        <span class="material-symbols-outlined text-[16px] text-outline">chevron_right</span>
        <span class="text-on-surface font-semibold">{{ crumbs.label }}</span>
        <span class="material-symbols-outlined text-[16px] text-outline">chevron_right</span>
        <button type="button" class="hover:text-primary transition-colors" @click="scrollToSection(crumbs.sectionId)">
          {{ crumbs.sectionLabel }}
        </button>
        <button
          type="button"
          class="ml-auto inline-flex items-center gap-1 px-space-sm py-0.5 rounded-full bg-surface-container-high hover:text-on-surface transition-colors"
          :aria-label="t('nav.clearFocus')"
          @click="clear"
        >
          <span class="material-symbols-outlined text-[16px]">close</span>
          <span class="hidden sm:inline">{{ t('nav.clearFocus') }}</span>
        </button>
      </div>
    </Transition>
  </header>
</template>
