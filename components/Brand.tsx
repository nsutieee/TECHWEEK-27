import Image from 'next/image';

export default function Brand({ preload = false, href = '#' }: { preload?: boolean; href?: string }) {
  return <a className="brand" href={href} aria-label="TechWeek 27 home">
    <Image className="brand-mark" src="/android-chrome-512x512.png" width={44} height={44} alt="" preload={preload} sizes="44px" />
    <span>TECHWEEK<span className="brand-year">’27</span><small>IEEE NSUT PRESENTS</small></span>
  </a>;
}
