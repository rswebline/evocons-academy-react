import React from 'react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { ORIENTATION_ENABLED, orientationUrl } from '../../config/app';

export default function OrientationLink({ className }) {
  const label = 'Trova il tuo percorso';

  return ORIENTATION_ENABLED ? (
    <a className={className.includes('home-button-outline') ? className : className + ' conversion'} href={orientationUrl}>{label} <ArrowRight size={17} aria-hidden="true" /></a>
  ) : (
    <button className={className} type="button" disabled title="Orientamento in preparazione" aria-label={label + ' (in preparazione)'}>
      {label} <LockKeyhole size={17} aria-hidden="true" />
    </button>
  );
}
