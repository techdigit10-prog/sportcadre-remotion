import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';

const jobId = process.argv[2];
if (!jobId) {
  console.error('Usage: node render-job.mjs <job_id>');
  process.exit(1);
}

const jobFile = path.resolve('jobs', `${jobId}.json`);
if (!fs.existsSync(jobFile)) {
  console.error(`Job file not found: ${jobFile}`);
  process.exit(1);
}

const payload = JSON.parse(fs.readFileSync(jobFile, 'utf8'));
const clips = Array.isArray(payload.clips) ? payload.clips : [];
if (!clips.length) {
  console.error('No clips in job payload');
  process.exit(1);
}

const fps = 30;
const totalSec = clips.reduce((acc, c) => acc + Math.max(0.5, Number(c.duration || 4)), 0);
const durationInFrames = Math.max(30, Math.round(totalSec * fps));

fs.mkdirSync('out', { recursive: true });
const outPath = path.resolve('out', `${jobId}.mp4`);

console.log(`Bundling Remotion project for job ${jobId} (${clips.length} clips, ${totalSec.toFixed(1)}s)...`);
const bundleLocation = await bundle({
  entryPoint: path.resolve('src/index.ts'),
});

const inputProps = {
  clips,
  fps,
  actuFootLogoDataUrl: payload.actuFootLogoDataUrl || '',
};

const composition = await selectComposition({
  serveUrl: bundleLocation,
  id: 'SportCadreMotion',
  inputProps,
});

await renderMedia({
  composition: { ...composition, durationInFrames, fps },
  serveUrl: bundleLocation,
  codec: 'h264',
  outputLocation: outPath,
  inputProps,
  concurrency: 2,
  onProgress: ({ progress }) => {
    const pct = Math.round(progress * 100);
    if (pct % 20 === 0) console.log(`Render progress: ${pct}%`);
  },
});

console.log(`Rendered successfully: ${outPath}`);
