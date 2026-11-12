import localFont from 'next/font/local';

// D4: the original locally hosted, OFL-licensed files in public/fonts are preserved and reused here.
// next/font/local adds preload hints and size-adjusted fallbacks (less layout shift while fonts load).
// app/opengraph-image.tsx still reads public/fonts/barlow-condensed.ttf directly.

export const displayFace = localFont({
  src: '../public/fonts/barlow-condensed.ttf',
  weight: '700',
  style: 'normal',
  display: 'swap',
  variable: '--font-face-display',
  adjustFontFallback: 'Arial',
  fallback: ['Arial Narrow', 'sans-serif'],
});

// The file is a static 400 face. The 400-700 range mirrors the previous @font-face declaration so rendering is
// unchanged; real 500/600 weights are a Phase 2 typography item (docs/DESIGN_SYSTEM.md §4).
export const bodyFace = localFont({
  src: '../public/fonts/dm-sans.ttf',
  weight: '400 700',
  style: 'normal',
  display: 'swap',
  variable: '--font-face-body',
  adjustFontFallback: 'Arial',
  fallback: ['Arial', 'sans-serif'],
});

// Numerals only; not preloaded because few pages render it above the fold.
export const dataFace = localFont({
  src: '../public/fonts/space-mono.ttf',
  weight: '400',
  style: 'normal',
  display: 'swap',
  preload: false,
  variable: '--font-face-data',
  // next/font only derives fallback metrics from Arial or Times New Roman; neither suits a monospace face.
  adjustFontFallback: false,
  fallback: ['monospace'],
});

export const fontVariables = `${displayFace.variable} ${bodyFace.variable} ${dataFace.variable}`;
