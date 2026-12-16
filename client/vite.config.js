import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  build: isSsrBuild
    ? { outDir: 'dist-server', copyPublicDir: false }
    : { manifest: true, modulePreload: { polyfill: false }, assetsInlineLimit: 0, rollupOptions: { input: ['index.html', 'admin.html'] } },
  // Bundled, so production needs no front-end packages at run time.
  ssr: { noExternal: isSsrBuild ? true : undefined },
}))
