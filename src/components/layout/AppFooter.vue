<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useCv } from '@/composables/useCv'
import { currentYear } from '@/utils/experience'

const { t } = useI18n()
const cv = useCv()
</script>

<template>
  <footer class="w-full bg-obsidian text-obsidian-muted border-t border-obsidian-border">
    <div class="max-w-6xl mx-auto px-gutter-mobile sm:px-gutter py-6">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] font-mono-label">
        <p>{{ t('footer.rights', { year: currentYear(), name: cv.profile.name }) }}</p>
        <p>{{ t('footer.built') }}</p>
      </div>
    </div>
  </footer>
</template>
