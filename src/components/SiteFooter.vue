<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { resumeData } from '@/data/resume'
import { useLocale } from '@/composables/useLocale'
import { useRouter } from '@/composables/useRouter'
import ToggleTheme from '@/components/ToggleTheme.vue'

const { t } = useI18n()
const { locale, setLocale } = useLocale()
const { containerWidth } = useRouter()

const timeText = ref('--:--:--')
let timer: ReturnType<typeof setInterval> | undefined

const updateClock = (): void => {
  try {
    timeText.value = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date())
  } catch {
    timeText.value = new Date().toTimeString().slice(0, 8)
  }
}

const githubUrl = computed(() => resumeData.personalInfo.socialLinks.find(s => s.icon === 'github')?.url)
const linkedinUrl = computed(() => resumeData.personalInfo.socialLinks.find(s => s.icon === 'linkedin')?.url)
const email = computed(() => resumeData.personalInfo.email)

const toggleLocale = (): void => {
  setLocale(locale.value === 'vi' ? 'en' : 'vi')
}

onMounted(() => {
  updateClock()
  timer = setInterval(updateClock, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <footer class="w-full px-6 pb-8 pt-6 print:hidden">
    <div :class="['mx-auto flex items-center justify-between gap-4 pt-4', containerWidth]">
      <div class="inline-flex items-center gap-2 text-[12px] text-muted-foreground select-none">
        <span class="size-1.5 rounded-full bg-zinc-400/80 dark:bg-zinc-500/80" aria-hidden="true" />
        <span class="font-mono tabular-nums">{{ timeText }}</span>
        <span>{{ t('footer.city') }}</span>
      </div>

      <div class="inline-flex items-center gap-3 text-muted-foreground">
        <!-- uil:github-alt (exact tuquet.com footer icon) -->
        <a
          v-if="githubUrl"
          :href="githubUrl"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
          title="GitHub"
          class="inline-flex items-center hover:text-foreground transition-colors"
        >
          <svg viewBox="0 0 24 24" class="size-[17px] fill-current" aria-hidden="true">
            <path d="M10.07 20.503a1 1 0 0 0-1.18-.983c-1.31.24-2.963.276-3.402-.958a5.7 5.7 0 0 0-1.837-2.415a1 1 0 0 1-.167-.11a1 1 0 0 0-.93-.645h-.005a1 1 0 0 0-1 .995c-.004.815.81 1.338 1.141 1.514a4.4 4.4 0 0 1 .924 1.36c.365 1.023 1.423 2.576 4.466 2.376l.003.098l.004.268a1 1 0 0 0 2 0l-.005-.318c-.005-.19-.012-.464-.012-1.182M20.737 5.377q.049-.187.09-.42a6.3 6.3 0 0 0-.408-3.293a1 1 0 0 0-.615-.58c-.356-.12-1.67-.357-4.184 1.25a13.9 13.9 0 0 0-6.354 0C6.762.75 5.455.966 5.102 1.079a1 1 0 0 0-.631.584a6.3 6.3 0 0 0-.404 3.357q.037.191.079.354a6.27 6.27 0 0 0-1.256 3.83a8 8 0 0 0 .043.921c.334 4.603 3.334 5.984 5.424 6.459a5 5 0 0 0-.118.4a1 1 0 0 0 1.942.479a1.7 1.7 0 0 1 .468-.878a1 1 0 0 0-.546-1.745c-3.454-.395-4.954-1.802-5.18-4.899a7 7 0 0 1-.033-.738a4.26 4.26 0 0 1 .92-2.713a3 3 0 0 1 .195-.231a1 1 0 0 0 .188-1.025a3.4 3.4 0 0 1-.155-.555a4.1 4.1 0 0 1 .079-1.616a7.5 7.5 0 0 1 2.415 1.18a1 1 0 0 0 .827.133a11.8 11.8 0 0 1 6.173.001a1 1 0 0 0 .83-.138a7.6 7.6 0 0 1 2.406-1.19a4 4 0 0 1 .087 1.578a3.2 3.2 0 0 1-.169.607a1 1 0 0 0 .188 1.025c.078.087.155.18.224.268A4.12 4.12 0 0 1 20 9.203a7 7 0 0 1-.038.777c-.22 3.056-1.725 4.464-5.195 4.86a1 1 0 0 0-.546 1.746a1.63 1.63 0 0 1 .466.908a3 3 0 0 1 .093.82v2.333c-.01.648-.01 1.133-.01 1.356a1 1 0 1 0 2 0c0-.217 0-.692.01-1.34v-2.35a5 5 0 0 0-.155-1.311a4 4 0 0 0-.116-.416a6.51 6.51 0 0 0 5.445-6.424A9 9 0 0 0 22 9.203a6.13 6.13 0 0 0-1.263-3.826" />
          </svg>
        </a>

        <!-- ri:linkedin-fill (exact tuquet.com footer icon) -->
        <a
          v-if="linkedinUrl"
          :href="linkedinUrl"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          title="LinkedIn"
          class="inline-flex items-center hover:text-foreground transition-colors"
        >
          <svg viewBox="0 0 24 24" class="size-[16px] fill-current" aria-hidden="true">
            <path d="M6.94 5a2 2 0 1 1-4-.002a2 2 0 0 1 4 .002M7 8.48H3V21h4zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91z" />
          </svg>
        </a>

        <!-- ri:mail-line (exact tuquet.com footer icon) -->
        <a
          :href="`mailto:${email}`"
          aria-label="Email"
          :title="email"
          class="inline-flex items-center hover:text-foreground transition-colors"
        >
          <svg viewBox="0 0 24 24" class="size-[16px] fill-current" aria-hidden="true">
            <path d="M3 3h18a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1m17 4.238l-7.928 7.1L4 7.216V19h16zM4.511 5l7.55 6.662L19.502 5z" />
          </svg>
        </a>

        <button
          type="button"
          class="font-mono text-[11px] uppercase px-1 py-0.5 rounded hover:text-foreground transition-colors cursor-pointer bg-transparent border-0 text-inherit"
          :title="t('lang.switch')"
          :aria-label="t('lang.switch')"
          @click="toggleLocale"
        >
          {{ locale === 'vi' ? t('lang.vi') : t('lang.en') }}
        </button>

        <ToggleTheme />
      </div>
    </div>
  </footer>
</template>
