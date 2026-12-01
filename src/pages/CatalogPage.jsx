import React from 'react';
import { API_BASE_URL, catalogUrl, readCatalogFilters } from '../config/app';
import { fetchEditions } from '../services/editions';
import { CatalogFirstSteps, CatalogHero, CatalogOrientation } from '../components/catalog/CatalogBanners';
import CatalogCareerPaths from '../components/catalog/CatalogCareerPaths';
import CatalogCourseCard from '../components/catalog/CatalogCourseCard';

const viewportQueries = [window.matchMedia('(min-width: 1280px)'), window.matchMedia('(min-width: 768px)')];
const initialCount = () => viewportQueries[0].matches ? 6 : viewportQueries[1].matches ? 4 : 3;
const subscribeToViewport = callback => {
  for (const query of viewportQueries) query.addEventListener('change', callback);
  return () => {
    for (const query of viewportQueries) query.removeEventListener('change', callback);
  };
};

export default function CatalogPage() {
  React.useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) {
      target.focus({ preventScroll: true });
      target.scrollIntoView();
    }
  }, []);

  return (
    <main className="academy-catalog-page" aria-labelledby="catalog-hero-title">
      <CatalogHero />
      <CatalogOrientation />
      <div className="academy-home-container catalog-columns">
        <CourseCatalog />
        <CatalogCareerPaths />
      </div>
      <CatalogFirstSteps />
    </main>
  );
}

function normalizeTaxonomy(tags) {
  if (!Array.isArray(tags)) return [];
  const areas = new Map();
  for (const tag of tags) {
    if (typeof tag?.slug !== 'string' || typeof tag.name !== 'string') continue;
    const value = tag.slug.trim().toLowerCase();
    const label = tag.name.trim();
    if (!value || !label || value === 'all') continue;
    const sort = tag.sort == null || tag.sort === '' ? Infinity : Number(tag.sort);
    areas.set(value, { value, label, sort: Number.isFinite(sort) ? sort : Infinity });
  }
  return [...areas.values()].sort((a, b) => (a.sort - b.sort) || a.label.localeCompare(b.label, 'it') || a.value.localeCompare(b.value));
}

// Legge esclusivamente tag effettivamente restituiti dall'API.
// Supporta stringhe, array e oggetti espansi da Directus.
function normalizeCourseTags(course) {
  const raw = course.tags ?? [];
  const values = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(',') : [];
  return [...new Set(values.flatMap(item => {
    if (typeof item === 'string') return [item];
    if (!item || typeof item !== 'object') return [];
    const tag = item.course_tags_id ?? item.tag_id ?? item.tag ?? item;
    if (typeof tag === 'string') return [tag];
    if (tag && typeof tag === 'object') return [tag.slug ?? tag.code ?? tag.name ?? ''];
    return [];
  }).map(value => String(value).trim().toLowerCase()).filter(Boolean))];
}

function normalizedCategory(category) {
  if (category === 'micro-course') return 'base';
  if (category === 'specialization') return 'professional';
  return category;
}

function CourseCatalog() {
  const limit = React.useSyncExternalStore(subscribeToViewport, initialCount);
  const [expanded, setExpanded] = React.useState(false);
  const grid = React.useRef(null);
  const [{ level: selectedLevel, area: selectedArea }, setFilters] = React.useState(readCatalogFilters);

  React.useEffect(() => {
    const restoreFilters = () => {
      setFilters(readCatalogFilters());
      setExpanded(false);
    };
    window.addEventListener('popstate', restoreFilters);
    return () => window.removeEventListener('popstate', restoreFilters);
  }, []);

  function updateFilters(area, level) {
    if (area === selectedArea && level === selectedLevel) return;
    window.history.pushState(null, '', catalogUrl(area, level) + window.location.hash);
    setExpanded(false);
    setFilters({ area, level });
  }

  function resetFilters(event) {
    event.currentTarget.closest('#corsi').querySelector('.catalog-filter-chip')?.focus();
    updateFilters('all', 'all');
  }

  const [publishedCourses, setPublishedCourses] = React.useState([]);
  const [catalogStatus, setCatalogStatus] = React.useState('loading');
  const [editionsBySlug, setEditionsBySlug] = React.useState({});
  const [courseAreas, setCourseAreas] = React.useState([]);
  const availableAreas = courseAreas.filter(area => publishedCourses.some(course => normalizeCourseTags(course).includes(area.value)));
  const filteredCourses = publishedCourses.filter(course => (selectedLevel === 'all' || normalizedCategory(course.category) === selectedLevel) && (selectedArea === 'all' || normalizeCourseTags(course).includes(selectedArea)));

  React.useEffect(() => {
    const controller = new AbortController();
    async function loadCatalog() {
      try {
        const response = await fetch(`${API_BASE_URL}/academy/courses`, { signal: controller.signal });
        if (!response.ok) throw new Error('Catalogo non disponibile');
        const payload = await response.json();
        if (!Array.isArray(payload.data)) throw new Error('Formato catalogo non valido');
        const validCourses = payload.data.filter(course => course && typeof course.slug === 'string' && typeof course.title === 'string');
        const taxonomy = Array.isArray(payload.meta?.tags)
          ? payload.meta.tags
          : validCourses.flatMap(course => Array.isArray(course.tags) ? course.tags : []);
        setCourseAreas(normalizeTaxonomy(taxonomy));
        setPublishedCourses(validCourses);
        setCatalogStatus('ready');
        // Un errore sul calendario di un corso non deve rendere indisponibile il catalogo.
        const results = await Promise.allSettled(validCourses.map(course => fetchEditions(course.slug, controller.signal)));
        if (!controller.signal.aborted) {
          const next = {};
          results.forEach((result, index) => {
            if (result.status === 'fulfilled') next[validCourses[index].slug] = result.value;
          });
          setEditionsBySlug(next);
        }
      } catch (error) {
        if (error.name !== 'AbortError') setCatalogStatus('error');
      }
    }
    loadCatalog();
    return () => controller.abort();
  }, []);

  const visibleCourses = expanded ? filteredCourses : filteredCourses.slice(0, limit);

  function showAllCourses() {
    setExpanded(true);
    requestAnimationFrame(() => grid.current?.children[limit]?.querySelector('a')?.focus());
  }

  return <section id="corsi" tabIndex={-1} className="catalog-results" aria-labelledby="courses-title">
    <p className="academy-home-eyebrow">Catalogo</p>
    <h2 id="courses-title">Esplora i nostri corsi.</h2>
    <p>Scegli l’ambito e la tipologia di percorso più adatti ai tuoi obiettivi professionali.</p>
    {catalogStatus === 'loading' && <p role="status">Caricamento dei corsi in corso…</p>}
    {catalogStatus === 'error' && <p role="alert">Il catalogo non è momentaneamente disponibile. Riprova più tardi.</p>}
    {catalogStatus === 'ready' && publishedCourses.length === 0 && <p>Al momento non ci sono corsi pubblicati.</p>}
    {catalogStatus === 'ready' && publishedCourses.length > 0 && <>
      <div className="catalog-filters" aria-label="Filtra i percorsi formativi">
        <div className="catalog-filter-group" role="group" aria-label="Tipologia del percorso">
          <span className="catalog-filter-label">Tipologia del percorso</span>
          <div className="catalog-filter-options">
            {[{value:'all',label:'Tutti'},{value:'base',label:'Base'},{value:'professional',label:'Professional'},{value:'master',label:'Master'}].map(item => <button key={item.value} type="button" className="catalog-filter-chip" aria-pressed={selectedLevel === item.value} onClick={() => updateFilters(selectedArea, item.value)}>{item.label}</button>)}
          </div>
        </div>
        <div className="catalog-filter-group" role="group" aria-label="Ambito formativo">
          <span className="catalog-filter-label">Ambito formativo</span>
          <div className="catalog-filter-options">
            {[{value:'all',label:'Tutti'}, ...courseAreas].map(item => <button key={item.value} type="button" className="catalog-filter-chip" aria-pressed={selectedArea === item.value} disabled={item.value !== 'all' && !availableAreas.some(area => area.value === item.value)} onClick={() => updateFilters(item.value, selectedLevel)}>{item.label}</button>)}
          </div>
        </div>
        <div className="catalog-filter-summary">
          <span className="catalog-result-count" role="status">Visualizzati {visibleCourses.length} di {filteredCourses.length} corsi</span>
          {(selectedLevel !== 'all' || selectedArea !== 'all') && <button type="button" className="catalog-reset" onClick={resetFilters}>Azzera filtri ×</button>}
        </div>
      </div>
      {filteredCourses.length === 0 && <p role="status">Nessun corso corrisponde ai filtri selezionati. <button type="button" className="catalog-reset" onClick={resetFilters}>Azzera filtri</button></p>}
      <div className="course-grid" id="catalog-course-grid" ref={grid}>
        {visibleCourses.map(course => (
          <CatalogCourseCard key={course.id ?? course.slug} course={course} editions={editionsBySlug[course.slug]} />
        ))}
      </div>
      {!expanded && filteredCourses.length > limit && (
        <button type="button" className="home-button home-button-outline catalog-show-all" aria-controls="catalog-course-grid" onClick={showAllCourses}>
          Mostra tutti i {filteredCourses.length} corsi
        </button>
      )}
    </>}
    <p className="course-disclaimer">Consulta la pagina di ciascun corso per conoscere programma, durata, prossime edizioni e modalità di partecipazione.</p>
  </section>;
}
