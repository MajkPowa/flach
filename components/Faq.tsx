import React from 'react';
import { Plus, ArrowUpRight } from 'lucide-react';
import { useSite } from '../services/site';

export const Faq: React.FC = () => {
  const { faq } = useSite();
  if (faq.length === 0) return null;
  return (
    <section className="faq-section section-space site-wrap" aria-labelledby="faq-title">
      <div>
        <p className="eyebrow">NEŽ SE DO TOHO PUSTÍME</p>
        <h2 id="faq-title">Dobré otázky.<br />Jasné odpovědi.</h2>
        <p>Každá koupelna je trochu jiná.<br />Na tu vaši se rádi podíváme společně.</p>
        <a className="text-link" href="#contact">Mám jiný dotaz <ArrowUpRight size={18} aria-hidden="true" /></a>
      </div>
      <div className="faq-list">
        {faq.map((item) => <details key={item.id}><summary>{item.question}<Plus size={20} aria-hidden="true" /></summary><p>{item.answer}</p></details>)}
      </div>
    </section>
  );
};
