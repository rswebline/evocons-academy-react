import React from 'react';

export default function JobFamiliesStatus({ status }) {
  if (status === 'loading') return <p role="status">Caricamento delle professioni…</p>;
  if (status === 'error') return <p role="alert">Le professioni non sono al momento disponibili.</p>;
  return <p role="status">Al momento non ci sono professioni da mostrare.</p>;
}
