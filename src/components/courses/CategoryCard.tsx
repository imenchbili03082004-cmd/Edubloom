import { Link } from 'react-router-dom';
import { BookMotif, BulbMotif, CapMotif, PencilMotif, PlantMotif } from '../illustrations';

const motifs = [BookMotif, BulbMotif, PlantMotif, PencilMotif, CapMotif];
const bgs = ['bg-blush-100', 'bg-leaf-50', 'bg-cream-300', 'bg-blush-50'];

export function CategoryCard({ name, count, index }: { name: string; count?: number; index: number }) {
  const Motif = motifs[index % motifs.length];
  return (
    <Link
      to={`/courses?category=${encodeURIComponent(name)}`}
      className={`group relative flex items-center gap-4 overflow-hidden border border-navy/10 p-4 transition hover:-translate-y-0.5 hover:shadow-soft ${bgs[index % bgs.length]}`}
      style={{ borderRadius: index % 2 ? '28px 8px 28px 8px' : '8px 28px 8px 28px' }}
    >
      <Motif className="h-14 w-14 shrink-0 text-navy transition group-hover:rotate-3" />
      <div className="min-w-0">
        <h3 className="truncate font-display text-lg font-semibold">{name}</h3>
        {count !== undefined && <p className="text-xs text-navy-600">{count} {count === 1 ? 'course' : 'courses'}</p>}
      </div>
    </Link>
  );
}
