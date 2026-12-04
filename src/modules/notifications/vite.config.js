import { defineConfig } from 'vite'
import vue from '@vitejs.plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        // Multi-entry point for the background worker script
        'runner': resolve(__dirname, 'src/workers/runner.js')
      },
      output: {
        // Keeps runner filename clean and predictable without hashes
        entryFileNames: (chunkInfo) => {
          return chunkInfo.name === 'runner' ? 'workers/runner.js' : 'assets/[name]-[hash].js'
        }
      }
    }
  }
})