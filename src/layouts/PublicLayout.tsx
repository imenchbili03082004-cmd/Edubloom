import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { BookOpen, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Logo, LogoMark } from '../components/ui/Logo';
import { ButtonLink } from '../components/ui/Button';
import { DropdownMenu } from '../components/ui/Navigation';
import { DEMO_MODE } from '../services/api';
import { homePathFor, initials } from '../utils/format';
import { Flower, Squiggle } from '../components/illustrations';

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export function DemoBanner() {
  if (!DEMO_MODE) return null;
  return (
    <div className="bg-navy px-4 py-1.5 text-center text-xs text-cream" role="note">
      <strong>Demo mode</strong> — you are using mock data, not the real backend. Data resets when you reload.
    </div>
  );
}

function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname, location.hash]);
  const link = ({ isActive }: { isActive: boolean }) => `rounded-full px-3 py-2 text-sm font-semibold transition hover:bg-navy/5 ${isActive ? 'text-burgundy' : ''}`;
  return (
    <header className="sticky top-0 z-40 border-b border-navy/10 bg-cream/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <NavLink to="/courses" className={link}>
            Explore courses
          </NavLink>
          <Link to="/#how" className="rounded-full px-3 py-2 text-sm font-semibold hover:bg-navy/5">
            How it works
          </Link>
          <Link to="/#about" className="rounded-full px-3 py-2 text-sm font-semibold hover:bg-navy/5">
            About
          </Link>
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <ButtonLink to={homePathFor(user.role)} variant="secondary" size="sm">
                My dashboard
              </ButtonLink>
              <DropdownMenu
                trigger={<span className="flex h-8 w-8 items-center justify-center rounded-full bg-burgundy text-xs font-bold text-cream">{initials(user.fullName)}</span>}
                items={[{ label: 'Dashboard', to: homePathFor(user.role), icon: BookOpen }, { label: 'Sign out', onClick: logout, icon: LogOut, danger: true }]}
              />
            </>
          ) : (
            <>
              <ButtonLink to="/login" variant="ghost" size="sm">
                Sign in
              </ButtonLink>
              <ButtonLink to="/register" size="sm">
                Get started
              </ButtonLink>
            </>
          )}
        </div>
        <button className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-navy/5 md:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div id="mobile-menu" className="border-t border-navy/10 bg-cream md:hidden">
          <nav className="container-page flex flex-col gap-1 py-3" aria-label="Mobile">
            <Link to="/courses" className="rounded-xl px-3 py-3 font-semibold hover:bg-navy/5">
              Explore courses
            </Link>
            <Link to="/#how" className="rounded-xl px-3 py-3 font-semibold hover:bg-navy/5">
              How it works
            </Link>
            <Link to="/#about" className="rounded-xl px-3 py-3 font-semibold hover:bg-navy/5">
              About
            </Link>
            <div className="mt-2 flex flex-col gap-2 border-t border-navy/10 pt-3">
              {user ? (
                <>
                  <ButtonLink to={homePathFor(user.role)} variant="secondary">
                    My dashboard
                  </ButtonLink>
                  <button onClick={logout} className="rounded-full px-3 py-3 text-center font-semibold text-burgundy-700 hover:bg-navy/5">
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <ButtonLink to="/login" variant="outline">
                    Sign in
                  </ButtonLink>
                  <ButtonLink to="/register">Get started</ButtonLink>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="relative mt-24 bg-navy text-cream">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm text-cream/75">Courses that help curious minds bloom — browse, enroll and keep track in one calm place.</p>
          <Squiggle className="mt-5 h-4 w-20 text-blush" />
        </div>
        <nav aria-label="Explore">
          <h2 className="font-display text-lg text-cream">Explore</h2>
          <ul className="mt-3 space-y-2 text-sm text-cream/80">
            <li><Link className="hover:text-blush" to="/courses">Course catalog</Link></li>
            <li><Link className="hover:text-blush" to="/#how">How it works</Link></li>
            <li><Link className="hover:text-blush" to="/#about">About EduBloom</Link></li>
          </ul>
        </nav>
        <nav aria-label="Account">
          <h2 className="font-display text-lg text-cream">Account</h2>
          <ul className="mt-3 space-y-2 text-sm text-cream/80">
            <li><Link className="hover:text-blush" to="/login">Sign in</Link></li>
            <li><Link className="hover:text-blush" to="/register">Create an account</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-cream/15 py-5">
        <div className="container-page flex items-center justify-between gap-3 text-xs text-cream/60">
          <span>© {new Date().getFullYear()} EduBloom</span>
          <Flower className="h-5 w-5 text-blush" />
        </div>
      </div>
    </footer>
  );
}

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <DemoBanner />
      <ScrollManager />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-burgundy focus:px-4 focus:py-2 focus:text-cream">
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="route-fade flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export { LogoMark };
