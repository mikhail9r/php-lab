import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const local = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig(({command}) => ({
  base: './',
  plugins: [react(), {
    name: 'php-lab-csp',
    transformIndexHtml(html) {

      return command === 'serve'
        ? html.replace("script-src 'self' 'wasm-unsafe-eval'", "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'")
        : html.replace(' ws://127.0.0.1:*', '')
    },
  }],
  resolve: {alias: {
    '@edition': local('./src/editions/web.ts'),
    '@editor': local('./src/editor/CodeEditor.tsx'),
    '@runtime-factory': local('./src/runtime/factory.ts'),
  }},
  assetsInclude: [/\.dat$/, /\.so$/, /\.la$/],
  optimizeDeps: {
    exclude: ['@php-wasm/web-8-4'],
    include: ['@php-wasm/universal', 'wasm-feature-detect'],
  },
  worker: {format: 'es'},
  build: {outDir: 'dist', target: 'es2022', sourcemap: false},
  server: {host: '127.0.0.1'},
  preview: {host: '127.0.0.1'},
}))
