<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { resumeData } from '@/data/resume'
import { cvFileName, cvHref, cvHtmlHref, telHref } from '@/utils/contact'
import { formatPhone } from '@/utils/styleMaps'
import type { Locale } from '@/types'

/** Mobile action buttons: Email · Call · Online CV · Download PDF CV. Shared by Contact + mobile menu. */
const props = withDefaults(defineProps<{ tone?: 'dark' | 'light' }>(), { tone: 'dark' })

const { t, locale } = useI18n()
const { email, phone } = resumeData.personalInfo
const current = computed(() => locale.value as Locale)

const primary = computed(() =>
  props.tone === 'dark'
    ? 'bg-ivory text-obsidian hover:bg-ivory-deep'
    : 'bg-ink text-ivory hover:bg-pine'
)
const secondary = computed(() =>
  props.tone === 'dark'
    ? 'border border-obsidian-border bg-obsidian-card text-obsidian-text hover:border-obsidian-accent'
    : 'border border-rule bg-ivory-muted text-ink hover:border-ink'
)
const base = 'min-h-[48px] w-full px-4 flex items-center gap-3 text-[14px] font-medium transition-colors'
</script>

<template>
  <div class="flex flex-col gap-2.5">
    <a :class="[base, primary]" :href="`mailto:${email}`">
      <span class="material-symbols-outlined text-[20px]" aria-hidden="true">mail</span>
      <span class="truncate">{{ email }}</span>
    </a>
    <a :class="[base, secondary]" :href="telHref(phone)">
      <span class="material-symbols-outlined text-[20px]" aria-hidden="true">call</span>
      <span>{{ t('contact.call', { phone: formatPhone(phone) }) }}</span>
    </a>
    <a :class="[base, secondary]" :href="cvHtmlHref(current)" target="_blank" rel="noopener">
      <span class="material-symbols-outlined text-[20px]" aria-hidden="true">description</span>
      <span>{{ t('contact.viewCvOnline') }}</span>
    </a>
    <a :class="[base, secondary]" :href="cvHref(current)" :download="cvFileName(current)" target="_blank" rel="noopener">
      <span class="material-symbols-outlined text-[20px]" aria-hidden="true">download</span>
      <span>{{ t('contact.downloadCv') }}</span>
    </a>
  </div>
</template>
