import { useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '../utils/cn';
import { diffDays, formatDate, MONTHS_ID, parseIso, toIso } from '../utils/format';
import { useClickOutside } from './ui';

interface Props {
  start: string;
  end: string;
  onChange: (start: string, end: string) => void;
  defaultMonth: string;
  /** compact = dipakai di sidebar: popup tampil sebagai dialog di tengah layar */
  compact?: boolean;
}

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function Month({
  year,
  month,
  start,
  end,
  hover,
  onPick,
  onHover,
}: {
  year: number;
  month: number;
  start: string;
  end: string;
  hover: string;
  onPick: (iso: string) => void;
  onHover: (iso: string) => void;
}) {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const total = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  const previewEnd = !end && start && hover && hover > start ? hover : end;

  return (
    <div className="w-full">
      <div className="grid grid-cols-7">
        {WEEKDAYS.map((w) => (
          <div key={w} className="pb-2 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {w}
          </div>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <div key={`b${i}`} />;
          const iso = toIso(year, month, d);
          const isStart = iso === start;
          const isEnd = iso === end;
          const inRange = !!start && !!previewEnd && iso > start && iso < previewEnd;
          const rangeCap = (isStart && !!previewEnd && previewEnd > start) || isEnd;
          return (
            <div
              key={iso}
              className={cn(
                'relative flex h-10 items-center justify-center',
                inRange && 'bg-emerald-50',
                isStart && previewEnd && previewEnd > start && 'rounded-l-full bg-emerald-50',
                isEnd && start && end > start && 'rounded-r-full bg-emerald-50',
              )}
            >
              <button
                type="button"
                onClick={() => onPick(iso)}
                onMouseEnter={() => onHover(iso)}
                aria-label={formatDate(iso)}
                aria-pressed={isStart || isEnd}
                className={cn(
                  'h-9 w-9 rounded-full text-sm transition',
                  isStart || isEnd
                    ? 'bg-emerald-600 font-semibold text-white'
                    : 'text-slate-800 hover:bg-slate-100',
                  inRange && !rangeCap && 'font-medium text-emerald-900 hover:bg-emerald-100',
                )}
              >
                {d}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DateRangePicker({ start, end, onChange, defaultMonth, compact = false }: Props) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState('');
  const init = parseIso(start || defaultMonth);
  const [view, setView] = useState({ y: init.y, m: init.m });
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false), open && !compact);

  const next = useMemo(() => {
    const d = new Date(view.y, view.m + 1, 1);
    return { y: d.getFullYear(), m: d.getMonth() };
  }, [view]);

  const shift = (delta: number) => {
    const d = new Date(view.y, view.m + delta, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };

  const pick = (iso: string) => {
    if (!start || (start && end)) {
      onChange(iso, '');
    } else if (iso < start) {
      onChange(iso, '');
    } else {
      onChange(start, iso);
      setOpen(false);
      setHover('');
    }
  };

  const openPicker = () => {
    const base = parseIso(start || defaultMonth);
    setView({ y: base.y, m: base.m });
    setOpen(true);
  };

  const duration = start && end ? diffDays(start, end) + 1 : 0;

  const panel = (
    <div
      className={cn(
        'rounded-xl border border-slate-200 bg-white p-4 shadow-xl sm:p-5',
        compact
          ? 'w-full max-w-[calc(100vw-2rem)] md:max-w-[680px]'
          : 'absolute left-0 top-full z-40 mt-2 w-[min(calc(100vw-2rem),680px)]',
      )}
      onMouseLeave={() => setHover('')}
    >
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => shift(-1)}
          aria-label="Bulan sebelumnya"
          className="rounded-full p-2 text-slate-600 hover:bg-slate-100"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="grid flex-1 grid-cols-1 text-center text-sm font-semibold text-slate-900 md:grid-cols-2 md:gap-8">
          <span>
            {MONTHS_ID[view.m]} {view.y}
          </span>
          <span className="hidden md:block">
            {MONTHS_ID[next.m]} {next.y}
          </span>
        </div>
        <button
          type="button"
          onClick={() => shift(1)}
          aria-label="Bulan berikutnya"
          className="rounded-full p-2 text-slate-600 hover:bg-slate-100"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <Month year={view.y} month={view.m} start={start} end={end} hover={hover} onPick={pick} onHover={setHover} />
        <div className="hidden md:block">
          <Month year={next.y} month={next.m} start={start} end={end} hover={hover} onPick={pick} onHover={setHover} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="text-sm text-slate-600">
          {start && end ? (
            <span>
              <span className="font-semibold text-slate-900">{formatDate(start)}</span> –{' '}
              <span className="font-semibold text-slate-900">{formatDate(end)}</span>
            </span>
          ) : start ? (
            'Pilih tanggal akhir rentang'
          ) : (
            'Pilih tanggal awal rentang keberangkatan'
          )}
        </div>
        <div className="flex items-center gap-2">
          {duration > 0 && (
            <span className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              {duration} hari
            </span>
          )}
          {(start || end) && (
            <button
              type="button"
              onClick={() => onChange('', '')}
              className="rounded-md border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset
            </button>
          )}
          {compact && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Tutup
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div ref={ref} className="relative">
      <div
        className={cn(
          'grid grid-cols-2 divide-x divide-slate-300 rounded-lg border bg-white transition',
          open && !compact ? 'border-emerald-500 ring-2 ring-emerald-200' : 'border-slate-300 hover:border-slate-400',
        )}
      >
        {[
          { label: 'Tanggal Berangkat', value: start },
          { label: 'Tanggal Pulang', value: end },
        ].map((f) => (
          <button
            key={f.label}
            type="button"
            onClick={openPicker}
            aria-haspopup="dialog"
            aria-expanded={open}
            className="flex min-w-0 items-center gap-2 px-3 py-2.5 text-left"
          >
            <CalendarDays className="hidden h-4 w-4 shrink-0 text-slate-400 sm:block" />
            <span className="min-w-0">
              <span className="block text-[11px] font-medium text-slate-500">{f.label}</span>
              <span className={cn('block truncate text-sm', f.value ? 'font-semibold text-slate-900' : 'text-slate-400')}>
                {f.value ? formatDate(f.value) : 'Pilih tanggal'}
              </span>
            </span>
          </button>
        ))}
      </div>
      {(start || end) && (
        <button
          type="button"
          onClick={() => onChange('', '')}
          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
        >
          <X className="h-3 w-3" /> Hapus tanggal
        </button>
      )}

      {open &&
        (compact ? (
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/40 p-4"
            onClick={(e) => e.target === e.currentTarget && setOpen(false)}
            role="dialog"
            aria-label="Pilih tanggal"
          >
            {panel}
          </div>
        ) : (
          panel
        ))}
    </div>
  );
}
