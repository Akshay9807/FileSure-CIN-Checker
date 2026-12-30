import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    // The engine must run without a browser. Only App.test.tsx asks for a simulated one.
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
