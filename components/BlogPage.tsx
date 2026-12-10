import React from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { formatDate, siteImage, useSite } from '../services/site';
import type { SiteArticle } from '../services/site';

/** Text článku z CRM: odstavce oddělené prázdným řádkem, řádek „## …“ je mezititulek. */
function ArticleBody({ body }: { body: string }) {
  const blocks = body.replace(/\r/g, '').split(/\n{2,}/).map((block) => block.trim()).filter(Boolean);
  return <>{blocks.map((block, index) => (block.startsWith('## ')
    ? <h2 key={index}>{block.slice(3)}</h2>
    : <p key={index}>{block.split('\n').map((line, at) => <React.Fragment key={at}>{at > 0 && <br />}{line}</React.Fragment>)}</p>))}</>;
}

function Article({ article }: { article: SiteArticle }) {
  const image = siteImage(article.image);
  return (
    <article className="article site-wrap section-space">
      <a href="#blog" className="text-link"><ArrowLeft size={16} aria-hidden="true" /> Zpět do poradny</a>
      <p className="eyebrow">{[article.category, formatDate(article.date)].filter(Boolean).join(' · ')}</p>
      <h1>{article.title}</h1>
      {article.excerpt && <p className="article-lead">{article.excerpt}</p>}
      {image && <img className="article-image" src={image.src} srcSet={image.srcSet} sizes={image.srcSet ? '(max-width: 800px) 100vw, 760px' : undefined} alt="" />}
      <div className="article-body"><ArticleBody body={article.body} /></div>
      <a className="button button-red" href="#contact">Poradit se o svém záměru <ArrowUpRight size={17} aria-hidden="true" /></a>
    </article>
  );
}

/** Poradna: články spravuje FLACH v CRM (Web → Poradna). `articleId` otevře jeden článek. */
export const BlogPage: React.FC<{ articleId?: string }> = ({ articleId }) => {
  const { articles } = useSite();
  const article = articleId ? articles.find((item) => item.id === articleId) : undefined;
  if (article) return <Article article={article} />;
  return (
    <section className="site-wrap section-space" aria-labelledby="blog-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">PORADNA</p>
          <h1 id="blog-title" className="blog-title">Rady z praxe.<br />Bez zbytečných slov.</h1>
        </div>
        <div className="section-aside"><p>Zkušenosti z koupelen, staveb a instalací,<br />které se hodí vědět předem.</p></div>
      </div>
      {articles.length === 0 ? (
        <div className="blog-empty">
          <p>První články právě připravujeme. Máte konkrétní otázku? Rádi vám odpovíme osobně.</p>
          <a className="button button-red" href="#contact">Zeptat se <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
      ) : (
        <div className="blog-grid">
          {articles.map((item) => {
            const image = siteImage(item.image);
            return (
              <a key={item.id} className="blog-card" href={`#blog/${item.id}`}>
                {image && <img src={image.src} srcSet={image.srcSet} sizes={image.srcSet ? '(max-width: 700px) 100vw, 400px' : undefined} alt="" loading="lazy" decoding="async" />}
                <span className="blog-card-meta">{[item.category, formatDate(item.date)].filter(Boolean).join(' · ')}</span>
                <h2>{item.title}</h2>
                {item.excerpt && <p>{item.excerpt}</p>}
                <span className="text-link">Číst článek <ArrowUpRight size={16} aria-hidden="true" /></span>
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
};
