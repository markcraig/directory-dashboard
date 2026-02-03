import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('svelte/config').Config} */
const config = {
  // Enable TypeScript (and other features) in .svelte files
  preprocess: vitePreprocess()
};

export default config;
