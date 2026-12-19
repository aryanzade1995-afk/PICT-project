import {defineConfig} from 'vite'
// Official Three.js is intentionally lazy, with a separate 550 KB raw limit.
export default defineConfig({base:'./',build:{chunkSizeWarningLimit:550}})
