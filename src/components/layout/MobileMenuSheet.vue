<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import BottomSheet from '@/components/common/BottomSheet.vue'
import ContactActions from '@/components/common/ContactActions.vue'
import { useScrollSpy } from '@/composables/useScrollSpy'
import { MOBILE_SECTION_ORDER, navParams, scrollToSection, SECTION_NAV_KEYS, type SectionId } from '@/utils/sections'

/** Mobile menu sheet: every section in Monograph order + direct contact & CV actions. */
defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const { t } = useI18n()
const { active } = useScrollSpy()

const go = (id: SectionId): void => {
  emit('close')
  setTimeout(() => scrollToSection(id), 250)
}
</script>

<template>
  <BottomSheet :open="open" :label="t('mobileNav.menuTitle')" full @close="emit('close')">
    <h2 class="font-mono-label text-[12px] text-ink-muted uppercase tracking-wider mb-3">
      {{ t('mobileNav.menuTitle') }}
    </h2>
    <nav class="flex flex-col border-t border-rule mb-6">
      <button
        v-for="id in MOBILE_SECTION_ORDER"
        :key="id"
        type="button"
        class="min-h-12 px-3 border-b border-rule flex items-center justify-between text-left text-headline-sm transition-colors"
        :class="active === id ? 'bg-pine-soft text-pine' : 'text-ink hover:bg-ivory-muted'"
        :aria-current="active === id ? 'page' : undefined"
        @click="go(id)"
      >
        <span>{{ t(SECTION_NAV_KEYS[id], navParams(id)) }}</span>
        <span class="material-symbols-outlined text-[20px] text-ink-muted" aria-hidden="true">chevron_right</span>
      </button>
    </nav>
    <ContactActions tone="light" />
  </BottomSheet>
</template>
