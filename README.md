# Rich The Trader, demo site

One-page Astro site. Demo by PT Digital Studio.

## Run it

```bash
npm install
npm run dev      # local preview at http://localhost:4321
npm run build    # output in dist/
```

## Deploy to Netlify

Push to GitHub and import the repo in Netlify. `netlify.toml` already sets the build
command (`npm run build`) and the publish folder (`dist`).

## Where things live

- `src/pages/index.astro` puts the sections in order.
- `src/components/` has one file per section.
- `src/styles/global.css` holds the motion and shared rules.
- `src/scripts/site.js` runs the selector, FAQ, calculator, book, video player and email form.
- `src/data/videos.json` lists the four TikTok videos (id, title, view count, fallback picture).
  Each card shows TikTok's own player as a live cover, so the real cover comes straight from
  TikTok. The fallback picture only shows while the player loads or if TikTok is blocked.

## Before this goes live

- The email form posts to Netlify Forms (form name `chapter-one`). Nothing emails chapter one yet;
  connect MailerLite or Kit for that.
- View counts in `videos.json` are typed in by hand.
- Photos are 480px wide; swap in the originals from Rich.
- The story text and FAQ answers are drafts for Rich to confirm.
