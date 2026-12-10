import React, { useState } from 'react';
import { ArrowUpRight, ImageOff, ZoomIn } from 'lucide-react';
import { siteImage, useSite } from '../services/site';
import type { SiteReference } from '../services/site';

function ReferenceCard({ reference, index }: { reference: SiteReference; index: number }) {
  const [failed, setFailed] = useState(false);
  const image = siteImage(reference.image);
  const panorama = reference.format === 'panorama';
  const sizes = panorama
    ? 'auto, (max-width: 700px) calc(100vw - 40px), (min-width: 1376px) 528px, 43vw'
    : 'auto, (max-width: 700px) calc(100vw - 40px), (min-width: 1376px) 352px, 29vw';
  const info = (
    <div className="reference-info">
      <div>
        <span>REALIZACE / {String(index + 1).padStart(2, '0')}</span>
        <h3>{reference.title}</h3>
      </div>
      {reference.link && <ArrowUpRight size={22} aria-hidden="true" />}
    </div>
  );

  return (
    <article className="reference-card">
      {image && !failed ? (
        <a
          className={`reference-image${panorama ? ' reference-image--panorama' : ''}`}
          href={image.full}
          target="_blank"
          rel="noreferrer"
          title="Otevřít celou fotografii v novém okně"
        >
          <img
            src={image.src}
            srcSet={image.srcSet}
            sizes={image.srcSet ? sizes : undefined}
            alt={reference.description || reference.title}
            width={540}
            height={panorama ? 300 : 450}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
          />
          {reference.year && <span className="reference-year" aria-hidden="true">{reference.year}</span>}
          <span className="reference-zoom" aria-hidden="true"><ZoomIn size={17} /></span>
          <span className="sr-only">Otevřít celou fotografii v novém okně.</span>
        </a>
      ) : (
        <div className={`reference-image${panorama ? ' reference-image--panorama' : ''}`} style={{ cursor: 'default' }}>
          <div className="reference-fallback">
            <ImageOff aria-hidden="true" />
            <span>Fotografii připravujeme</span>
          </div>
        </div>
      )}
      {reference.link ? (
        <a className="reference-archive" href={reference.link} target="_blank" rel="noreferrer">
          {info}
          <span className="reference-action">
            Otevřít fotogalerii<span className="sr-only"> v novém okně</span>
          </span>
        </a>
      ) : (
        <div className="reference-archive">
          {info}
          {reference.description && <span className="reference-action">{reference.description}</span>}
        </div>
      )}
    </article>
  );
}

/** `limit`: kolik realizací ukázat (úvodní stránka tři, stránka Reference všechny). */
export const Portfolio: React.FC<{ limit?: number }> = ({ limit }) => {
  const { references } = useSite();
  const shown = limit ? references.slice(0, limit) : references;
  if (shown.length === 0) return null;
  return (
    <section id="work" className="work-section section-space" aria-labelledby="work-title">
      <div className="site-wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ZA NÁMI JSOU KONKRÉTNÍ KOUPELNY</p>
            <h2 id="work-title">Každý prostor.<br />Jiný příběh.</h2>
          </div>
          <div className="section-aside">
            <p>Nahlédněte do archivu našich realizací.<br />Od prvních nápadů k hotovým koupelnám.</p>
            {limit && references.length > limit ? (
              <a className="text-link" href="#portfolio">Všechny realizace <ArrowUpRight size={18} aria-hidden="true" /></a>
            ) : (
              <a className="text-link" href="https://www.flach.cz/realizace-koupelen" target="_blank" rel="noreferrer">
                Všechny realizace na flach.cz <ArrowUpRight size={18} aria-hidden="true" />
                <span className="sr-only"> (nové okno)</span>
              </a>
            )}
          </div>
        </div>
        <div className={`reference-grid${shown.length !== 3 ? ' reference-grid--all' : ''}`}>
          {shown.map((reference, index) => (
            <ReferenceCard key={reference.id} reference={reference} index={index} />
          ))}
        </div>
        <p className="archive-note">Fotografie z archivu FLACH. Galerie zachycují realizace v uvedených letech.</p>
      </div>
    </section>
  );
};
