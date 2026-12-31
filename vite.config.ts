import { copyFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import cv from './cv-pipeline/vite-plugin-cv.ts'

/** Copy dist/index.html → dist/404.html so direct sub-route URLs work on GitHub Pages. */
function spaFallback404(): Plugin {
  let outDir = 'dist'
  let root = process.cwd()
  return {
    name: 'spa-fallback-404',
    configResolved(config) {
      root = config.root
      outDir = config.build.outDir
    },
    closeBundle() {
      const indexFile = resolve(root, outDir, 'index.html')
      const fallbackFile = resolve(root, outDir, '404.html')
      if (existsSync(indexFile)) {
        copyFileSync(indexFile, fallbackFile)
      }
    },
  }
}

export default defineConfig({
  plugins: [
    // content/cv.md → `virtual:cv` (CV data, EN + VI). Invalid CV data fails the build.
    cv(),
    vue(),
    tailwindcss(),
    spaFallback404(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
