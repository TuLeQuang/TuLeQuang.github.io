<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCv } from '@/composables/useCv'
import { navigate, type RoutePath } from '@/composables/useRouter'
import { resumeData } from '@/data/resume'
import BrandIcon from '@/components/BrandIcon.vue'

const { t } = useI18n()
const cv = useCv()

interface NavItem {
  key: string
  to: RoutePath
  labelKey: string
  descKey: string
}

const navItems: NavItem[] = [
  { key: 'P', to: '/projects', labelKey: 'nav.projects', descKey: 'nav.projectsDesc' },
  { key: 'E', to: '/experience', labelKey: 'nav.experience', descKey: 'nav.experienceDesc' },
  { key: 'S', to: '/skills', labelKey: 'nav.skills', descKey: 'nav.skillsDesc' },
  { key: 'C', to: '/cv', labelKey: 'nav.cv', descKey: 'nav.cvDesc' },
]

const srsProject = computed(() => resumeData.personalProjects[0])
const githubUrl = computed(() => resumeData.personalInfo.socialLinks.find(s => s.icon === 'github')?.url)
const linkedinUrl = computed(() => resumeData.personalInfo.socialLinks.find(s => s.icon === 'linkedin')?.url)
const facebookUrl = computed(() => resumeData.personalInfo.socialLinks.find(s => s.icon === 'facebook')?.url)
const email = computed(() => resumeData.personalInfo.email)

const isTypingTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable
}

const onKeydown = (e: KeyboardEvent): void => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.repeat) return
  if (isTypingTarget(e.target)) return
  const pressed = e.key.toUpperCase()
  const match = navItems.find(item => item.key === pressed)
  if (match) {
    e.preventDefault()
    navigate(match.to)
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <section class="max-w-[620px] mx-auto pt-2 sm:pt-4">
    <!-- Portrait & identity -->
    <div class="flex items-center gap-3.5 mb-8">
      <img
        src="/avatar.jpg"
        :alt="cv.profile.name"
        class="size-12 rounded-xl object-cover object-top border border-border/70 shadow-2xs shrink-0"
      />
      <div class="leading-tight">
        <h1 class="text-[15px] font-semibold tracking-tight text-foreground m-0">
          {{ cv.profile.name }}
        </h1>
        <p class="text-[14px] text-muted-foreground m-0 mt-0.5">
          {{ cv.profile.role }} · {{ cv.profile.targetRole }}
        </p>
      </div>
    </div>

    <!-- Bio prose -->
    <div class="flex flex-col gap-4 text-[15px] leading-[1.7] text-zinc-600 dark:text-zinc-400">
      <p>
        {{ t('home.currentlyAt') }}
        <a href="https://cmcglobal.com.vn" target="_blank" rel="noopener noreferrer" class="inline-brand">
          <BrandIcon name="cmc" />CMC Global</a>
        {{ t('home.asRole') }}
        <a href="https://vinfastauto.com" target="_blank" rel="noopener noreferrer" class="inline-brand">
          <BrandIcon name="vinfast" />VinFast</a>{{ t('home.andClient') }}
        <a href="https://www.samsung.com" target="_blank" rel="noopener noreferrer" class="inline-brand">
          <BrandIcon name="samsung" />Samsung</a>{{ t('home.alongside') }}
      </p>

      <p>
        {{ t('home.beforeThat') }}
        <a href="https://vccorp.vn" target="_blank" rel="noopener noreferrer" class="inline-brand">
          <BrandIcon name="vccorp" />Vccorp</a>
        {{ t('home.buildingAdtech') }}
      </p>

      <p v-if="srsProject">
        {{ t('home.alsoBuild') }}
        <a :href="srsProject.url" target="_blank" rel="noopener noreferrer" class="inline-brand">
          <BrandIcon name="srs" />{{ cv.personalProjects[srsProject.slug]?.title }}</a>{{ t('home.srsDesc') }}
      </p>

      <p>
        {{ cv.profile.objective }}
      </p>

      <p>
        {{ t('home.findMeOn') }}
        <a
          v-if="githubUrl"
          :href="githubUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-brand"
        >
          <BrandIcon name="github" />GitHub</a>,
        <a
          v-if="linkedinUrl"
          :href="linkedinUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-brand"
        >
          <BrandIcon name="linkedin" />LinkedIn</a>,
        <a
          v-if="facebookUrl"
          :href="facebookUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-brand"
        >
          <BrandIcon name="facebook" />Facebook</a>
        {{ t('home.or') }}
        <a :href="`mailto:${email}`" class="font-medium text-foreground hover:opacity-75 transition-opacity no-underline">
          {{ email }}</a>.
      </p>
    </div>

    <!-- On this site keycap index -->
    <div class="mt-12">
      <h2 class="text-[14px] font-semibold tracking-tight text-foreground mb-4">
        {{ t('nav.onThisSite') }}
      </h2>

      <nav class="flex flex-col gap-1" aria-label="Site sections">
        <a
          v-for="item in navItems"
          :key="item.to"
          :href="item.to"
          class="group flex items-center gap-3.5 py-2 px-1.5 -mx-1.5 rounded-lg hover:bg-accent/70 dark:hover:bg-zinc-900/60 transition-colors no-underline"
          @click.prevent="navigate(item.to)"
        >
          <kbd class="keycap group-hover:border-zinc-400/70 dark:group-hover:border-zinc-600 group-hover:translate-y-[-0.5px]">
            {{ item.key }}
          </kbd>
          <span class="w-[5.5rem] shrink-0 text-[14px] font-medium text-foreground">
            {{ t(item.labelKey) }}
          </span>
          <span class="text-[14px] text-muted-foreground truncate">
            {{ t(item.descKey) }}
          </span>
        </a>
      </nav>
    </div>
  </section>
</template>
