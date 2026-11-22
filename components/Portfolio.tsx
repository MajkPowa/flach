import React, { useState } from 'react';
import { ArrowUpRight, ImageOff, ZoomIn } from 'lucide-react';
import { REFERENCES } from '../constants';
import type { Reference } from '../types';

type FeaturedReference = Reference & { restoredPhoto: NonNullable<Reference['restoredPhoto']> };
const featuredReferences = REFERENCES.filter(
  (reference): reference is FeaturedReference => Boolean(reference.restoredPhoto),
);
const previewWidths = [540, 1080, 1440];

function ReferenceCard({ reference, index }: { reference: FeaturedReference; index: number }) {
  const [failed, setFailed] = useState(false);
  const { basename, format } = reference.restoredPhoto;
  const base = `${import.meta.env.BASE_URL}media/realizace/${basename}`;
  const panorama = format === 'panorama';
  const sizes = panorama
    ? 'auto, (max-width: 700px) calc(100vw - 40px), (min-width: 1376px) 528px, 43vw'
    : 'auto, (max-width: 700px) calc(100vw - 40px), (min-width: 1376px) 352px, 29vw';

  return (
    <article className="reference-card">
      <a
        className={`reference-image${panorama ? ' reference-image--panorama' : ''}`}
        href={failed ? reference.imageUrl : `${base}.webp`}
        target="_blank"
        rel="noreferrer"
        title="Otevřít celou fotografii v novém okně"
      >
        {failed ? (
          <div className="reference-fallback">
            <ImageOff aria-hidden="true" />
            <span>Otevřít archivní fotografii</span>
          </div>
        ) : (
          <img
            src={`${base}-540.webp`}
            srcSet={previewWidths.map(width => `${base}-${width}.webp ${width}w`).join(', ')}
            sizes={sizes}
            alt={reference.description}
            width={540}
            height={panorama ? 300 : 450}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
          />
        )}
        <span className="reference-year" aria-hidden="true">{reference.year}</span>
        <span className="reference-zoom" aria-hidden="true"><ZoomIn size={17} /></span>
        <span className="sr-only">Otevřít celou fotografii z roku {reference.year} v novém okně.</span>
      </a>
      <a className="reference-archive" href={reference.link} target="_blank" rel="noreferrer">
        <div className="reference-info">
          <div>
            <span>REALIZACE / 0{index + 1}</span>
            <h3>Koupelny {reference.year}</h3>
          </div>
          <ArrowUpRight size={22} aria-hidden="true" />
        </div>
        <span className="reference-action">
          Otevřít původní fotogalerii<span className="sr-only"> v novém okně</span>
        </span>
      </a>
    </article>
  );
}

export const Portfolio: React.FC = () => (
  <section id="work" className="work-section section-space" aria-labelledby="work-title">
    <div className="site-wrap">
      <div className="section-heading">
        <div>
          <p className="eyebrow">ZA NÁMI JSOU KONKRÉTNÍ KOUPELNY</p>
          <h2 id="work-title">Každý prostor.<br />Jiný příběh.</h2>
        </div>
        <div className="section-aside">
          <p>Nahlédněte do archivu našich realizací.<br />Od prvních nápadů k hotovým koupelnám.</p>
          <a className="text-link" href="https://www.flach.cz/realizace-koupelen" target="_blank" rel="noreferrer">
            Všechny realizace na flach.cz <ArrowUpRight size={18} aria-hidden="true" />
            <span className="sr-only"> (nové okno)</span>
          </a>
        </div>
      </div>
      <div className="reference-grid">
        {featuredReferences.map((reference, index) => (
          <ReferenceCard key={reference.id} reference={reference} index={index} />
        ))}
      </div>
      <p className="archive-note">Fotografie z archivu FLACH. Galerie zachycují realizace v uvedených letech.</p>
    </div>
  </section>
);
