<script setup lang="ts">
import { domainStyles } from '@/utils/styleMaps'
import type { ProjectDomain } from '@/types'
import { useCv } from '@/composables/useCv'

defineProps<{ domain: ProjectDomain }>()

const cv = useCv()
</script>

<template>
  <span
    class="px-2.5 py-0.5 font-mono-label text-[12px] font-medium inline-flex items-center gap-1.5"
    :class="domainStyles[domain].chip"
  >
    <span class="w-1.5 h-1.5 rounded-full shrink-0" :class="domainStyles[domain].dot" aria-hidden="true" />
    <span>{{ cv.domains[domain] }}</span>
  </span>
</template>
