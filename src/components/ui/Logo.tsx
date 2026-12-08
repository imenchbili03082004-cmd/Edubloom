import { Link } from 'react-router-dom';

export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" stroke="#03254E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect width="64" height="64" rx="18" fill="#E5C2C0" stroke="none" />
      <path d="M10 38c8-4 16-3 22 2 6-5 14-6 22-2v12c-8-4-16-3-22 2-6-5-14-6-22-2z" fill="#F2EDE7" />
      <path d="M32 40V24" />
      <path d="M32 31c-7 0-10-5-9-10 6 0 9 5 9 10z" fill="#329F5B" />
      <path d="M32 25c6 0 10-4 10-10-6 0-10 4-10 10z" fill="#AC355E" stroke="#AC355E" />
    </svg>
  );
}

export function Logo({ light = false, to = '/' }: { light?: boolean; to?: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5" aria-label="EduBloom home">
      <LogoMark />
      <span className={`font-display text-2xl font-semibold tracking-tight ${light ? 'text-cream' : 'text-navy'}`}>
        Edu<em className={light ? 'text-blush' : 'text-burgundy'}>Bloom</em>
      </span>
    </Link>
  );
}
