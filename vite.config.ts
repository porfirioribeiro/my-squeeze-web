import { defineConfig } from 'vite-plus'

const ignored = [
  '.agents/**',
  '.nuxt/**',
  '.output/**',
  '.wrangler/**',
  '.data/**',
  '.wxr/**',
  'dist/**',
]

export default defineConfig({
  lint: {
    ignorePatterns: [...ignored],
  },
  fmt: {
    semi: false,
    singleQuote: true,
    ignorePatterns: ['package-lock.json', ...ignored],
  },
  staged: {
    '*': 'vp check --fix',
  },
})
