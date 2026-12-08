import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Search, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from './Button';

export function SearchBar({ initialValue = '', onSearch, onClear, placeholder = 'Search courses by title…' }: { initialValue?: string; onSearch: (q: string) => void; onClear?: () => void; placeholder?: string }) {
  const [value, setValue] = useState(initialValue);
  useEffect(() => setValue(initialValue), [initialValue]);
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(value.trim());
      }}
      className="flex w-full items-center gap-2 rounded-full border-2 border-navy bg-cream-50 p-1.5 pl-4 shadow-pop focus-within:ring-2 focus-within:ring-burgundy/40"
    >
      <Search className="h-5 w-5 shrink-0 text-navy-600" aria-hidden />
      <input value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder} aria-label="Search courses" className="min-w-0 flex-1 bg-transparent py-2 text-navy placeholder:text-navy-400 focus:outline-none" />
      {value && onClear && (
        <button
          type="button"
          onClick={() => {
            setValue('');
            onClear();
          }}
          aria-label="Clear search"
          className="rounded-full p-1.5 hover:bg-navy/5"
        >
          <X className="h-4 w-4" />
        </button>
      )}
      <Button type="submit" size="sm">
        Search
      </Button>
    </form>
  );
}

export interface MenuItem {
  label: string;
  icon?: LucideIcon;
  to?: string;
  onClick?: () => void;
  danger?: boolean;
}

export function DropdownMenu({ trigger, items, align = 'right' }: { trigger: ReactNode; items: MenuItem[]; align?: 'left' | 'right' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  const cls = 'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-navy/5';
  return (
    <div className="relative" ref={ref}>
      <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full p-1 pr-2 hover:bg-navy/5">
        {trigger}
        <ChevronDown className="h-4 w-4" aria-hidden />
      </button>
      {open && (
        <div role="menu" className={`absolute z-50 mt-2 w-52 rounded-2xl border border-navy/10 bg-cream-50 p-1.5 shadow-lift ${align === 'right' ? 'right-0' : 'left-0'}`}>
          {items.map((it) => {
            const Icon = it.icon;
            const inner = (
              <>
                {Icon && <Icon className="h-4 w-4" aria-hidden />}
                {it.label}
              </>
            );
            const c = `${cls} ${it.danger ? 'text-burgundy-700' : ''}`;
            return it.to ? (
              <Link key={it.label} role="menuitem" to={it.to} className={c} onClick={() => setOpen(false)}>
                {inner}
              </Link>
            ) : (
              <button
                key={it.label}
                role="menuitem"
                className={c}
                onClick={() => {
                  setOpen(false);
                  it.onClick?.();
                }}
              >
                {inner}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}


export function DataTable<T>({ rows, columns, rowKey }: { rows: T[]; columns: Column<T>[]; rowKey: (row: T) => string | number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-navy/10 bg-cream-50">
      <table className="block w-full text-sm md:table">
        <thead className="hidden bg-blush-50 text-left text-xs uppercase tracking-wider text-navy-600 md:table-header-group">
          <tr>
            {columns.map((c) => (
              <th key={c.header} scope="col" className={`px-4 py-3 font-semibold ${c.className ?? ''}`}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="block border-b border-navy/10 p-3 last:border-0 md:table-row md:p-0">
              {columns.map((c) => (
                <td key={c.header} data-label={c.header} className={`flex items-center justify-between gap-4 py-1.5 before:text-xs before:font-semibold before:uppercase before:tracking-wider before:text-navy-600 before:content-[attr(data-label)] md:table-cell md:px-4 md:py-3 md:before:hidden ${c.className ?? ''}`}>
                  <span className="min-w-0 text-right md:text-left">{c.cell(row)}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
