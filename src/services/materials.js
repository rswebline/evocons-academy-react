import { getUtmParameters } from '../config/app';
import { ACADEMY_PRIVACY_NOTICE_VERSION } from '../config/privacyNotice';

export const MATERIALS_API = '/api/academy/materials';
export const MATERIALS_ENABLED = import.meta.env.VITE_ACADEMY_MATERIALS_ENABLED === 'true';

const safePreview = /^\/api\/academy\/materials\/previews\/[a-z0-9-]+\/webp$/;
const metricEvents = new Set(['brochure_cta_click', 'brochure_popup_open']);

export async function fetchBrochure(slug, { signal, cache } = {}) {
  const response = await fetch(`${MATERIALS_API}/by-course/${encodeURIComponent(slug)}`, { signal, cache });
  if (!response.ok) return null;
  const brochure = await response.json();
  if (brochure.kind !== 'brochure' || brochure.course_slug !== slug ||
      !safePreview.test(brochure.preview_url) || !brochure.material_key ||
      !brochure.title || !brochure.version || brochure.privacy_notice_version !== ACADEMY_PRIVACY_NOTICE_VERSION ||
      !brochure.marketing_notice_version || !/^\/privacy\/?$/.test(brochure.privacy_notice_url)) {
    return null;
  }
  return brochure;
}

export function brochureAttribution() {
  return getUtmParameters();
}

export function trackBrochure(event, brochure) {
  if (!metricEvents.has(event)) return;
  const material = {
    material_key: brochure.material_key,
    version: brochure.version,
  };

  void fetch(`${MATERIALS_API}/funnel`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, ...material, utm: brochureAttribution() }),
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    keepalive: true,
  }).catch(() => {});

  // The existing tracker is provisioned separately after its configuration is verified.
  // Never send page query strings, referrers, free-form UTMs or contact data to Umami.
  if (import.meta.env.VITE_ACADEMY_UMAMI_MATERIALS_ENABLED !== 'true') return;
  const tracker = window.umami;
  if (typeof tracker?.track !== 'function') return;
  try {
    Promise.resolve(tracker.track(({ website, hostname }) => ({
      website, hostname, name: event,
      url: `/corsi/${brochure.course_slug}/`,
      data: material,
    }))).catch(() => {});
  } catch {
    // Metrics are optional and must not interrupt the request.
  }
}
