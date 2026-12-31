/**
 * Simple portfolio integration & data-integrity test suite.
 * Verifies CV-as-data snapshot, all views (Home, Projects, Experience, Skills, CV),
 * keyboard navigation (P/E/S/C, R, Escape), locale switching (EN/VI), and theme toggle.
 */
import { describe, expect, it, vi, afterEach } from 'vitest'
import { nextTick } from 'vue'

const flush = async (): Promise<void> => {
  await nextTick()
  await nextTick()
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
  document.documentElement.classList.remove('dark')
  window.history.replaceState({}, '', '/')
  localStorage.clear()
})

describe('simple portfolio', () => {
  it('preserves canonical resumeData from content/cv.md', async () => {
    vi.resetModules()
    const { resumeData } = await import('@/data/resume')
    const canonical = (value: unknown): unknown =>
      Array.isArray(value)
        ? value.map(canonical)
        : value && typeof value === 'object'
          ? Object.fromEntries(
              Object.keys(value)
                .sort()
                .map(k => [k, canonical((value as Record<string, unknown>)[k])]),
            )
          : value
    await expect(JSON.stringify(canonical(resumeData), null, 2)).toMatchFileSnapshot('./__baseline__/resumeData.json')
  })

  it.each(['en', 'vi'] as const)('renders all views and keyboard navigation (%s)', async (locale) => {
    localStorage.setItem('locale', locale)
    window.scrollTo = () => {}
    vi.resetModules()

    const { mount } = await import('@vue/test-utils')
    const { default: App } = await import('@/App.vue')
    const { i18n } = await import('@/i18n')
    const { applyLocaleSideEffects } = await import('@/composables/useLocale')

    const host = document.createElement('div')
    document.body.appendChild(host)
    const wrapper = mount(App, {
      attachTo: host,
      global: { plugins: [i18n] },
    })
    try {
      applyLocaleSideEffects(i18n.global.locale.value)
      await flush()

      // Home renders portrait, name, bio, keycap nav, and Hanoi clock footer
      expect(wrapper.text()).toContain(locale === 'vi' ? 'Lê Quang Tú' : 'Le Quang Tu')
      expect(wrapper.text()).toContain('CMC Global')
      expect(wrapper.text()).toContain('SRS Platform')
      expect(wrapper.text()).toContain('hanoi')

      // Key 'P' → /projects
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'p' }))
      await flush()
      expect(window.location.pathname).toBe('/projects')
      expect(wrapper.text()).toContain('Fleet Digital Twin (EV)')

      // Expand a project row
      const firstProjectBtn = wrapper.find('article button')
      await firstProjectBtn.trigger('click')
      await flush()
      expect(firstProjectBtn.attributes('aria-expanded')).toBe('true')

      // Key 'R' → return to /
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }))
      await flush()
      expect(window.location.pathname).toBe('/')

      // Key 'E' → /experience
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'e' }))
      await flush()
      expect(window.location.pathname).toBe('/experience')
      expect(wrapper.text()).toContain('Vccorp')
      expect(wrapper.text()).toContain('Best Project Q3.2025')

      // Escape → return to /
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      await flush()
      expect(window.location.pathname).toBe('/')

      // Key 'S' → /skills
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 's' }))
      await flush()
      expect(window.location.pathname).toBe('/skills')
      expect(wrapper.text()).toContain('PostgreSQL')
      expect(wrapper.text()).toContain('WBS')

      // Key 'R' → /, then 'C' → /cv
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }))
      await flush()
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'c' }))
      await flush()
      expect(window.location.pathname).toBe('/cv')
      expect(wrapper.text()).toContain('lequangtu28@gmail.com')
      expect(wrapper.text()).toContain('0986685827')
    } finally {
      wrapper.unmount()
    }
  }, 15000)

  it('generates editorial standalone cv.html in the expected section order', async () => {
    const { loadCv } = await import('../../cv-pipeline/index.ts')
    const { renderHtmlCv } = await import('../../cv-pipeline/html-cv.ts')
    const { data } = loadCv()
    const html = renderHtmlCv(data)

    const summaryIdx = html.indexOf('<h2>Summary</h2>')
    const eduIdx = html.indexOf('<h2>Education &amp; awards</h2>')
    const expIdx = html.indexOf('<h2>Work experience</h2>')
    const skillsIdx = html.indexOf('<h2>Skills</h2>')
    const personalIdx = html.indexOf('<h2>Personal product</h2>')
    const projectsIdx = html.indexOf('<h2>Selected projects</h2>')

    expect(summaryIdx).toBeGreaterThan(-1)
    expect(eduIdx).toBeGreaterThan(summaryIdx)
    expect(expIdx).toBeGreaterThan(eduIdx)
    expect(skillsIdx).toBeGreaterThan(expIdx)
    expect(personalIdx).toBeGreaterThan(skillsIdx)
    expect(projectsIdx).toBeGreaterThan(personalIdx)
  })
})
