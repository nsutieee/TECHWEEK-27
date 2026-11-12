import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const alt = 'TechWeek 27: Space Odyssey, IEEE NSUT’s Galactic Expedition';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function SocialImage() {
  const [font, logo, texture, tokens] = await Promise.all([
    readFile(join(process.cwd(), 'public/fonts/barlow-condensed.ttf')),
    readFile(join(process.cwd(), 'public/android-chrome-512x512.png')),
    readFile(join(process.cwd(), 'public/textures/neptune.jpg')),
    readFile(join(process.cwd(), 'app/tokens.css'), 'utf8'),
  ]);
  const color = (role: string): string => {
    const value = tokens.match(new RegExp(`--color-${role}:\\s*([^;]+);`))?.[1]?.trim();
    if (!value) throw new Error(`Missing social-image color token: ${role}`);
    return value;
  };

  return new ImageResponse(<div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', overflow: 'hidden', background: color('space'), color: color('paper'), fontFamily: 'Barlow', padding: '56px 64px' }}>
    <div style={{ position: 'absolute', width: 650, height: 650, right: -180, top: 90, borderRadius: '50%', overflow: 'hidden', display: 'flex', opacity: .65 }}>
      <img src={`data:image/jpeg;base64,${texture.toString('base64')}`} width={650} height={650} alt="" style={{ objectFit: 'cover' }} />
    </div>
    <div style={{ position: 'absolute', right: -135, top: 165, width: 720, height: 250, border: `2px solid ${color('purple')}`, borderRadius: '50%', transform: 'rotate(-28deg)', opacity: .4 }} />
    <div style={{ display: 'flex', flexDirection: 'column', position: 'relative', width: 830 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <img src={`data:image/png;base64,${logo.toString('base64')}`} width={88} height={88} alt="" />
        <span style={{ fontSize: 27 }}>IEEE NSUT presents</span>
      </div>
      <div style={{ fontSize: 140, lineHeight: 1.05, marginTop: 44, fontWeight: 700 }}>TechWeek ’27</div>
      <div style={{ fontSize: 61, color: color('gold'), marginTop: 8 }}>Space Odyssey</div>
      <div style={{ fontSize: 29, marginTop: 26 }}>The Galactic Expedition</div>
      <div style={{ fontSize: 24, marginTop: 'auto', color: color('muted') }}>2027 / NSUT, New Delhi</div>
    </div>
  </div>, { ...size, fonts: [{ name: 'Barlow', data: Uint8Array.from(font).buffer, weight: 700, style: 'normal' }] });
}
