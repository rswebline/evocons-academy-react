import React from 'react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { withUtm } from '../../config/app';

export default function OrientationLink({ className }) {
  const label = 'Trova il tuo percorso';

  return import.meta.env.DEV ? (
    <a className={className} href={withUtm('/orientamento/')}>{label} <ArrowRight size={17} aria-hidden="true" /></a>
  ) : (
    <button className={className} type="button" disabled title="Orientamento in preparazione" aria-label={label + ' (in preparazione)'}>
      {label} <LockKeyhole size={17} aria-hidden="true" />
    </button>
  );
}
