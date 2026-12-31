<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useRouter } from '@/composables/useRouter'
import SiteFooter from '@/components/SiteFooter.vue'
import HomeView from '@/views/HomeView.vue'
import ProjectsView from '@/views/ProjectsView.vue'
import ExperienceView from '@/views/ExperienceView.vue'
import SkillsView from '@/views/SkillsView.vue'
import CvView from '@/views/CvView.vue'

const { route, navigate } = useRouter()

const onKeydown = (e: KeyboardEvent): void => {
  if (e.defaultPrevented) return
  if (e.key !== 'Escape') return
  const active = document.activeElement as HTMLElement | null
  if (active && (['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName) || active.isContentEditable)) {
    return
  }
  if (route.value !== '/') {
    e.preventDefault()
    navigate('/')
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[var(--c-bg)]">
    <main class="flex-1 w-full px-6 pt-12 sm:pt-20 pb-10 overflow-x-hidden">
      <HomeView v-if="route === '/'" />
      <ProjectsView v-else-if="route === '/projects'" />
      <ExperienceView v-else-if="route === '/experience'" />
      <SkillsView v-else-if="route === '/skills'" />
      <CvView v-else-if="route === '/cv'" />
    </main>
    <SiteFooter />
  </div>
</template>
