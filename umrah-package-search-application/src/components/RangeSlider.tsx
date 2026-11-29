import { useRef } from 'react';
import { cn } from '../utils/cn';

interface Props {
  min: number;
  max: number;
  step?: number;
  valueMin: number;
  valueMax: number;
  onChange: (min: number, max: number) => void;
  format?: (v: number) => string;
}

type Thumb = 'min' | 'max';

export function RangeSlider({ min, max, step = 50, valueMin, valueMax, onChange, format = (v) => String(v) }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pct = (v: number) => ((v - min) / (max - min)) * 100;

  const valueFromX = (clientX: number) => {
    const rect = trackRef.current!.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return Math.round((min + ratio * (max - min)) / step) * step;
  };

  const apply = (thumb: Thumb, v: number) => {
    if (thumb === 'min') onChange(Math.max(min, Math.min(v, valueMax - step)), valueMax);
    else onChange(valueMin, Math.min(max, Math.max(v, valueMin + step)));
  };

  const handlers = (thumb: Thumb) => ({
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.focus();
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
      apply(thumb, valueFromX(e.clientX));
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
      const current = thumb === 'min' ? valueMin : valueMax;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') apply(thumb, current + step);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') apply(thumb, current - step);
      else return;
      e.preventDefault();
    },
  });

  const thumbClass =
    'absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full border-2 border-emerald-600 bg-white shadow outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-emerald-300';

  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold text-slate-800">
          {format(valueMin)}
        </span>
        <span className="text-slate-400">sampai</span>
        <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold text-slate-800">
          {format(valueMax)}
        </span>
      </div>
      <div className="px-2.5 py-2">
        <div ref={trackRef} className="relative h-1.5 rounded-full bg-slate-200">
          <div
            className="absolute h-full rounded-full bg-emerald-600"
            style={{ left: `${pct(valueMin)}%`, width: `${pct(valueMax) - pct(valueMin)}%` }}
          />
          <div
            role="slider"
            tabIndex={0}
            aria-label="Nilai minimum"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={valueMin}
            className={cn(thumbClass, valueMin > max - step * 2 ? 'z-20' : 'z-10')}
            style={{ left: `${pct(valueMin)}%` }}
            {...handlers('min')}
          />
          <div
            role="slider"
            tabIndex={0}
            aria-label="Nilai maksimum"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={valueMax}
            className={cn(thumbClass, 'z-10')}
            style={{ left: `${pct(valueMax)}%` }}
            {...handlers('max')}
          />
        </div>
      </div>
      <div className="flex justify-between px-1 text-[11px] text-slate-400">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  );
}
