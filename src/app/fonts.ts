import localFont from 'next/font/local';
import { Fraunces } from 'next/font/google';

/** Display serif — the voice of the House: order papers, bills, headings. */
export const fraunces = Fraunces({
  subsets: ['latin'],
  axes: ['opsz', 'SOFT'],
  variable: '--font-fraunces',
  display: 'swap',
});

/** UI and body copy. */
export const manrope = localFont({
  src: '../fonts/Manrope-Variable.woff2',
  weight: '200 800',
  variable: '--font-manrope',
  display: 'swap',
});

/** Pass IDs, times, labels. */
export const jetbrains = localFont({
  src: '../fonts/JetBrainsMono-Variable.woff2',
  weight: '100 800',
  variable: '--font-jetbrains',
  display: 'swap',
});

/* Single-glyph ₹ subsets so the rupee sign matches each stack. */
export const rupeeSerif = localFont({ src: '../fonts/Rupee-Serif.woff2', variable: '--font-rupee-serif', adjustFontFallback: false, preload: false });
export const rupeeSans = localFont({ src: '../fonts/Rupee-Sans.woff2', weight: '100 900', variable: '--font-rupee-sans', adjustFontFallback: false, preload: false });
export const rupeeMono = localFont({ src: '../fonts/Rupee-Mono.woff2', variable: '--font-rupee-mono', adjustFontFallback: false, preload: false });

export const fontVariables = [fraunces, manrope, jetbrains, rupeeSerif, rupeeSans, rupeeMono].map((f) => f.variable).join(' ');
