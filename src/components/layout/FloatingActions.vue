<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useFocus } from '@/composables/useFocus'
import { focusLabel } from '@/composables/useCv'

const { t } = useI18n()
const { focus, clear } = useFocus()
const scrolled = ref(false)

const label = computed(() => focusLabel(focus.value))

const onScroll = (): void => {
  const threshold = window.innerWidth < 768 ? window.innerHeight * 2 : 600
  scrolled.value = window.scrollY > threshold
}
const onKey = (event: KeyboardEvent): void => {
  if (event.key === 'Escape' && focus.value) clear()
}
const toTop = (): void => window.scrollTo({ top: 0, behavior: 'smooth' })

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
})

const fade = {
  enterActiveClass: 'transition duration-200 ease-out',
  enterFromClass: 'opacity-0 translate-y-2',
  leaveActiveClass: 'transition duration-150 ease-in',
  leaveToClass: 'opacity-0 translate-y-2'
}
</script>

<template>
  <div
    class="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2 pointer-events-none"
  >
    <Transition v-bind="fade">
      <button
        v-if="focus"
        type="button"
        class="pointer-events-auto hidden md:inline-flex items-center gap-1.5 max-w-[calc(100vw-2rem)] px-3.5 py-2 bg-pine text-ivory text-[13px] font-medium shadow-md hover:bg-pine-hover transition-colors"
        :aria-label="t('nav.clearHighlight', { label })"
        @click="clear"
      >
        <span class="material-symbols-outlined text-[16px]" aria-hidden="true">close</span>
        <span class="truncate">{{ t('nav.clearHighlight', { label }) }}</span>
      </button>
    </Transition>

    <Transition v-bind="fade">
      <button
        v-if="scrolled"
        type="button"
        class="pointer-events-auto w-11 h-11 md:w-10 md:h-10 border border-rule bg-paper/95 text-ink shadow-sm flex items-center justify-center hover:border-ink transition-colors"
        :aria-label="t('nav.backToTop')"
        :title="t('nav.backToTop')"
        @click="toTop"
      >
        <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_upward</span>
      </button>
    </Transition>
  </div>
</template>
