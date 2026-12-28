import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/quest/',
  devtools: {
    apply: 'serve',
  },
  plugins: [tailwindcss(), react()],
  server: {
    fs: { allow: [".."] },
  },
  test: {
    environment: 'node',
    globals: true,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
})
