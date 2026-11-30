import React from 'react';
import { LockKeyhole } from 'lucide-react';

export default function UnavailableHomeAction({ children }) {
  return (
    <button
      type="button"
      className="home-button home-button-primary"
      disabled
      title="In preparazione"
      aria-label={`${children} (in preparazione)`}
    >
      {children} <LockKeyhole size={17} aria-hidden="true" />
    </button>
  );
}
