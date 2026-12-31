/**
 * Generates crisp, vector A4 PDF CVs (`public/cv/LeQuangTu_CV_EN.pdf` and `public/cv/LeQuangTu_CV_VI.pdf`)
 * directly from `content/cv.md` via local Chrome/Chromium CDP (`Page.printToPDF`) — zero extra npm deps.
 *
 * Usage: npm run cv:pdf
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { resolve } from 'node:path'
import type { AddressInfo } from 'node:net'
import { loadCv } from './index.ts'
import { renderHtmlCv } from './html-cv.ts'
import type { Locale } from '../src/types/index.ts'

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter((p): p is string => Boolean(p))

const findChrome = (): string => {
  for (const candidate of CHROME_CANDIDATES) {
    if (existsSync(candidate)) return candidate
  }
  throw new Error('No Chrome/Chromium binary found. Set CHROME_PATH to generate CV PDFs.')
}

interface CdpMessage {
  id?: number
  result?: Record<string, unknown>
  error?: { message: string }
  method?: string
}

class CdpClient {
  private ws: WebSocket
  private nextId = 1
  private pending = new Map<number, { resolve: (v: Record<string, unknown>) => void; reject: (e: Error) => void }>()
  private listeners = new Map<string, Array<() => void>>()

  private constructor(ws: WebSocket) {
    this.ws = ws
    ws.addEventListener('message', event => {
      const msg = JSON.parse(String(event.data)) as CdpMessage
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id)!
        this.pending.delete(msg.id)
        if (msg.error) reject(new Error(msg.error.message))
        else resolve(msg.result ?? {})
      } else if (msg.method && this.listeners.has(msg.method)) {
        const list = this.listeners.get(msg.method)!
        this.listeners.delete(msg.method)
        for (const fn of list) fn()
      }
    })
  }

  static async connect(wsUrl: string): Promise<CdpClient> {
    const ws = new WebSocket(wsUrl)
    await new Promise<void>((res, rej) => {
      ws.addEventListener('open', () => res(), { once: true })
      ws.addEventListener('error', () => rej(new Error(`Failed to connect CDP: ${wsUrl}`)), { once: true })
    })
    return new CdpClient(ws)
  }

  send(method: string, params: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
    const id = this.nextId++
    return new Promise((res, rej) => {
      this.pending.set(id, { resolve: res, reject: rej })
      this.ws.send(JSON.stringify({ id, method, params }))
    })
  }

  once(method: string): Promise<void> {
    return new Promise(res => {
      const list = this.listeners.get(method) ?? []
      list.push(res)
      this.listeners.set(method, list)
    })
  }

  close(): void {
    this.ws.close()
  }
}

async function generate(): Promise<void> {
  const { data } = loadCv()
  const chromePath = findChrome()
  const outDir = resolve(process.cwd(), 'public/cv')
  mkdirSync(outDir, { recursive: true })

  // Serve rendered HTML per locale over local HTTP so Google Fonts & layout resolve cleanly
  const htmlByLocale: Record<Locale, string> = {
    en: renderHtmlCv(data, 'en'),
    vi: renderHtmlCv(data, 'vi'),
  }

  const server = createServer((req, res) => {
    const lang: Locale = req.url?.includes('vi') ? 'vi' : 'en'
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(htmlByLocale[lang])
  })

  await new Promise<void>(res => server.listen(0, '127.0.0.1', () => res()))
  const { port } = server.address() as AddressInfo

  const debugPort = 9222 + Math.floor(Math.random() * 500)
  const chrome = spawn(
    chromePath,
    [
      '--headless=new',
      `--remote-debugging-port=${debugPort}`,
      '--disable-gpu',
      '--no-sandbox',
      '--no-first-run',
      '--no-default-browser-check',
      'about:blank',
    ],
    { stdio: 'ignore' },
  )

  try {
    // Wait for Chrome DevTools JSON endpoint
    let targetWsUrl = ''
    for (let attempt = 0; attempt < 40; attempt++) {
      try {
        const resp = await fetch(`http://127.0.0.1:${debugPort}/json/list`)
        const targets = (await resp.json()) as Array<{ type: string; webSocketDebuggerUrl?: string }>
        const pageTarget = targets.find(t => t.type === 'page' && t.webSocketDebuggerUrl)
        if (pageTarget?.webSocketDebuggerUrl) {
          targetWsUrl = pageTarget.webSocketDebuggerUrl
          break
        }
      } catch {
        // retry
      }
      await new Promise(r => setTimeout(r, 150))
    }
    if (!targetWsUrl) throw new Error('Timed out waiting for Chrome DevTools endpoint.')

    const cdp = await CdpClient.connect(targetWsUrl)
    await cdp.send('Page.enable')
    await cdp.send('Runtime.enable')

    const targets: Array<{ lang: Locale; filename: string; pageLabel: string; footerName: string }> = [
      { lang: 'en', filename: 'LeQuangTu_CV_EN.pdf', pageLabel: 'Page', footerName: data.content.en.profile.name },
      { lang: 'vi', filename: 'LeQuangTu_CV_VI.pdf', pageLabel: 'Trang', footerName: data.content.vi.profile.name },
    ]

    for (const target of targets) {
      const loaded = cdp.once('Page.loadEventFired')
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/${target.lang}` })
      await loaded
      await cdp.send('Runtime.evaluate', {
        expression: 'document.fonts ? document.fonts.ready.then(() => true) : true',
        awaitPromise: true,
      })

      const pdfResult = await cdp.send('Page.printToPDF', {
        printBackground: true,
        preferCSSPageSize: false,
        paperWidth: 8.27,
        paperHeight: 11.69,
        marginTop: 0.43,
        marginRight: 0.51,
        marginBottom: 0.55,
        marginLeft: 0.51,
        displayHeaderFooter: true,
        headerTemplate: '<div></div>',
        footerTemplate: `
          <div style="box-sizing:border-box;width:100%;margin:0;padding:0 13mm;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;font-size:7pt;color:#71717a;display:flex;justify-content:space-between;align-items:center;">
            <span>${target.footerName} &middot; tulequang.github.io/cv</span>
            <span>${target.pageLabel} <span class="pageNumber"></span> / <span class="totalPages"></span></span>
          </div>
        `,
      })

      const buffer = Buffer.from(String(pdfResult.data), 'base64')
      const outPath = resolve(outDir, target.filename)
      writeFileSync(outPath, buffer)
      console.log(`✅ Generated public/cv/${target.filename} (${Math.round(buffer.length / 1024)} KB)`)
    }

    cdp.close()
  } finally {
    chrome.kill('SIGTERM')
    server.close()
  }
}

generate().catch(err => {
  console.error(`❌ ${(err as Error).message}`)
  process.exit(1)
})
