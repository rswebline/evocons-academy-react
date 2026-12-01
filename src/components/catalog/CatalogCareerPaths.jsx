import React from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { COURSE_CATEGORY_LABELS, withUtm } from '../../config/app';
import { useJobRoles } from '../../services/jobRoles';
import { courseDurationLabel } from '../../services/courseDisplay';
import JobFamiliesStatus from './JobFamiliesStatus';
import { jobFamilyVisual } from './jobFamilyVisuals';

function CourseLinks({ title, courses }) {
  if (courses.length === 0) return null;
  return (
    <>
      <h5>{title}</h5>
      <ul className="catalog-role-courses" role="list">
        {courses.map(course => (
          <li key={course.id}>
            <a href={withUtm(`/corsi/${encodeURIComponent(course.slug)}/`)}>
              <span>
                {course.title}
                <small>{COURSE_CATEGORY_LABELS[course.category] || 'CORSO'} · {courseDurationLabel(course.duration_hours)}</small>
              </span>
              <ChevronRight size={16} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function CatalogCareerPaths() {
  const { status, data: roles } = useJobRoles('job-roles');
  const families = new Map();
  for (const role of roles) {
    if (!families.has(role.family.id)) families.set(role.family.id, { ...role.family, roles: [] });
    families.get(role.family.id).roles.push(role);
  }

  return (
    <section className="catalog-career-paths" id="capire-i-percorsi" tabIndex={-1} aria-labelledby="catalog-career-title">
      <p className="academy-home-eyebrow">Capire i percorsi</p>
      <h2 id="catalog-career-title">Dalle professioni alle competenze.</h2>
      <p>Scopri cosa fanno i professionisti del digitale e quali corsi possono aiutarti a sviluppare le loro competenze.</p>
      {families.size === 0 ? <JobFamiliesStatus status={status} /> : (
        <div className="catalog-family-list">
          {[...families.values()].map(({ id, code, name, roles: familyRoles }) => {
            const { theme, Icon } = jobFamilyVisual(code);
            return (
              <details key={id} id={`catalog-family-${id}`} className={`catalog-family catalog-family--${theme}`}>
                <summary><Icon aria-hidden="true" /><span>{name}<small>{familyRoles.length} {familyRoles.length === 1 ? 'professione' : 'professioni'}</small></span><ChevronDown size={18} aria-hidden="true" /></summary>
                <div className="catalog-role-list">
                  {familyRoles.map(role => (
                    <details key={role.id} id={`catalog-role-${role.id}`} className="catalog-role">
                      <summary><span>{role.name}</span><ChevronDown size={17} aria-hidden="true" /></summary>
                      <div className="catalog-role-content">
                        <p>{role.description}</p>
                        <dl>
                          <dt>Attività</dt><dd>{role.activities}</dd>
                          <dt>Esempio in azienda</dt><dd>{role.business_example}</dd>
                        </dl>
                        <CourseLinks title="Corsi direttamente associati" courses={role.direct_courses} />
                        <CourseLinks title="Corsi complementari" courses={role.complementary_courses} />
                      </div>
                    </details>
                  ))}
                </div>
              </details>
            );
          })}
        </div>
      )}
    </section>
  );
}
