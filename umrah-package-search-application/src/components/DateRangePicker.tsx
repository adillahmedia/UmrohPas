import { useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '../utils/cn';
import { diffDays, formatDate, MONTHS_ID, parseIso, toIso } from '../utils/format';
import { createDepartureDateWindow, type ProjectedReturnWindow } from '../utils/dateProjection';
import { useClickOutside } from './ui';

interface Props {
  start: string;
  end: string;
  onChange: (start: string, end: string) => void;
  defaultMonth: string;
  returnWindow?: ProjectedReturnWindow | null;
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
  returnWindow,
  onPick,
  onHover,
}: {
  year: number;
  month: number;
  start: string;
  end: string;
  hover: string;
  returnWindow: ProjectedReturnWindow | null;
  onPick: (iso: string) => void;
  onHover: (iso: string) => void;
}) {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const total = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  const hasRangePreview = Boolean(start && !end && hover);
  const previewStart = hasRangePreview && hover < start ? hover : start;
  const previewEnd = hasRangePreview && hover > start ? hover : end || start;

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
          const isReturnDate = Boolean(
            returnWindow && iso >= returnWindow.start && iso <= returnWindow.end,
          );
          const isReturnBoundary =
            isReturnDate && (iso === returnWindow?.start || iso === returnWindow?.end);
          const hasVisibleRange = Boolean(previewStart && previewEnd && previewEnd > previewStart);
          const inRange = hasVisibleRange && iso > previewStart && iso < previewEnd;
          const rangeCap = hasVisibleRange && (iso === previewStart || iso === previewEnd);
          const isHoveredRangeEnd = hasRangePreview && iso === hover && iso !== start;
          return (
            <div
              key={iso}
              className={cn(
                'relative flex h-10 items-center justify-center',
                inRange && 'bg-emerald-50',
                hasVisibleRange && iso === previewStart && 'rounded-l-full bg-emerald-50',
                hasVisibleRange && iso === previewEnd && 'rounded-r-full bg-emerald-50',
                isReturnDate && 'bg-amber-50',
                isReturnBoundary && iso === returnWindow?.start && 'rounded-l-full',
                isReturnBoundary && iso === returnWindow?.end && 'rounded-r-full',
              )}
            >
              <button
                type="button"
                onClick={() => onPick(iso)}
                onMouseEnter={() => onHover(iso)}
                aria-label={`${formatDate(iso)}${isReturnDate ? ', dalam rentang perkiraan pulang' : ''}`}
                aria-pressed={isStart || isEnd}
                title={isReturnDate ? 'Rentang perkiraan tanggal pulang' : undefined}
                className={cn(
                  'relative h-9 w-9 rounded-full text-sm transition',
                  isStart || isEnd
                    ? 'bg-emerald-600 font-semibold text-white'
                    : 'text-slate-800 hover:bg-slate-100',
                  isHoveredRangeEnd && 'bg-emerald-100 font-semibold text-emerald-900',
                  inRange && !rangeCap && 'font-medium text-emerald-900 hover:bg-emerald-100',
                  isReturnDate && !isStart && !isEnd && 'font-medium text-amber-900',
                )}
              >
                {d}
                {isReturnBoundary && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full',
                      isStart || isEnd ? 'bg-amber-200' : 'bg-amber-600',
                    )}
                  />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DateRangePicker({
  start,
  end,
  onChange,
  defaultMonth,
  returnWindow = null,
  compact = false,
}: Props) {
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
    if (!start || end) {
      onChange(iso, '');
      return;
    }

    // Both clicks are departure-window endpoints; click order must not matter.
    const departureWindow = createDepartureDateWindow(start, iso);
    onChange(departureWindow.start, departureWindow.end);
    setOpen(false);
    setHover('');
  };

  const openPicker = () => {
    const base = parseIso(start || defaultMonth);
    setView({ y: base.y, m: base.m });
    setOpen(true);
  };

  const duration = start && end ? diffDays(start, end) + 1 : 0;
  const renderReturnForecast = () => {
    if (!start && !end) return null;
    if (!returnWindow) {
      return (
        <p className="text-xs text-slate-500">
          Perkiraan tanggal pulang belum tersedia untuk filter durasi dan paket yang cocok.
        </p>
      );
    }
    return (
      <p className="flex items-center gap-1.5 text-xs font-medium text-amber-800">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
        Perkiraan pulang: {formatDate(returnWindow.start)} hingga {formatDate(returnWindow.end)}
      </p>
    );
  };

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
        <Month
          year={view.y}
          month={view.m}
          start={start}
          end={end}
          hover={hover}
          returnWindow={returnWindow}
          onPick={pick}
          onHover={setHover}
        />
        <div className="hidden md:block">
          <Month
            year={next.y}
            month={next.m}
            start={start}
            end={end}
            hover={hover}
            returnWindow={returnWindow}
            onPick={pick}
            onHover={setHover}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="space-y-1 text-sm text-slate-600">
          {start && end ? (
            <span>
              Rentang berangkat:{' '}
              <span className="font-semibold text-slate-900">{formatDate(start)}</span> –{' '}
              <span className="font-semibold text-slate-900">{formatDate(end)}</span>
            </span>
          ) : start ? (
            <span>
              Tanggal berangkat:{' '}
              <span className="font-semibold text-slate-900">{formatDate(start)}</span>
              <span className="ml-1 text-xs text-slate-500">(klik tanggal lain untuk membuat rentang)</span>
            </span>
          ) : (
            'Pilih tanggal keberangkatan atau rentang tanggal berangkat'
          )}
          {renderReturnForecast()}
        </div>
        <div className="flex items-center gap-2">
          {duration > 0 && (
            <span className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              Rentang berangkat · {duration} hari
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
          { label: 'Tanggal Awal Berangkat', value: start },
          { label: 'Batas Akhir Berangkat', value: end },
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
      {(start || end) && <div className="mt-1.5">{renderReturnForecast()}</div>}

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
