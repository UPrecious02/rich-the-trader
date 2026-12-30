import { defineConfig } from 'astro/config';

// The site's public address, used to build absolute links for the share preview.
// Set SITE_URL yourself for a custom domain. On Vercel it falls back to the
// project's production domain, which Vercel provides at build time.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.SITE_URL || (vercel ? `https://${vercel}` : 'http://localhost:4321');

export default defineConfig({
  output: 'static',
  site,
});
