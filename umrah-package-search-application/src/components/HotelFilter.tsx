import { useMemo } from 'react';
import { Star } from 'lucide-react';
import { DISTANCE_MAX, DISTANCE_MIN, starOptions } from '../data/constants';
import type { HotelFilterValue, HotelInfo, HotelMode } from '../types';
import { cn } from '../utils/cn';
import { MultiSelect } from './MultiSelect';
import { RangeSlider } from './RangeSlider';

interface Props {
  hotels: HotelInfo[];
  value: HotelFilterValue;
  onChange: (next: HotelFilterValue) => void;
  cityLabel: string;
}

const tabs: { mode: HotelMode; label: string }[] = [
  { mode: 'stars', label: 'Bintang' },
  { mode: 'distance', label: 'Jarak' },
  { mode: 'name', label: 'Nama' },
];

export function HotelFilter({ hotels, value, onChange, cityLabel }: Props) {
  const set = (patch: Partial<HotelFilterValue>) => onChange({ ...value, ...patch });

  const nameOptions = useMemo(
    () =>
      hotels.map((h) => ({
        value: h.name,
        label: h.name,
        sublabel: `${h.stars === 'Apartemen' ? 'Apartemen' : `${h.stars}★`} · ${h.distance} m dari Masjid`,
      })),
    [hotels],
  );

  const toggleStar = (s: string) =>
    set({ stars: value.stars.includes(s) ? value.stars.filter((x) => x !== s) : [...value.stars, s] });

  return (
    <div className="space-y-3">
      <div role="tablist" className="grid grid-cols-3 rounded-lg bg-slate-100 p-1">
        {tabs.map((t) => (
          <button
            key={t.mode}
            role="tab"
            type="button"
            aria-selected={value.mode === t.mode}
            onClick={() => set({ mode: t.mode })}
            className={cn(
              'rounded-md py-1.5 text-xs font-semibold transition',
              value.mode === t.mode ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {value.mode === 'stars' && (
        <div className="grid grid-cols-3 gap-2">
          {starOptions.map((s) => {
            const on = value.stars.includes(s);
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => toggleStar(s)}
                className={cn(
                  'flex items-center justify-center gap-1 rounded-md border px-2 py-2 text-xs font-semibold transition',
                  on
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
                )}
              >
                {s === 'Apartemen' ? (
                  'Apartemen'
                ) : (
                  <>
                    {s}
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  </>
                )}
              </button>
            );
          })}
        </div>
      )}

      {value.mode === 'distance' && (
        <div>
          <p className="mb-2 text-xs text-slate-500">Jarak hotel dari Masjid {cityLabel}</p>
          <RangeSlider
            min={DISTANCE_MIN}
            max={DISTANCE_MAX}
            step={50}
            valueMin={value.distanceMin}
            valueMax={value.distanceMax}
            onChange={(a, b) => set({ distanceMin: a, distanceMax: b })}
            format={(v) => (v >= 1000 ? `${(v / 1000).toString().replace('.', ',')} km` : `${v} m`)}
          />
        </div>
      )}

      {value.mode === 'name' && (
        <MultiSelect
          options={nameOptions}
          selected={value.names}
          onChange={(names) => set({ names })}
          placeholder={`Cari hotel ${cityLabel}`}
          searchPlaceholder="Ketik nama hotel..."
        />
      )}
    </div>
  );
}
