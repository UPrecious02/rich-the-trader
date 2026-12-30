// Runs before every build (npm "prebuild").
// For each video in src/data/videos.json it asks TikTok's oEmbed endpoint for the
// cover image and saves it to public/tiktok/<id>.jpg. If TikTok can't be reached,
// the build carries on and the card uses its fallback picture instead.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const HANDLE = 'richthetrader';
const videos = JSON.parse(await readFile('src/data/videos.json', 'utf8'));
await mkdir('public/tiktok', { recursive: true });

for (const v of videos) {
  try {
    const page = `https://www.tiktok.com/@${HANDLE}/video/${v.id}`;
    const res = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(page)}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`oEmbed answered ${res.status}`);
    const { thumbnail_url: thumb } = await res.json();
    if (!thumb) throw new Error('no thumbnail in the oEmbed answer');
    const img = await fetch(thumb, { signal: AbortSignal.timeout(8000) });
    if (!img.ok) throw new Error(`cover answered ${img.status}`);
    await writeFile(`public/tiktok/${v.id}.jpg`, Buffer.from(await img.arrayBuffer()));
    console.log(`[tiktok] cover saved for "${v.title}"`);
  } catch (err) {
    console.warn(`[tiktok] using the fallback cover for "${v.title}": ${err.message}`);
  }
}
