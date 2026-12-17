import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Gift, X } from 'lucide-react';
import { catalogUrl, PROMOTIONS_URL, withUtm } from '../config/app';

// Use server time for scheduling, including when a suspended tab resumes.
function usePromotions() {
  const [data, setData] = useState();
  useEffect(() => {
    let timer, request;
    async function refresh() {
      clearTimeout(timer);
      request?.abort();
      request = new AbortController();
      const current = request;
      const { signal } = current;
      const timeout = setTimeout(() => current.abort(), 8000);
      const started = Date.now();
      let delay = 60000;
      try {
        const response = await fetch(PROMOTIONS_URL, { signal, cache: 'no-store' });
        if (!response.ok) throw new Error();
        const { data } = await response.json();
        if (!Number.isFinite(data?.now) || signal.aborted) throw new Error();
        const elapsed = Date.now() - started;
        const now = data.now + elapsed;
        for (const boundary of [data.nextStart, data.campaign?.end, data.evergreen?.end]) {
          if (boundary != null) delay = Math.min(delay, Math.max(250, boundary - now));
        }
        setData({
          campaign: data.campaign?.end > now ? data.campaign : null,
          evergreen: data.evergreen?.end && data.evergreen.end <= now ? null : data.evergreen,
          now, received: Date.now()
        });
      } catch {
        if (current === request) setData(null);
      } finally {
        clearTimeout(timeout);
      }
      if (current === request) timer = setTimeout(refresh, delay);
    }
    function resume() {
      if (!document.hidden) refresh();
    }
    refresh();
    document.addEventListener('visibilitychange', resume);
    return () => {
      request.abort();
      request = null;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', resume);
    };
  }, []);

  // Expire locally even if the next request stalls.
  useEffect(() => {
    if (!data) return;
    const ends = [data.campaign?.end, data.evergreen?.end].filter(Boolean);
    if (!ends.length) return;
    const delay = Math.min(...ends) - data.now - (Date.now() - data.received);
    if (delay > 2147483647) return;
    const timer = setTimeout(() => {
      const now = Math.max(Math.min(...ends), data.now + Date.now() - data.received);
      setData(current => current !== data ? current : {
        ...data,
        campaign: data.campaign?.end > now ? data.campaign : null,
        evergreen: data.evergreen?.end && data.evergreen.end <= now ? null : data.evergreen
      });
    }, delay);
    return () => clearTimeout(timer);
  }, [data]);
  return data;
}

export function PromotionBar() {
  const data = usePromotions();
  const bar = data?.campaign || data?.evergreen;
  const [past, setPast] = useState(false);
  const [closed, close] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const target = document.querySelector('.academy-hero-actions a');
    if (!target) return;
    const update = () => setPast(target.getBoundingClientRect().bottom <= 0);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  const visible = Boolean(past && bar && !closed);
  useEffect(() => {
    if (!visible) return;
    const root = document.documentElement.style;
    const observer = new ResizeObserver(() => {
      if (ref.current) root.setProperty('--promo-height', ref.current.offsetHeight + 'px');
    });
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      root.removeProperty('--promo-height');
    };
  }, [visible]);
  if (!visible) return null;
  return (
    <aside ref={ref} className={'promo ' + bar.theme} aria-label="In evidenza">
      <div><strong>{bar.title}</strong><span>{bar.description}</span></div>
      <a className="conversion" href={withUtm(bar.destination)}>{bar.label} <ArrowRight size={18} aria-hidden /></a>
      <button type="button" aria-label="Chiudi barra" onClick={() => close(true)}><X aria-hidden /></button>
    </aside>
  );
}

export function GiftPage() {
  const data = usePromotions();
  useEffect(() => {
    document.title = 'Gift Card | EvoCons Academy';
    document.querySelector('link[rel="canonical"]')?.remove();
    document.querySelector('meta[name="robots"]')?.setAttribute('content', 'noindex,follow');
  }, []);
  const campaign = data?.campaign;
  if (!campaign) return (
    <main className="container section">
      <h1>{data === undefined ? 'Caricamento…' : 'Gift Card al momento non disponibile'}</h1>
      <a className="button button-outline" href={catalogUrl()}>Esplora i corsi</a>
    </main>
  );
  return (
    <main className="gift">
      <section>
        <div>
          <p className="academy-home-eyebrow">EvoCons Academy · Gift Card</p>
          <h1>Questo Natale, regala futuro.</h1>
          <p>Regala nuove competenze e opportunità professionali con una Gift Card EvoCons Academy, a partire da 25 €.</p>
          {campaign.payment ? <>
            <a className="conversion" href={campaign.payment} referrerPolicy="no-referrer">Scegli il taglio su PayPal <ArrowRight aria-hidden /></a>
            <small>Al rientro da PayPal, il pagamento resta soggetto a verifica manuale.</small>
          </> : <strong>Acquisto al momento non disponibile.</strong>}
        </div>
        <div className="gift-card">
          <Gift size={54} strokeWidth={1.4} aria-hidden />
          <strong>Gift Card</strong>
          <span>25 € · 50 € · 100 € · 250 € · 500 €</span>
        </div>
      </section>
      <section>
        <div><h2>Come la ricevi</h2>
          <p>Emettiamo la Gift Card digitale con codice univoco entro un giorno lavorativo dalla conferma del pagamento. È trasferibile e vale 12 mesi dall’emissione.</p>
        </div>
        <div><h2>Come puoi usarla</h2>
          <p>Vale per tutti i corsi EvoCons Academy. Puoi usarla in più occasioni e conservare il credito residuo fino alla scadenza originaria.</p>
          <p>Puoi integrare il pagamento e cumulare la carta con altri buoni e promozioni. Non è convertibile in denaro, fatti salvi i diritti di legge.</p>
          <a href={catalogUrl()}>Esplora i corsi →</a>
        </div>
      </section>
    </main>
  );
}
