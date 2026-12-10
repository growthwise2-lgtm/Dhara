import { defineConfig } from 'vite';

// GitHub Pages serves the site at /Dhara/. Set BASE=/ for a custom domain or another host.
export default defineConfig({
  base: process.env.BASE || '/Dhara/',
});
