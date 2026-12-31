<script setup lang="ts">
export type BrandKey =
  | 'cmc'
  | 'vinfast'
  | 'vccorp'
  | 'samsung'
  | 'srs'
  | 'github'
  | 'linkedin'
  | 'facebook'

const props = defineProps<{
  name: BrandKey
}>()

const IMAGE_LOGOS: Partial<Record<BrandKey, { src: string; bleed?: boolean }>> = {
  cmc: { src: '/logos/cmc.png' },
  vinfast: { src: '/logos/vinfast.ico' },
  vccorp: { src: '/logos/vccorp.png' },
  samsung: { src: '/logos/samsung.png', bleed: true },
  srs: { src: '/logos/srs-platform.svg', bleed: true },
}

const logo = IMAGE_LOGOS[props.name]
</script>

<template>
  <!-- Real company / product logos (same pattern as tuquet.com HomeView.vue) -->
  <span
    v-if="logo"
    class="inline-brand-icon"
    :class="{ bleed: logo.bleed }"
    aria-hidden="true"
  >
    <img :src="logo.src" alt="" />
  </span>

  <!-- Official solid social brand marks (exact paths from tuquet.com & Remix Icon) -->
  <span v-else class="inline-brand-icon solid" aria-hidden="true">
    <svg v-if="name === 'github'" viewBox="0 0 24 24" class="size-[12px] fill-current">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-1.93c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.13v3.16c0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
    <svg v-else-if="name === 'linkedin'" viewBox="0 0 24 24" class="size-[11px] fill-current">
      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.07 8.22C14.37 8.22 13.43 9.16 12.98 9.88V8.5H9.6C9.65 9.45 9.6 19.5 9.6 19.5H12.98V13.36C12.98 13.02 13.01 12.69 13.11 12.45C13.38 11.78 14 11.09 15.05 11.09C16.41 11.09 17.06 12.13 17.06 13.65V19.5H20.44V13.02Z" />
    </svg>
    <svg v-else-if="name === 'facebook'" viewBox="0 0 24 24" class="size-[12px] fill-current">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4z" />
    </svg>
  </span>
</template>
