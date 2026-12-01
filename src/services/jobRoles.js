import { useEffect, useState } from 'react';
import { API_BASE_URL } from '../config/app';

export function useJobRoles(resource) {
  const [result, setResult] = useState({ status: 'loading', data: [] });

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(`${API_BASE_URL}/academy/${resource}`, { signal: controller.signal });
        if (!response.ok) throw new Error('Dati delle professioni non disponibili');
        const { data } = await response.json();
        if (!Array.isArray(data)) throw new Error('Risposta delle professioni non valida');
        if (!controller.signal.aborted) setResult({ status: 'ready', data });
      } catch {
        if (!controller.signal.aborted) setResult({ status: 'error', data: [] });
      }
    }
    load();
    return () => controller.abort();
  }, [resource]);

  return result;
}
