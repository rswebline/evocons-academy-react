import React from 'react';
import { ArrowRight } from 'lucide-react';
import { withUtm } from '../../config/app';

export default function OrientationLink({ className }) {
  const label = <>Trova il tuo percorso <ArrowRight size={17} aria-hidden="true" /></>;

  return import.meta.env.DEV ? (
    <a className={className} href={withUtm('/orientamento/')}>{label}</a>
  ) : (
    <button className={className} type="button" disabled title="Orientamento in preparazione" aria-label="Trova il tuo percorso: orientamento in preparazione">
      {label}
    </button>
  );
}
