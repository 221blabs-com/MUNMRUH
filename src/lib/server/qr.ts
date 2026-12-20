import QRCode from 'qrcode';
import sharp from 'sharp';
import { FESTORA_MARK_PNG } from './festora-mark-data';

/**
 * Festora-branded QR: square modules on white, with the Festora mark on a rounded
 * ivory badge in the centre. Error correction H keeps it scannable with the centre covered.
 */
const INK = '#0b1d15';
const PAPER = '#ffffff';
const BADGE_BG = '#fbf6ea';
const BADGE_RING = '#d4af5f';
const MARGIN = 2; // modules of quiet zone

export async function brandedQrSvg(text: string): Promise<string> {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'H' });
  const n = qr.modules.size;
  const total = n + MARGIN * 2;

  // centre badge: about a quarter of the code, snapped to whole modules, odd so it stays centred
  let b = Math.round(n * 0.25);
  if (b % 2 !== n % 2) b += 1;
  const start = (n - b) / 2;
  const clear = (x: number, y: number) => x >= start - 1 && x < start + b + 1 && y >= start - 1 && y < start + b + 1;

  let d = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (qr.modules.get(x, y) && !clear(x, y)) d += `M${x + MARGIN} ${y + MARGIN}h1v1h-1z`;
    }
  }

  const bx = start + MARGIN;
  const inset = b * 0.07;
  const markH = b * 0.62;
  const markW = markH * (232 / 256);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges">
<rect width="${total}" height="${total}" fill="${PAPER}"/>
<path d="${d}" fill="${INK}"/>
<g shape-rendering="geometricPrecision">
<rect x="${bx}" y="${bx}" width="${b}" height="${b}" rx="${b * 0.24}" fill="${PAPER}"/>
<rect x="${bx + inset}" y="${bx + inset}" width="${b - inset * 2}" height="${b - inset * 2}" rx="${b * 0.19}" fill="${BADGE_BG}" stroke="${BADGE_RING}" stroke-width="${b * 0.035}"/>
<image href="${FESTORA_MARK_PNG}" xlink:href="${FESTORA_MARK_PNG}" x="${bx + (b - markW) / 2}" y="${bx + (b - markH) / 2}" width="${markW}" height="${markH}"/>
</g>
</svg>`;
}

export async function brandedQrPng(text: string, size = 640): Promise<Buffer> {
  return sharp(Buffer.from(await brandedQrSvg(text)), { density: 600 }).resize(size, size).png().toBuffer();
}
