const { spawnSync } = require('node:child_process');
const { writeFileSync } = require('node:fs');
const { resolve } = require('node:path');

const directory = resolve(__dirname, '../../public/images');
const source = resolve(directory, 'brand/logo.png');
const width = 1448;
const height = 1086;

function ffmpeg(args, input) {
  const result = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', ...args], { input, maxBuffer: 16 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(result.error ?? result.stderr.toString());
  return result.stdout;
}

const rgb = ffmpeg(['-i', source, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1']);
if (rgb.length !== width * height * 3) throw new Error('Unexpected source dimensions');

function findBounds(start, end, padding) {
  let left = end, right = start, top = height, bottom = 0;
  for (let y = 0; y < height; y++) {
    for (let x = start; x < end; x++) {
      const offset = (y * width + x) * 3;
      if (Math.max(rgb[offset], rgb[offset + 1], rgb[offset + 2]) > 130) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (right <= left || bottom <= top) throw new Error('Logo artwork not found');
  return { x: left - padding, y: top - padding, width: right - left + 1 + 2 * padding, height: bottom - top + 1 + 2 * padding };
}

function prepare(bounds, backdrop) {
  const data = Buffer.alloc(bounds.width * bounds.height * 4);
  for (let y = 0; y < bounds.height; y++) {
    for (let x = 0; x < bounds.width; x++) {
      const from = ((bounds.y + y) * width + bounds.x + x) * 3;
      const to = (y * bounds.width + x) * 4;
      const light = Math.max(rgb[from], rgb[from + 1], rgb[from + 2]);
      // Remove the light matte and preserve each opaque artwork pixel's source RGB.
      const alpha = Math.max(0, Math.min(1, (244 - light) / (244 - 80)));
      for (let channel = 0; channel < 3; channel++) {
        const foreground = alpha ? Math.min(255, Math.max(0, (rgb[from + channel] - 244 * (1 - alpha)) / alpha)) : 0;
        data[to + channel] = Math.round(backdrop ? foreground * alpha + backdrop[channel] * (1 - alpha) : foreground);
      }
      data[to + 3] = backdrop ? 255 : Math.round(alpha * 255);
    }
  }
  return data;
}

function encode(bounds, data, filter, codec, format, extra = []) {
  return ffmpeg(['-f', 'rawvideo', '-pixel_format', 'rgba', '-video_size', `${bounds.width}x${bounds.height}`, '-i', 'pipe:0', '-frames:v', '1', '-vf', filter, '-c:v', codec, ...extra, '-f', format, 'pipe:1'], data);
}

const lockup = findBounds(0, width, 9);
const webp = encode(lockup, prepare(lockup), 'scale=432:-1:flags=lanczos', 'libwebp', 'webp', ['-lossless', '1']);
writeFileSync(resolve(directory, 'brand/foodcom-lockup.webp'), webp);

// The emblem is separated from the lettering by whitespace in the supplied PNG.
const emblem = findBounds(850, width, 35);
const tone = [250, 250, 247];
const sizes = [16, 32, 48];
const icons = sizes.map((size) => encode(emblem, prepare(emblem, tone),
  `scale=${size}:${size}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${size}:${size}:(ow-iw)/2:(oh-ih)/2:color=0xFAFAF7`, 'png', 'image2pipe'));
const header = Buffer.alloc(6 + 16 * icons.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(icons.length, 4);
let offset = header.length;
for (const [index, icon] of icons.entries()) {
  const start = 6 + index * 16;
  header[start] = sizes[index];
  header[start + 1] = sizes[index];
  header.writeUInt16LE(1, start + 4);
  header.writeUInt16LE(32, start + 6);
  header.writeUInt32LE(icon.length, start + 8);
  header.writeUInt32LE(offset, start + 12);
  offset += icon.length;
}
writeFileSync(resolve(directory, 'favicon.ico'), Buffer.concat([header, ...icons]));
console.log({ lockup, emblem, webpBytes: webp.length, iconBytes: offset });
