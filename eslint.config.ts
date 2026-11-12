import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores(['.next/**', 'legacy/**', '.hallmark/**', '.impeccable/**', '.firebase/**', 'next-env.d.ts','HackNSUT-Website-main/**']),
  {
    files: ['app/opengraph-image.tsx'],
    // ImageResponse renders embedded bytes, not browser next/image components.
    rules: { '@next/next/no-img-element': 'off' },
  },
  {
    rules: {
      // Native anchors make recovery/navigation work before client hydration.
      '@next/next/no-html-link-for-pages': 'off',
      // Native dialog synchronization, device-state hydration and timers intentionally use effects.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
]);
