<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { CornerUpLeft } from '@lucide/vue'
import { navigate, type RoutePath } from '@/composables/useRouter'

const props = withDefaults(
  defineProps<{
    to?: RoutePath
  }>(),
  {
    to: '/',
  },
)

const { t } = useI18n()

const isTypingTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable
}

const onKeydown = (e: KeyboardEvent): void => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.repeat) return
  if (isTypingTarget(e.target)) return
  if (e.key.toUpperCase() === 'R') {
    e.preventDefault()
    navigate(props.to)
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <a
    :href="props.to"
    aria-keyshortcuts="r"
    class="group inline-flex items-center justify-center h-6 gap-1 rounded-md px-1.5 text-xs -ml-1.5 mb-8 font-normal text-muted-foreground hover:text-foreground hover:bg-accent dark:hover:bg-accent/50 no-underline transition-all print:hidden select-none"
    @click.prevent="navigate(props.to)"
  >
    <CornerUpLeft
      aria-hidden="true"
      class="size-3 shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5"
    />
    <span>{{ t('nav.return') }}</span>
    <kbd
      aria-hidden="true"
      class="keycap ml-1 !size-[1.15rem] !text-[10px] !rounded-[4px] group-hover:border-zinc-400/70 dark:group-hover:border-zinc-600"
    >
      R
    </kbd>
  </a>
</template>
