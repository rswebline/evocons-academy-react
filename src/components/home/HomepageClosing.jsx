import React from 'react';
import { MessageCircle } from 'lucide-react';
import { contactUrl, withEvoconsUtm } from '../../config/app';
import OrientationLink from './OrientationLink';

export default function HomepageClosing() {
  return (
    <section className="academy-home-closing" aria-labelledby="academy-home-closing-title">
      <div className="academy-home-container">
        <h2 className="academy-pathways-title" id="academy-home-closing-title">Pronto a costruire il tuo prossimo passo?</h2>
        <p>Scopri il percorso più adatto a te e trasforma le tue competenze in opportunità reali.</p>
        <div className="academy-home-closing-actions">
          <OrientationLink className="home-button home-button-primary academy-home-closing-orientation" />
          <a className="home-button academy-home-closing-contact" href={withEvoconsUtm(contactUrl)} referrerPolicy="no-referrer">
            <MessageCircle size={17} aria-hidden="true" /> Parla con noi
          </a>
        </div>
      </div>
    </section>
  );
}
