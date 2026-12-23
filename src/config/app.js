import { ACADEMY_PRIVACY_NOTICE_VERSION } from './privacyNotice';

export const UTM_FIELDS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term'
];

export const UTM_MAX_LENGTHS = {
  utm_source: 100,
  utm_medium: 100,
  utm_campaign: 150,
  utm_content: 150,
  utm_term: 150
};

export function getUtmParameters() {
  const params = new URLSearchParams(window.location.search);
  const attribution = {};

  for (const field of UTM_FIELDS) {
    const value = params.get(field)?.trim();

    if (value && value.length <= UTM_MAX_LENGTHS[field]) {
      attribution[field] = value;
    }
  }

  return attribution;
}

export function withUtm(url) {
  const attribution = getUtmParameters();

  if (Object.keys(attribution).length === 0) {
    return url;
  }

  const target = new URL(url, window.location.origin);

  if (target.origin !== window.location.origin) {
    return url;
  }

  for (const [field, value] of Object.entries(attribution)) {
    target.searchParams.set(field, value);
  }

  return target.pathname + target.search + target.hash;
}

export const CAREER_PATH = '/sviluppo-professionale/';
export const METHOD_PATH = '/metodo/';
export const ORIENTATION_PATH = '/orientamento/';
export const ORIENTATION_API_URL = '/api/academy/orientation';
export const ORIENTATION_ENABLED = import.meta.env.DEV
  || import.meta.env.VITE_ACADEMY_ORIENTATION_ENABLED === 'true';

export const pathname = window.location.pathname.replace(/\/$/, '') || '/';
export const courseSlug = pathname.match(/^\/corsi\/([a-z0-9-]+)$/)?.[1] ?? null;
export const isCatalogPage = pathname === '/corsi';
export const isCoursePage = courseSlug !== null;
export const isInterestPage = pathname === '/manifestazione-interesse';
export const isPrivacyPage = pathname === '/privacy';
export const isCareerPage = pathname === CAREER_PATH.slice(0, -1);
export const isMethodPage = pathname === METHOD_PATH.slice(0, -1);
export const isOrientationPage = ORIENTATION_ENABLED && pathname === ORIENTATION_PATH.slice(0, -1);
export const careerUrl = withUtm(CAREER_PATH);
export const methodUrl = withUtm(METHOD_PATH);
export const orientationUrl = withUtm(ORIENTATION_PATH);

export const isGiftPage = pathname === "/gift-card";
export const assessmentPath = '/ai-literacy-assessment/';
export const isAssessmentPage = pathname === assessmentPath.slice(0, -1);
export const assessmentApi = '/api/academy/assessment';
const BUSINESS_PATH = '/aziende/';
const CONTACT_PATH = '/contatti/';
export const isBusinessPage = pathname === BUSINESS_PATH.slice(0, -1);
export const isContactPage = pathname === CONTACT_PATH.slice(0, -1);
export const businessUrl = withUtm(BUSINESS_PATH);
export const contactUrl = withUtm(CONTACT_PATH);
export const companyContactUrl = withUtm(CONTACT_PATH + '?tipo=azienda' +
  (courseSlug ? '&corso=' + encodeURIComponent(courseSlug) : ''));
export const linkedInUrl = 'https://it.linkedin.com/company/evocons';
export const isInnerPage = isBusinessPage || isContactPage || isAssessmentPage ||
  isGiftPage || isCatalogPage || isCoursePage || isInterestPage || isPrivacyPage || isCareerPage || isMethodPage || isOrientationPage;
export const interestUrl = courseSlug
  ? withUtm(`/manifestazione-interesse?corso=${encodeURIComponent(courseSlug)}`)
  : withUtm('/corsi/');
export const evoconsUrl = 'https://www.evocons.it/';

const evoconsUtmValues = {
  utm_source: new Set(['academy', 'evocons', 'google', 'bing', 'linkedin', 'facebook', 'instagram', 'youtube', 'newsletter']),
  utm_medium: new Set(['organic', 'social', 'paid_social', 'cpc', 'email', 'referral', 'display', 'direct']),
};

export function withEvoconsUtm(url) {
  if (url !== evoconsUrl) return url;

  const target = new URL(url);
  const attribution = getUtmParameters();
  for (const [field, allowed] of Object.entries(evoconsUtmValues)) {
    const value = attribution[field]?.toLowerCase();
    if (allowed.has(value)) target.searchParams.set(field, value);
  }
  return target.href;
}

const catalogLevels = new Set(['base', 'professional', 'master']);

export function catalogUrl(area = 'all', level = 'all') {
  const params = new URLSearchParams();
  if (area !== 'all') params.set('ambito', area);
  if (level !== 'all') params.set('tipologia', level);
  return withUtm(params.size ? `/corsi/?${params}` : '/corsi/');
}

export function readCatalogFilters() {
  const params = new URLSearchParams(window.location.search);
  const area = params.get('ambito')?.trim().toLowerCase();
  const level = params.get('tipologia')?.trim().toLowerCase();
  return {
    area: area || 'all',
    level: catalogLevels.has(level) ? level : 'all',
  };
}

export const ENROLLMENT_ENABLED = import.meta.env.VITE_ACADEMY_ENROLLMENT_ENABLED === 'true';
export const API_BASE_URL = (import.meta.env.VITE_ACADEMY_API_BASE_URL || '').replace(/\/$/, '');
export const PRIVACY_URL = import.meta.env.VITE_ACADEMY_PRIVACY_URL || '';
export const PRIVACY_VERSION = import.meta.env.VITE_ACADEMY_PRIVACY_VERSION === ACADEMY_PRIVACY_NOTICE_VERSION
  ? ACADEMY_PRIVACY_NOTICE_VERSION
  : '';

export const COURSE_CATEGORY_LABELS = {
  base: 'CORSO BASE',
  professional: 'PROFESSIONAL',
  master: 'MASTER',
  'micro-course': 'CORSO BASE', // Compatibilità durante l'aggiornamento Directus
  specialization: 'PROFESSIONAL' // Compatibilità durante l'aggiornamento Directus
};

export const PROMOTIONS_URL = API_BASE_URL + '/academy/promotions';
