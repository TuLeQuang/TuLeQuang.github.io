<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import type { Locale } from '@/types'

const { t } = useI18n()
const { locale, setLocale } = useLocale()

interface LangOption {
  code: Locale
  label: string
  title: string
}

const languageOptions: LangOption[] = [
  { code: 'vi', label: 'VI', title: 'Tiếng Việt' },
  { code: 'en', label: 'EN', title: 'English' }
]
</script>

<template>
  <div
    role="radiogroup"
    :aria-label="t('lang.switch')"
    class="inline-flex items-center border border-rule bg-paper p-0.5 shrink-0"
  >
    <button
      v-for="item in languageOptions"
      :key="item.code"
      type="button"
      role="radio"
      :aria-checked="locale === item.code"
      :aria-pressed="locale === item.code"
      :aria-label="item.title"
      :title="item.title"
      class="h-7 min-w-[36px] px-2.5 font-mono-label text-[12px] font-medium inline-flex items-center justify-center transition-colors cursor-pointer select-none"
      :class="
        locale === item.code
          ? 'bg-ink text-ivory'
          : 'text-ink-muted hover:text-ink'
      "
      @click="setLocale(item.code)"
    >
      {{ item.label }}
    </button>
  </div>
</template>
