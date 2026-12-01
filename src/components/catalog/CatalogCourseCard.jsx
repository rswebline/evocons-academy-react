import React from 'react';
import { ArrowRight, CalendarDays, Clock3, MonitorPlay } from 'lucide-react';
import { API_BASE_URL, COURSE_CATEGORY_LABELS, withUtm } from '../../config/app';
import { courseDurationLabel } from '../../services/courseDisplay';
import { formatEditionDate } from '../../services/editions';

const defaultImage = 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=960&q=85';
const fallbackImages = {
  'ai-automation-specialist': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=960&q=85',
  'ai-engineering': 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=960&q=85'
};
const deliveryLabels = {
  online_live: 'Online in diretta',
  in_person: 'In presenza',
  hybrid: 'Modalità ibrida'
};

export default function CatalogCourseCard({ course, editions = [] }) {
  const slug = encodeURIComponent(course.slug);
  const fallbackImage = Object.hasOwn(fallbackImages, course.slug) ? fallbackImages[course.slug] : defaultImage;
  const image = course.image ? `${API_BASE_URL}/academy/courses/${slug}/image` : fallbackImage;
  const professional = ['professional', 'specialization'].includes(course.category);
  const kindClass = professional ? 'course-kind-professional' : course.category === 'master' ? 'course-kind-master' : '';
  return (
    <article className="course-card">
      <a className="catalog-course-link" href={withUtm(`/corsi/${slug}/`)} aria-labelledby={`catalog-course-${slug}`}>
        <div className="course-art">
          <img className="course-art-image" src={image} alt="" loading="lazy" decoding="async" onError={event => {
            if (event.currentTarget.src !== fallbackImage) event.currentTarget.src = fallbackImage;
          }} />
        </div>
        <div className="course-body">
          <div className="catalog-card-intro">
            <span className={`course-kind ${kindClass}`}>{COURSE_CATEGORY_LABELS[course.category] || 'CORSO'}</span>
            <h3 id={`catalog-course-${slug}`}>{course.title}</h3>
            {course.description && <p className="catalog-card-description">{course.description}</p>}
          </div>
          <div className="course-meta">
            <div className="catalog-card-meta-details">
              <span><Clock3 size={15} aria-hidden="true" />{courseDurationLabel(course.duration_hours)}</span>
              <span><MonitorPlay size={15} aria-hidden="true" />{deliveryLabels[course.delivery_mode] || 'Modalità da confermare'}</span>
            </div>
            <ArrowRight className="catalog-card-arrow" size={17} aria-hidden="true" />
          </div>
          {editions.length > 0 && <div className="course-edition-dates"><strong>Prossime edizioni</strong>{editions.map(edition => (
            <span key={edition.id || edition.edition_code}><CalendarDays size={15} aria-hidden="true" />{formatEditionDate(edition.start_date)}</span>
          ))}</div>}
        </div>
      </a>
    </article>
  );
}
