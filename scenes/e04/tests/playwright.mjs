import { createRequire } from 'node:module'

// Resolve an external Playwright installation without changing the jam lockfile.
const require = createRequire(import.meta.url)
export const { chromium, firefox, webkit } = require('playwright')

