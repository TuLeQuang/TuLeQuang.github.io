import { computed, ref } from 'vue'

export type RoutePath = '/' | '/projects' | '/experience' | '/skills' | '/cv'

const VALID_ROUTES: readonly RoutePath[] = ['/', '/projects', '/experience', '/skills', '/cv']

const normalizePath = (raw: string): RoutePath => {
  const clean = raw.replace(/\/+$/, '') || '/'
  return (VALID_ROUTES as readonly string[]).includes(clean) ? (clean as RoutePath) : '/'
}

const currentPath = ref<RoutePath>(
  typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/',
)

let initialized = false

export function initRouter(): void {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  currentPath.value = normalizePath(window.location.pathname)
  window.addEventListener('popstate', () => {
    currentPath.value = normalizePath(window.location.pathname)
  })
}

export function navigate(to: RoutePath): void {
  const target = normalizePath(to)
  if (target === currentPath.value) return
  currentPath.value = target
  if (typeof window !== 'undefined') {
    window.history.pushState({}, '', target)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }
}

export function useRouter() {
  const route = computed<RoutePath>(() => currentPath.value)
  const containerWidth = computed(() => (currentPath.value === '/cv' ? 'max-w-[56rem]' : 'max-w-[620px]'))

  return {
    route,
    containerWidth,
    navigate,
  }
}
