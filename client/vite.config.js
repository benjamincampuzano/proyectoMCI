import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  REGISTRATION_SOCIAL_PREVIEW,
  getSocialPreviewImageUrl,
  getSocialPreviewUrl,
} from './src/config/socialPreview.js'

const clientDir = path.dirname(fileURLToPath(import.meta.url))
const REGISTRATION_PATH = REGISTRATION_SOCIAL_PREVIEW.path
const REGISTRATION_DIR = REGISTRATION_PATH.replace(/^\//, '')
const REGISTRATION_URL = getSocialPreviewUrl()
const REGISTRATION_TITLE = REGISTRATION_SOCIAL_PREVIEW.title
const REGISTRATION_DESCRIPTION = REGISTRATION_SOCIAL_PREVIEW.description
const REGISTRATION_IMAGE_ALT = REGISTRATION_SOCIAL_PREVIEW.imageAlt

const getApiUrl = (command = 'build') =>
  (loadEnv(command, clientDir, '').VITE_API_URL || '').replace(/\/$/, '')

// Los crawlers de WhatsApp y redes sociales no ejecutan JavaScript: necesitan
// los metadatos en el HTML que devuelve la URL. En desarrollo se adaptan en
// transformIndexHtml y en el build se genera un index.html estático para la
// ruta, que el hosting sirve antes de aplicar el rewrite SPA.
const registrationSocialPreview = () => {
  let isBuild = false

  function applyRegistrationMeta(html, imageUrl) {
    let output = html

    const meta = [
      ['name', 'description', REGISTRATION_DESCRIPTION],
      ['property', 'og:title', REGISTRATION_TITLE],
      ['property', 'og:description', REGISTRATION_DESCRIPTION],
      ['property', 'og:url', REGISTRATION_URL],
      ['property', 'og:image', imageUrl],
      ['property', 'og:image:alt', REGISTRATION_IMAGE_ALT],
      ['name', 'twitter:title', REGISTRATION_TITLE],
      ['name', 'twitter:description', REGISTRATION_DESCRIPTION],
      ['name', 'twitter:image', imageUrl],
      ['name', 'twitter:image:alt', REGISTRATION_IMAGE_ALT],
    ]

    output = output.replace(/<title>[\s\S]*?<\/title>/, `<title>${REGISTRATION_TITLE}</title>`)
    output = output.replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${REGISTRATION_URL}" />`)

    for (const [attribute, key, content] of meta) {
      const tag = `<meta ${attribute}="${key}" content="${content}" />`
      const pattern = new RegExp(`<meta ${attribute}="${key}"[^>]*>`)
      output = pattern.test(output)
        ? output.replace(pattern, tag)
        : output.replace('</head>', `    ${tag}\n  </head>`)
    }

    return output
  }

  return {
    name: 'registro-convenciones-social-preview',
    configResolved(config) {
      isBuild = config.command === 'build'
    },
    transformIndexHtml(html, ctx) {
      const currentPath = (ctx?.path || '').split('?')[0].replace(/\/$/, '') || '/'
      if (currentPath !== REGISTRATION_PATH) return html
      const imageUrl = getSocialPreviewImageUrl(
        REGISTRATION_SOCIAL_PREVIEW,
        getApiUrl(ctx?.command || 'build')
      )
      return applyRegistrationMeta(html, imageUrl)
    },
    closeBundle() {
      if (!isBuild) return
      const distDir = path.join(clientDir, 'dist')
      const source = path.join(distDir, 'index.html')
      if (!fs.existsSync(source)) return

      const targetDir = path.join(distDir, REGISTRATION_DIR)
      fs.mkdirSync(targetDir, { recursive: true })
      fs.writeFileSync(
        path.join(targetDir, 'index.html'),
        applyRegistrationMeta(fs.readFileSync(source, 'utf8'), getSocialPreviewImageUrl(
          REGISTRATION_SOCIAL_PREVIEW,
          getApiUrl('build')
        ))
      )
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url || '').split('?')[0].replace(/\/$/, '')
        if (pathname !== REGISTRATION_PATH) return next()

        const previewFile = path.join(clientDir, 'dist', REGISTRATION_DIR, 'index.html')
        if (!fs.existsSync(previewFile)) return next()

        res.setHeader('Content-Type', 'text/html')
        res.end(fs.readFileSync(previewFile))
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), registrationSocialPreview()],
  build: {
    minify: 'terser',
    cssCodeSplit: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/react-router-dom')) return 'vendor'
          if (id.includes('node_modules/recharts')) return 'charts'
          if (id.includes('node_modules/leaflet')) return 'maps'
          if (id.includes('node_modules/exceljs')) return 'utils'
        }
      }
    }
  }
})
