import { MoonStar } from 'lucide-react';

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-2.5" aria-label="UmrohPas - ke beranda">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
        <MoonStar className="h-5 w-5" />
      </span>
      <span className="text-lg font-bold tracking-tight text-slate-900">
        Umroh<span className="text-emerald-600">Pas</span>
      </span>
    </button>
  );
}
