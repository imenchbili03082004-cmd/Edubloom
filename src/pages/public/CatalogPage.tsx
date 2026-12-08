import { useSearchParams } from 'react-router-dom';
import { useAsync } from '../../hooks/useAsync';
import { courseService } from '../../services/course.service';
import { getErrorMessage } from '../../utils/errors';
import { CourseCard } from '../../components/courses/CourseCard';
import { CourseCardSkeleton, EmptyState, ErrorState } from '../../components/ui/States';
import { SearchBar } from '../../components/ui/Navigation';
import { Button } from '../../components/ui/Button';
import { Blob, Flower, Sparkle } from '../../components/illustrations';

export default function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q')?.trim() ?? '';
  const category = params.get('category')?.trim() ?? '';

  
  const all = useAsync(() => courseService.list(), []);
  const results = useAsync(() => (q ? courseService.search(q) : category ? courseService.byCategory(category) : courseService.list()), [q, category]);

  const categories = [...new Set((all.data ?? []).map((c) => c.category))].sort((a, b) => a.localeCompare(b));
  const courses = results.data ?? [];

  const setCategory = (c: string) => setParams(c ? { category: c } : {});
  const clear = () => setParams({});

  return (
    <>
      <section className="relative overflow-hidden border-b border-navy/10 bg-blush-50">
        <Blob variant={0} className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 text-blush/70" />
        <Flower className="pointer-events-none absolute bottom-6 right-[12%] hidden h-8 w-8 animate-float text-burgundy md:block" />
        <Sparkle className="pointer-events-none absolute left-[8%] top-8 hidden h-5 w-5 text-burgundy md:block" />
        <div className="container-page relative py-12">
          <p className="eyebrow">Course catalog</p>
          <h1 className="page-title mt-1 max-w-2xl">Find your next <em className="text-burgundy">favourite</em> course</h1>
          <p className="mt-3 max-w-xl text-navy-700">Search by title or pick a category. Only published courses are shown.</p>
          <div className="mt-6 max-w-2xl">
            <SearchBar initialValue={q} onSearch={(v) => (v ? setParams({ q: v }) : clear())} onClear={clear} />
          </div>
        </div>
      </section>

      <section className="container-page py-10">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
          <button onClick={clear} aria-pressed={!q && !category} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${!q && !category ? 'border-navy bg-navy text-cream' : 'border-navy/20 hover:bg-navy/5'}`}>
            All
          </button>
          {categories.map((c) => (
            <button key={c} onClick={() => setCategory(c)} aria-pressed={category.toLowerCase() === c.toLowerCase() && !q} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${category.toLowerCase() === c.toLowerCase() && !q ? 'border-burgundy bg-burgundy text-cream' : 'border-navy/20 hover:bg-navy/5'}`}>
              {c}
            </button>
          ))}
        </div>
        {(q || category) && (
          <p className="mt-4 text-sm text-navy-600" aria-live="polite">
            {q ? <>Showing title matches for “<strong>{q}</strong>”</> : <>Showing category “<strong>{category}</strong>”</>}
            {!results.loading && !results.error && <> — {courses.length} {courses.length === 1 ? 'course' : 'courses'}</>}
            {' · '}
            <button className="font-semibold text-burgundy underline-offset-2 hover:underline" onClick={clear}>Clear</button>
          </p>
        )}

        <div className="mt-8">
          {results.loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((i) => <CourseCardSkeleton key={i} />)}
            </div>
          ) : results.error ? (
            <ErrorState message={getErrorMessage(results.error)} onRetry={results.reload} />
          ) : courses.length === 0 ? (
            <EmptyState
              kind={q || category ? 'search' : 'books'}
              title={q || category ? 'No courses match that' : 'No published courses yet'}
              description={q || category ? 'Try a different title or category.' : 'Courses will appear here once instructors publish them.'}
              action={(q || category) && <Button onClick={clear}>Show all courses</Button>}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((c, i) => <CourseCard key={c.id} course={c} index={i} />)}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
