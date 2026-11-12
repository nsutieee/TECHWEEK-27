'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X } from '@phosphor-icons/react';
import type { PublicPhoto } from '../lib/public-assets';

export default function ExpeditionGallery({ photos }: { photos: readonly PublicPhoto[] }) {
  const [selected, setSelected] = useState<PublicPhoto | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (selected && !element.open) element.showModal();
    else if (!selected && element.open) element.close();
  }, [selected]);

  return <section id="gallery" className="gallery-section section-wrap" aria-labelledby="gallery-heading" tabIndex={-1}>
    <div className="section-heading"><h2 id="gallery-heading">The people behind<br />the possibilities.</h2><div><p>Before the next expedition, a look at the moments that make TechWeek.</p><span className="supporting-label">Moments from the TechWeek archive</span></div></div>
    {photos.length > 0 ? <div className="gallery-grid">{photos.map((photo, index) => <figure key={photo.src}>
      <button className="gallery-photo" aria-label={`View photograph: ${photo.alt}`} onClick={() => setSelected(photo)}>
        <Image src={photo.src} width={photo.width} height={photo.height} sizes={index === 0 ? '(max-width: 700px) 90vw, 52vw' : '(max-width: 700px) 90vw, 35vw'} alt={photo.alt} />
        <span className="photo-open" aria-hidden="true"><ArrowUpRight size={24} /></span>
      </button>
      <figcaption><span>{photo.caption}</span>{photo.credit && <small>Photography: {photo.credit}</small>}</figcaption>
    </figure>)}</div> : <p>Archive photographs will appear here when available.</p>}
    <dialog ref={dialog} className="photo-dialog" aria-label="Event photograph" onCancel={() => setSelected(null)} onClose={() => setSelected(null)} onClick={event => { if (event.target === dialog.current) setSelected(null); }}>
      <button className="photo-close" aria-label="Close photograph" onClick={() => setSelected(null)}><X size={24} /></button>
      {selected && <><Image src={selected.src} width={selected.width} height={selected.height} sizes="90vw" alt={selected.alt} /><p>{selected.caption}{selected.credit && <span>Photography: {selected.credit}</span>}</p></>}
    </dialog>
  </section>;
}
