import { ref } from 'vue'

const THEME_STORAGE_KEY = 'theme'

const detectDark = (): boolean => {
  if (typeof document === 'undefined') return false
  return document.documentElement.classList.contains('dark')
}

export const isDark = ref<boolean>(detectDark())

const applyDark = (dark: boolean): void => {
  isDark.value = dark
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', dark)
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light')
  } catch {
    // ignore storage errors
  }
}

export function toggleDark(event?: MouseEvent): void {
  const next = !isDark.value
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { ready: Promise<void> }
  }

  const reducedMotion =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  if (!doc.startViewTransition || reducedMotion || !event) {
    applyDark(next)
    return
  }

  const x = event.clientX
  const y = event.clientY
  const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))

  const transition = doc.startViewTransition(() => {
    applyDark(next)
  })

  transition.ready
    .then(() => {
      const clipPath = [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`]
      document.documentElement.animate(
        {
          clipPath: next ? [...clipPath].reverse() : clipPath,
        },
        {
          duration: 380,
          easing: 'ease-in-out',
          pseudoElement: next ? '::view-transition-old(root)' : '::view-transition-new(root)',
        },
      )
    })
    .catch(() => {
      // ignore interrupted transitions
    })
}
