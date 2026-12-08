import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, Bell, Compass, Sprout, Telescope } from 'lucide-react';
import { useAsync } from '../../hooks/useAsync';
import { courseService } from '../../services/course.service';
import { getErrorMessage } from '../../utils/errors';
import { CourseCard } from '../../components/courses/CourseCard';
import { CategoryCard } from '../../components/courses/CategoryCard';
import { CourseCardSkeleton, EmptyState, ErrorState } from '../../components/ui/States';
import { ButtonLink } from '../../components/ui/Button';
import { Blob, CurvedArrow, Flower, HeroIllustration, OrganicDivider, Sparkle, Squiggle } from '../../components/illustrations';

export default function HomePage() {
  const { data, loading, error, reload } = useAsync(() => courseService.list(), []);
  const courses = data ?? [];
  const featured = courses.slice(0, 3);
  const counts = new Map<string, number>();
  courses.forEach((c) => counts.set(c.category, (counts.get(c.category) ?? 0) + 1));
  const categories = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);

  return (
    <>
      {}
      <section className="relative overflow-hidden">
        <Blob variant={1} className="pointer-events-none absolute -left-24 top-10 h-72 w-72 text-blush/40" />
        <Flower className="pointer-events-none absolute right-[6%] top-8 hidden h-10 w-10 animate-float text-burgundy md:block" />
        <div className="container-page grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div className="animate-fade-up">
            <p className="eyebrow flex items-center gap-2">
              <Sparkle className="h-4 w-4" /> Learn at your own pace
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-[3.4rem]">
              Curious minds,
              <br />
              <em className="text-burgundy">blooming</em> one course at a time.
            </h1>
            <Squiggle className="mt-3 h-4 w-32 text-burgundy" />
            <p className="mt-6 max-w-lg text-lg text-navy-700">
              Browse courses from our instructors, request your place in a click, and follow your enrollment from pending to confirmed — all in one calm, friendly corner of the internet.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to="/courses" size="lg">
                Explore courses <ArrowRight className="h-5 w-5" aria-hidden />
              </ButtonLink>
              <ButtonLink to="/register" variant="outline" size="lg">
                Create an account
              </ButtonLink>
            </div>
            <p className="mt-4 text-sm text-navy-600">No account needed to browse the catalog.</p>
          </div>
          <div className="relative mx-auto w-full max-w-md animate-fade-up [animation-delay:150ms] lg:max-w-none">
            <HeroIllustration className="w-full text-navy" />
          </div>
        </div>
        <OrganicDivider fill="#F7F3EE" />
      </section>

      {}
      <section className="bg-cream-100 pb-16 pt-6" aria-labelledby="featured-title">
        <div className="container-page">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Fresh from the catalog</p>
              <h2 id="featured-title" className="section-title mt-1">Featured courses</h2>
            </div>
            <Link to="/courses" className="hidden items-center gap-1 text-sm font-semibold text-burgundy hover:underline sm:inline-flex">
              See all courses <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => <CourseCardSkeleton key={i} />)}
            </div>
          ) : error ? (
            <ErrorState message={getErrorMessage(error)} onRetry={reload} />
          ) : featured.length === 0 ? (
            <EmptyState kind="books" title="No published courses yet" description="Courses appear here as soon as instructors publish them. Check back soon!" />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((c, i) => <CourseCard key={c.id} course={c} index={i} />)}
            </div>
          )}
        </div>
      </section>

      {}
      {categories.length > 0 && (
        <section className="bg-cream-100 pb-16" aria-labelledby="cats-title">
          <div className="container-page">
            <p className="eyebrow">Find your thing</p>
            <h2 id="cats-title" className="section-title mb-6 mt-1">Browse by category</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map(([name, count], i) => <CategoryCard key={name} name={name} count={count} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {}
      <section id="how" className="relative scroll-mt-20 bg-blush-50 py-16" aria-labelledby="how-title">
        <div className="container-page">
          <p className="eyebrow">Simple by design</p>
          <h2 id="how-title" className="section-title mt-1 max-w-xl">How EduBloom works</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { icon: Telescope, title: 'Find a course', text: 'Search by title or browse categories. Everything you see is published and ready.' },
              { icon: BookOpenCheck, title: 'Request your place', text: 'Create a free student account and enroll. Your enrollment starts as pending.' },
              { icon: Bell, title: 'Get confirmed', text: 'An administrator confirms enrollments, and you are notified when something changes.' },
            ].map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative border border-navy/10 bg-cream-50 p-6" style={{ borderRadius: i === 1 ? '8px 36px 8px 36px' : '36px 8px 36px 8px' }}>
                <span className="font-display text-5xl font-semibold italic text-burgundy/25">{i + 1}</span>
                <Icon className="mt-2 h-7 w-7 text-burgundy" aria-hidden />
                <h3 className="mt-3 text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-navy-600">{text}</p>
                {i < 2 && <CurvedArrow className="absolute -right-8 top-1/2 hidden h-10 w-14 -rotate-6 text-burgundy md:block" />}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {}
      <section id="about" className="scroll-mt-20 py-20" aria-labelledby="about-title">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">About EduBloom</p>
            <h2 id="about-title" className="section-title mt-1">A learning space with a little more <em className="text-burgundy">personality</em>.</h2>
            <p className="mt-4 text-navy-700">
              EduBloom brings instructors and learners together around well-described courses. We keep things honest and clear: you always see what a course covers, how long it takes, what level it is, and exactly where your enrollment stands.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                ['Clear course information', 'Level, duration and price are shown up front.'],
                ['Transparent enrollment status', 'Pending, confirmed or cancelled — never a mystery.'],
                ['Stay in the loop', 'Notifications when your enrollment is created or cancelled.'],
              ].map(([t, d]) => (
                <li key={t} className="flex gap-3">
                  <Sprout className="mt-0.5 h-5 w-5 shrink-0 text-leaf" aria-hidden />
                  <span><strong>{t}.</strong> <span className="text-navy-600">{d}</span></span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative mx-auto flex h-72 w-full max-w-sm items-center justify-center">
            <Blob variant={2} className="absolute inset-0 h-full w-full text-blush" />
            <div className="relative -rotate-3 rounded-3xl border-2 border-navy bg-cream-50 p-6 shadow-pop">
              <Compass className="h-8 w-8 text-burgundy" aria-hidden />
              <p className="mt-3 font-display text-2xl font-semibold italic">“Start where you are.”</p>
              <p className="mt-1 text-sm text-navy-600">Pick a course, take the first step.</p>
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="pb-4">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-burgundy px-6 py-14 text-center text-cream sm:px-12">
            <Blob variant={0} className="absolute -left-10 -top-10 h-48 w-48 text-cream/10" />
            <Blob variant={2} className="absolute -bottom-12 -right-8 h-56 w-56 text-cream/10" />
            <Sparkle className="absolute right-[14%] top-8 h-6 w-6 text-blush" />
            <h2 className="relative mx-auto max-w-xl font-display text-3xl font-semibold text-cream sm:text-4xl">Ready to grow something new?</h2>
            <p className="relative mx-auto mt-3 max-w-md text-cream/85">Create your free student account and enroll in your first course today.</p>
            <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink to="/register" variant="secondary" size="lg">Create an account</ButtonLink>
              <ButtonLink to="/courses" variant="ghost" size="lg" className="text-cream hover:bg-cream/10">Explore courses</ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
