import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import type { Course } from '../../types';
import { formatPrice } from '../../utils/format';
import { CourseArt } from '../illustrations';
import { LevelBadge } from '../ui/Badges';
import { ButtonLink } from '../ui/Button';


const shapes = ['24px 24px 24px 24px', '32px 8px 32px 8px', '8px 32px 8px 32px', '28px 28px 8px 28px'];

export function CourseCard({ course, index = 0 }: { course: Course; index?: number }) {
  return (
    <article className="group flex flex-col overflow-hidden border border-navy/10 bg-cream-50 transition duration-300 hover:-translate-y-1 hover:shadow-lift" style={{ borderRadius: shapes[index % shapes.length] }}>
      <CourseArt course={course} className="h-36" />
      <div className="flex flex-1 flex-col p-5">
        <p className="eyebrow">{course.category}</p>
        <h3 className="mt-1 line-clamp-2 font-display text-xl font-semibold leading-snug">
          <Link to={`/courses/${course.id}`} className="hover:text-burgundy">
            {course.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-navy-600">{course.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <LevelBadge level={course.level} />
          <span className="inline-flex items-center gap-1 rounded-full bg-navy/5 px-2.5 py-1 text-xs font-semibold">
            <Clock className="h-3.5 w-3.5" aria-hidden /> {course.durationHours}h
          </span>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="font-display text-xl font-semibold text-burgundy">{formatPrice(course.price)}</span>
          <ButtonLink to={`/courses/${course.id}`} size="sm">
            View &amp; enroll <ArrowRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
