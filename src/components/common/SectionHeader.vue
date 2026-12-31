<script setup lang="ts">
type Tone = 'builder' | 'analyst' | 'contact'

const props = defineProps<{
  eyebrow?: string
  title: string
  subtitle: string
  metaLabel?: string
  metaValue?: string
  tone: Tone
}>()

const tones: Record<Tone, { bar: string; title: string; subtitle: string; meta: string; border: string }> = {
  builder: {
    bar: 'bg-sienna',
    title: 'text-ink',
    subtitle: 'text-ink-secondary',
    meta: 'text-sienna',
    border: 'border-rule-strong'
  },
  analyst: {
    bar: 'bg-pine',
    title: 'text-ink',
    subtitle: 'text-ink-secondary',
    meta: 'text-pine',
    border: 'border-rule-strong'
  },
  contact: {
    bar: 'bg-obsidian-accent',
    title: 'text-obsidian-text',
    subtitle: 'text-obsidian-muted',
    meta: 'text-obsidian-accent',
    border: 'border-obsidian-border'
  }
}

const style = tones[props.tone]
</script>

<template>
  <header
    v-reveal
    class="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b"
    :class="style.border"
  >
    <div class="max-w-3xl">
      <div class="flex items-center gap-2.5 mb-2">
        <span class="w-2.5 h-2.5 rounded-full shrink-0" :class="style.bar" aria-hidden="true" />
        <span
          v-if="eyebrow"
          class="font-mono-label text-[12px] uppercase tracking-wider"
          :class="style.meta"
        >
          {{ eyebrow }}
        </span>
      </div>
      <h2 class="font-display text-headline-xl-mobile md:text-headline-xl tracking-tight" :class="style.title">
        {{ title }}
      </h2>
      <p class="text-body-lg mt-2.5 max-w-[65ch]" :class="style.subtitle">{{ subtitle }}</p>
    </div>
    <div v-if="metaLabel && metaValue" class="text-left md:text-right shrink-0">
      <span
        class="font-mono-label text-[12px] uppercase tracking-wider block"
        :class="tone === 'contact' ? 'text-obsidian-muted' : 'text-ink-muted'"
      >
        {{ metaLabel }}
      </span>
      <span class="text-[14px] font-semibold mt-0.5 block" :class="style.meta">{{ metaValue }}</span>
    </div>
  </header>
</template>
