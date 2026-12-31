<script setup lang="ts">
import { useCv } from '@/composables/useCv'

defineProps<{
  achievementId: string
  /** Highlighted when the achievement is focused */
  pulse?: boolean
}>()

const cv = useCv()
</script>

<template>
  <span
    class="inline-flex items-center gap-1 px-2.5 py-0.5 border border-ochre-border bg-ochre-soft text-ochre font-mono-label text-[12px] font-medium whitespace-nowrap"
    :class="{ 'ring-2 ring-ochre/40': pulse }"
  >
    <span class="material-symbols-outlined text-[14px]" aria-hidden="true">workspace_premium</span>
    <span>{{ cv.achievements[achievementId] }}</span>
  </span>
</template>
