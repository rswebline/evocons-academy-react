import React from 'react';
import { ChevronRight } from 'lucide-react';
import { withUtm } from '../config/app';

export default function EditorialPageHero({ titleId, title, breadcrumb, image, principles, children }) {
  return (
    <section className="method-page-hero" aria-labelledby={titleId}>
      <div className="academy-home-container method-hero-content">
        <div className="method-hero-copy">
          <nav aria-label="Percorso di navigazione" className="method-breadcrumb">
            <ol>
              <li><a href={withUtm('/')}>Home</a></li>
              <li><ChevronRight size={15} aria-hidden="true" /><span aria-current="page">{breadcrumb}</span></li>
            </ol>
          </nav>
          <h1 id={titleId}>{title}</h1>
          {children}
          {principles && <p className="method-hero-principles">{principles}</p>}
        </div>
        <img src={image} alt="" className="method-hero-image" fetchPriority="high" />
      </div>
    </section>
  );
}
