/**
 * download-images.mjs
 * Downloads all images from scrapedsitecontent/music.md into site/public/images/
 * Run with: node download-images.mjs
 */

import fs from 'fs';
import path from 'path';
import { pipeline } from 'stream/promises';
import { createWriteStream } from 'fs';
import https from 'https';

const OUTPUT_DIR = path.resolve('./site/public/images');

// Manually mapped images extracted from music.md in order of appearance.
// hero.jpg = the main photo; project-01 through project-25 = the portfolio/work images.
const images = [
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/ade40931-eae8-49d7-b0d0-4c42f9dc844e/DSCN0185.JPEG',
    filename: 'hero.jpg',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/eb725087-2c6a-4e1d-b1c5-521ec1337c3a/Screen+Shot+2025-11-03+at+10.36.08+PM.png',
    filename: 'project-01.png',
    spotify: 'https://open.spotify.com/track/75zf2W8afLNkvS75BRKCcw',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/fa826972-01b5-423c-8908-1c0e4129637a/Screen+Shot+2025-02-28+at+7.05.28+AM.png',
    filename: 'project-02.png',
    spotify: 'https://open.spotify.com/track/3Rw52yynNP0sEcXgu8Bhnl',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/0605ada2-f2fe-4e6f-83f7-51d89ea7fb16/Screen+Shot+2025-03-18+at+12.32.58+AM.png',
    filename: 'project-03.png',
    spotify: 'https://open.spotify.com/album/3OUKcviejn8rHjLTm0FeWE',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/4cba82a6-7048-473c-bd05-6aeac5d17386/Screen+Shot+2025-03-17+at+9.31.32+PM.png',
    filename: 'project-04.png',
    spotify: 'https://open.spotify.com/track/2kekbQUT7uF0n4cvwUki4I',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/ef30245a-b5b3-4884-ba6b-8533252b69a2/Screen+Shot+2025-10-15+at+6.37.49+PM.png',
    filename: 'project-05.png',
    spotify: 'https://open.spotify.com/album/4nd4X77W8pMymN3P9UkYZP',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/39715102-a23b-487f-9026-12119ceb6413/Screen+Shot+2025-11-03+at+10.36.26+PM.png',
    filename: 'project-06.png',
    spotify: 'https://open.spotify.com/track/53b84FYchw30oE0Ce6NyMN',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/2254569c-6488-43b1-b61d-f8e333c913f5/Screen+Shot+2025-10-15+at+6.19.49+PM.png',
    filename: 'project-07.png',
    spotify: 'https://open.spotify.com/album/6p0Za1dBCCOho3AtUgtJ8U',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/cfbf363a-8e83-46bc-bd90-44d38ba440f4/Screen+Shot+2025-11-03+at+11.06.23+PM.png',
    filename: 'project-08.png',
    spotify: 'https://open.spotify.com/track/7k5V4eLIE4Xa5S7eepW2Co',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/fb20a2df-5cac-4b4a-a8d2-0e8ce4c3cf15/Screen+Shot+2026-03-02+at+2.04.52+AM.png',
    filename: 'project-09.png',
    spotify: 'https://open.spotify.com/album/722elDMiCvLGZ0bOhHoPSI',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/2de1431d-144e-456f-9e1e-2ece476063ef/Screen+Shot+2025-11-03+at+11.13.01+PM.png',
    filename: 'project-10.png',
    spotify: 'https://open.spotify.com/album/7A5QXU7tmIrVikpX44eDVt',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/1742272563230-54482Z82WK6TTT738OIY/Screen%2BShot%2B2025-02-28%2Bat%2B7.08.37%2BAM.jpg',
    filename: 'project-11.jpg',
    spotify: 'https://open.spotify.com/album/2Ni3DtueZUJXFG7B6rieTe',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/7c0cf074-ddc9-4b32-9092-faa61c5c778c/Screen+Shot+2026-03-02+at+1.56.50+AM.png',
    filename: 'project-12.png',
    spotify: 'https://open.spotify.com/album/6I56Lwi4TTpOOUUECpuZ0I',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/d61979cc-6848-4035-a2c4-dc8a95fd00e7/Screen+Shot+2025-11-03+at+10.35.51+PM.png',
    filename: 'project-13.png',
    spotify: 'https://open.spotify.com/track/3Rw52yynNP0sEcXgu8Bhnl',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/fae49d10-a530-42af-bb04-137bb1c5e4d7/Screen+Shot+2026-03-02+at+1.57.30+AM.png',
    filename: 'project-14.png',
    spotify: 'https://open.spotify.com/album/722elDMiCvLGZ0bOhHoPSI',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/e6d2c381-a483-4830-9899-3bdfd65d6eb6/Screen+Shot+2024-11-09+at+10.59.11+AM.png',
    filename: 'project-15.png',
    spotify: 'https://open.spotify.com/album/5bNfKrlRBNnwbL4dH6Ds8J',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/5bd6ffe0-453d-426a-9d65-157c96e008b8/Screen+Shot+2025-11-03+at+10.37.49+PM.png',
    filename: 'project-16.png',
    youtube: 'https://www.youtube.com/watch?v=OHgWaIjvkls',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/1d9b83a0-5395-45c4-b9e0-ce36da2e68c3/Screen+Shot+2025-03-17+at+9.31.25+PM.png',
    filename: 'project-17.png',
    spotify: 'https://open.spotify.com/track/5ouazBaLmmZMv5qYmsQcSc',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/d8f6639d-b7b6-4ec4-b066-ea75b2815948/Screen+Shot+2026-03-02+at+2.14.15+AM.png',
    filename: 'project-18.png',
    spotify: 'https://open.spotify.com/album/6I56Lwi4TTpOOUUECpuZ0I',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/21008841-9739-4d6a-bd1b-33f2eba1487f/Screen+Shot+2024-08-21+at+7.42.52+PM.png',
    filename: 'project-19.png',
    spotify: 'https://open.spotify.com/track/2v4WKfpY6PxroVys6J09Jp',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/8e87f950-89b6-49f1-a51f-9adb70871b51/Screen+Shot+2025-06-07+at+10.15.26+AM.png',
    filename: 'project-20.png',
    spotify: 'https://open.spotify.com/track/1LHKeumGUsmQOKIcOmrHb3',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/0f4d1392-d5ee-4b74-bfdd-c387219982af/Screen+Shot+2025-11-03+at+11.03.46+PM.png',
    filename: 'project-21.png',
    spotify: 'https://open.spotify.com/track/7p0qzGQqohzljtV9lTooOD',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/83a7f0ae-0372-4c87-8978-4d21fe76244a/Screen+Shot+2025-11-03+at+10.55.55+PM.png',
    filename: 'project-22.png',
    spotify: 'https://open.spotify.com/album/6WP2WLDvz8RrsdacEByMp4',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/ad99f0aa-90b9-4585-8587-7e57d42f187b/Screen+Shot+2025-11-03+at+11.10.53+PM.png',
    filename: 'project-23.png',
    spotify: 'https://open.spotify.com/album/722elDMiCvLGZ0bOhHoPSI',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/d3f0f371-b4e8-4f8f-8548-54ae612486e6/Screen+Shot+2026-03-02+at+1.56.34+AM.png',
    filename: 'project-24.png',
    spotify: 'https://open.spotify.com/album/4sxhWpOqlqutPRnCYZjw9d',
  },
  {
    url: 'https://images.squarespace-cdn.com/content/v1/67cf8ae312458a754c766347/0a2be78a-734f-4a4c-b87a-6d21368218b7/Screen+Shot+2025-06-07+at+10.16.58+AM.png',
    filename: 'project-25.png',
    spotify: 'https://open.spotify.com/track/4HqaUq9aKWsnkLvLhHUqi4',
  },
];

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = createWriteStream(dest);
    https.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        file.close();
        fs.unlink(dest, () => {});
        return downloadFile(response.headers.location, dest).then(resolve).catch(reject);
      }
      if (response.statusCode !== 200) {
        file.close();
        fs.unlink(dest, () => {});
        return reject(new Error(`HTTP ${response.statusCode} for ${url}`));
      }
      response.pipe(file);
      file.on('finish', () => file.close(resolve));
      file.on('error', (err) => {
        fs.unlink(dest, () => {});
        reject(err);
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  console.log(`Downloading ${images.length} images to ${OUTPUT_DIR}\n`);

  const results = { ok: [], failed: [] };

  for (const img of images) {
    const dest = path.join(OUTPUT_DIR, img.filename);
    try {
      await downloadFile(img.url, dest);
      const size = fs.statSync(dest).size;
      console.log(`✓ ${img.filename} (${(size / 1024).toFixed(1)} KB)`);
      results.ok.push(img.filename);
    } catch (err) {
      console.error(`✗ ${img.filename}: ${err.message}`);
      results.failed.push({ filename: img.filename, error: err.message });
    }
  }

  console.log(`\nDone: ${results.ok.length} succeeded, ${results.failed.length} failed.`);
  if (results.failed.length) {
    console.log('Failed:', results.failed.map((f) => f.filename).join(', '));
  }
}

main();
