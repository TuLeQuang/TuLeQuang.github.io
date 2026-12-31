<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Moon, Sun } from '@lucide/vue'
import { isDark, toggleDark } from '@/composables/useTheme'

const { t } = useI18n()
</script>

<template>
  <button
    type="button"
    class="inline-flex items-center justify-center size-8 rounded-md select-none opacity-70 hover:opacity-100 hover:bg-accent dark:hover:bg-accent/50 transition-all bg-transparent border-0 text-inherit outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
    :title="t('theme.toggle')"
    :aria-label="t('theme.toggle')"
    :aria-pressed="isDark"
    @click="toggleDark($event)"
  >
    <Sun class="size-4 dark:hidden" aria-hidden="true" />
    <Moon class="size-4 hidden dark:block" aria-hidden="true" />
  </button>
</template>
