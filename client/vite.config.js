import { defineConfig, loadEnv, transformWithEsbuild } from 'vite'
import react from '@vitejs/plugin-react'
import legacy from '@vitejs/plugin-legacy'
import { VitePWA } from 'vite-plugin-pwa'

function handleModuleDirectivesPlugin() {
  return {
    name: 'handle-module-directives-plugin',
    transform(code, id) {
      if (id.includes('@vkontakte/icons')) {
        code = code.replace(/"use-client";?/g, '')
      }
      return { code }
    },
  }
}

function threatJsFilesAsJsx() {
  return {
    name: 'treat-js-files-as-jsx',
    async transform(code, id) {
      if (!id.match(/src\/.*\.js$/)) return null

      return transformWithEsbuild(code, id, {
        loader: 'jsx',
        jsx: 'automatic',
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process?.cwd ? process.cwd() : './', '')
  const isRuStore = env.VITE_APP_STORE === 'rustore'

  return {
    base: '/',

    plugins: [
      react(),
      threatJsFilesAsJsx(),
      handleModuleDirectivesPlugin(),
      !isRuStore &&
        legacy({
          targets: ['defaults', 'not IE 11'],
        }),
      !isRuStore &&
        VitePWA({
          registerType: 'autoUpdate',
          includeAssets: [
            'fav.jpg',
            'apple-touch-icon.png',
            'icon-192x192.png',
            'icon-512x512.png',
          ],
          manifest: {
            name: 'Говорикс — тренажер речи и риторики',
            short_name: 'GovoriX',
            description:
              'Прокачайте навыки ораторского искусства и публичных выступлений с помощью интерактивных ИИ-тренажеров.',
            theme_color: '#ffffff',
            background_color: '#ffffff',
            display: 'standalone',
            orientation: 'portrait',
            start_url: '/',
            scope: '/',
            lang: 'ru',
            icons: [
              {
                src: '/icon-192x192.png',
                sizes: '192x192',
                type: 'image/png',
                purpose: 'any',
              },
              {
                src: '/icon-512x512.png',
                sizes: '512x512',
                type: 'image/png',
                purpose: 'any',
              },
              {
                src: '/icon-512x512.png',
                sizes: '512x512',
                type: 'image/png',
                purpose: 'maskable',
              },
            ],
          },
          workbox: {
            maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
            globPatterns: [
              '**/*.{js,css,html,ico,png,jpg,svg,woff2}',
            ],
            navigateFallbackDenylist: [/^\/api/],
          },
        }),
    ].filter(Boolean),

    optimizeDeps: {
      force: true,
      esbuildOptions: {
        loader: {
          '.js': 'jsx',
        },
      },
    },

    server: {
      port: env.CLIENT_OUTSIDE_PORT
        ? Number(env.CLIENT_OUTSIDE_PORT)
        : 3020,
      host: '0.0.0.0',
      hmr: {
        protocol: env.VITE_HMR_PORT === '443' ? 'wss' : 'ws',
        host:
          env.VITE_HMR_PORT === '443' ? 'govorix.ru' : 'localhost',
        port: env.VITE_HMR_PORT ? Number(env.VITE_HMR_PORT) : 3020,
      },
    },

    // === НАСТРОЙКА ОПТИМИЗАЦИИ И СБОРКИ В ЧАНКИ ===
    build: {
      outDir: 'dist',
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              return 'vendor'
            }
            if (id.includes('@vkontakte/icons')) {
              return 'vk-icons'
            }
          },
        },
      },
    },
  }
})
