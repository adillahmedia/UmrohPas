import { useRef } from 'react';
import { cn } from '../utils/cn';

interface SliderTick {
  value: number;
  label?: string;
  emphasize?: boolean;
}

interface SliderSegment {
  from: number;
  to: number;
  startPct: number;
  endPct: number;
}

interface Props {
  min: number;
  max: number;
  step?: number;
  /** Optional non-linear discrete stops (sorted ascending, starting at `min` and ending at `max`) */
  stops?: number[];
  /** Optional piecewise visual track segments mapping value ranges to percentage ranges */
  segments?: SliderSegment[];
  /** Optional milestone labels positioned along the track */
  ticks?: SliderTick[];
  valueMin: number;
  valueMax: number;
  onChange: (min: number, max: number) => void;
  format?: (v: number) => string;
}

type Thumb = 'min' | 'max';

function segmentPercent(v: number, segments: SliderSegment[]): number {
  if (segments.length === 0) return 0;
  if (v <= segments[0].from) return segments[0].startPct;
  const last = segments[segments.length - 1];
  if (v >= last.to) return last.endPct;
  for (const seg of segments) {
    if (v >= seg.from && v <= seg.to) {
      const frac = seg.to === seg.from ? 0 : (v - seg.from) / (seg.to - seg.from);
      return seg.startPct + frac * (seg.endPct - seg.startPct);
    }
  }
  return last.endPct;
}

function segmentValueFromPercent(pctVal: number, segments: SliderSegment[]): number {
  if (segments.length === 0) return 0;
  if (pctVal <= segments[0].startPct) return segments[0].from;
  const last = segments[segments.length - 1];
  if (pctVal >= last.endPct) return last.to;
  for (const seg of segments) {
    if (pctVal >= seg.startPct && pctVal <= seg.endPct) {
      const frac = seg.endPct === seg.startPct ? 0 : (pctVal - seg.startPct) / (seg.endPct - seg.startPct);
      return seg.from + frac * (seg.to - seg.from);
    }
  }
  return last.to;
}

function stopPercent(v: number, stops: number[]): number {
  const n = stops.length - 1;
  if (n <= 0) return 0;
  if (v <= stops[0]) return 0;
  if (v >= stops[n]) return 100;
  for (let i = 0; i < n; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (v >= a && v <= b) {
      const frac = b === a ? 0 : (v - a) / (b - a);
      return ((i + frac) / n) * 100;
    }
  }
  return 100;
}

function nearestStopIndex(v: number, stops: number[]): number {
  let best = 0;
  let bestDiff = Infinity;
  for (let i = 0; i < stops.length; i++) {
    const d = Math.abs(stops[i] - v);
    if (d < bestDiff) {
      bestDiff = d;
      best = i;
    }
  }
  return best;
}

export function RangeSlider({
  min,
  max,
  step = 50,
  stops,
  segments,
  ticks,
  valueMin,
  valueMax,
  onChange,
  format = (v) => String(v),
}: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pct = (v: number) => {
    if (segments && segments.length > 0) return segmentPercent(v, segments);
    if (stops && stops.length > 1) return stopPercent(v, stops);
    return ((v - min) / (max - min)) * 100;
  };

  const valueFromX = (clientX: number) => {
    const rect = trackRef.current!.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    if (segments && segments.length > 0 && stops && stops.length > 1) {
      const rawVal = segmentValueFromPercent(ratio * 100, segments);
      return stops[nearestStopIndex(rawVal, stops)];
    }
    if (stops && stops.length > 1) {
      const idx = Math.round(ratio * (stops.length - 1));
      return stops[idx];
    }
    return Math.round((min + ratio * (max - min)) / step) * step;
  };

  const apply = (thumb: Thumb, v: number) => {
    if (stops && stops.length > 1) {
      const targetIdx = nearestStopIndex(v, stops);
      const minIdx = nearestStopIndex(valueMin, stops);
      const maxIdx = nearestStopIndex(valueMax, stops);
      if (thumb === 'min') {
        const clamped = Math.max(0, Math.min(targetIdx, maxIdx - 1));
        onChange(stops[clamped], stops[maxIdx]);
      } else {
        const clamped = Math.min(stops.length - 1, Math.max(targetIdx, minIdx + 1));
        onChange(stops[minIdx], stops[clamped]);
      }
      return;
    }
    if (thumb === 'min') onChange(Math.max(min, Math.min(v, valueMax - step)), valueMax);
    else onChange(valueMin, Math.min(max, Math.max(v, valueMin + step)));
  };

  const stepBy = (thumb: Thumb, delta: -1 | 1) => {
    if (stops && stops.length > 1) {
      const currIdx = nearestStopIndex(thumb === 'min' ? valueMin : valueMax, stops);
      const nextIdx = Math.max(0, Math.min(stops.length - 1, currIdx + delta));
      apply(thumb, stops[nextIdx]);
      return;
    }
    const current = thumb === 'min' ? valueMin : valueMax;
    apply(thumb, current + delta * step);
  };

  const handlers = (thumb: Thumb) => ({
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.focus();
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
      apply(thumb, valueFromX(e.clientX));
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') stepBy(thumb, 1);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') stepBy(thumb, -1);
      else return;
      e.preventDefault();
    },
  });

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const clickedVal = valueFromX(e.clientX);
    const clickedPct = pct(clickedVal);
    const distToMin = Math.abs(clickedPct - pct(valueMin));
    const distToMax = Math.abs(clickedPct - pct(valueMax));
    apply(distToMin <= distToMax ? 'min' : 'max', clickedVal);
  };

  const minNearRightEnd = pct(valueMin) > 88;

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
        <div
          ref={trackRef}
          onPointerDown={handleTrackPointerDown}
          className="relative h-1.5 cursor-pointer rounded-full bg-slate-200"
        >
          {ticks?.map((t) => {
            const p = pct(t.value);
            if (p <= 0 || p >= 100) return null;
            const strong = Boolean(t.emphasize) || t.value === 1000;
            return (
              <span
                key={t.value}
                aria-hidden="true"
                style={{ left: `${p}%` }}
                className={cn(
                  'pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full',
                  strong ? 'h-3 w-0.5 bg-slate-400' : 'h-2 w-px bg-slate-300',
                )}
              />
            );
          })}
          <div
            className="pointer-events-none absolute h-full rounded-full bg-emerald-600"
            style={{ left: `${pct(valueMin)}%`, width: `${pct(valueMax) - pct(valueMin)}%` }}
          />
          <div
            role="slider"
            tabIndex={0}
            aria-label="Nilai minimum"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={valueMin}
            className={cn(thumbClass, minNearRightEnd ? 'z-20' : 'z-10')}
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
      {ticks && ticks.length > 0 ? (
        <div className="relative mt-0.5 h-4 mx-2.5 text-[10px] text-slate-400">
          {ticks.map((t, idx) => {
            if (!t.label) return null;
            const p = pct(t.value);
            const isFirst = idx === 0;
            const isLast = idx === ticks.length - 1;
            const strong = Boolean(t.emphasize) || t.value === 1000;
            return (
              <span
                key={t.value}
                style={isFirst ? { left: 0 } : isLast ? { right: 0 } : { left: `${p}%` }}
                className={cn(
                  'absolute top-0 whitespace-nowrap',
                  !isFirst && !isLast && '-translate-x-1/2',
                  strong && 'font-semibold text-slate-500',
                )}
              >
                {t.label}
              </span>
            );
          })}
        </div>
      ) : (
        <div className="flex justify-between px-1 text-[11px] text-slate-400">
          <span>{format(min)}</span>
          <span>{format(max)}</span>
        </div>
      )}
    </div>
  );
}
