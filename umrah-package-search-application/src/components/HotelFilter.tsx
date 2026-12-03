import { useMemo } from 'react';
import { AlertTriangle, Star } from 'lucide-react';
import { DISTANCE_MAX, DISTANCE_MIN, DISTANCE_STOPS, DISTANCE_TICKS, starOptions } from '../data/constants';
import type { HotelFilterValue, HotelInfo, HotelMode } from '../types';
import { cn } from '../utils/cn';
import {
  describeHotelPrerequisites,
  evaluateHotelCompatibility,
  formatStarLabel,
  getActiveHotelNames,
  isHotelDistanceActive,
  isHotelStarsActive,
} from '../utils/compatibility';
import { formatDistance } from '../utils/format';
import { MultiSelect, type Option } from './MultiSelect';
import { RangeSlider } from './RangeSlider';

interface Props {
  hotels: HotelInfo[];
  value: HotelFilterValue;
  onChange: (next: HotelFilterValue) => void;
  cityLabel: string;
  mosqueName: string;
}

const tabs: { mode: HotelMode; label: string }[] = [
  { mode: 'stars', label: 'Bintang' },
  { mode: 'distance', label: 'Jarak' },
  { mode: 'name', label: 'Nama' },
];

interface TabsProps {
  value: HotelFilterValue;
  hotels: HotelInfo[];
  onSelectMode: (mode: HotelMode) => void;
  /** When false ("semi-collapsed"), tabs act as expand triggers without looking stuck open */
  expanded?: boolean;
}

export function HotelModeTabs({
  value,
  hotels,
  onSelectMode,
  expanded = true,
}: TabsProps) {
  const starsActive = isHotelStarsActive(value);
  const distanceActive = isHotelDistanceActive(value);
  const activeNames = useMemo(() => getActiveHotelNames(value, hotels), [value, hotels]);
  const hasShadowNames = activeNames.length === 0 && value.names.length > 0;

  const modeState = (mode: HotelMode): 'active' | 'shadow' | 'none' => {
    if (mode === 'stars') return starsActive ? 'active' : 'none';
    if (mode === 'distance') return distanceActive ? 'active' : 'none';
    if (activeNames.length > 0) return 'active';
    if (hasShadowNames) return 'shadow';
    return 'none';
  };

  return (
    <div role="tablist" className="grid grid-cols-3 rounded-lg bg-slate-100 p-1">
      {tabs.map((t) => {
        const isCurrent = value.mode === t.mode;
        const isHighlighted = expanded && isCurrent;
        const status = modeState(t.mode);
        const isSavedCollapsed = !expanded && status === 'active';

        return (
          <button
            key={t.mode}
            role="tab"
            type="button"
            aria-selected={isHighlighted}
            onClick={() => onSelectMode(t.mode)}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition',
              isHighlighted
                ? 'bg-white text-slate-900 shadow-sm'
                : isSavedCollapsed
                  ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                  : 'text-slate-600 hover:bg-white/70 hover:text-slate-900',
            )}
          >
            <span>{t.label}</span>
            {status === 'active' && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-emerald-500"
              />
            )}
            {status === 'shadow' && (
              <span
                aria-hidden="true"
                title="Pilihan tersimpan sementara (terkunci)"
                className="h-1.5 w-1.5 rounded-full bg-slate-400"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

export function HotelFilterBody({ hotels, value, onChange, cityLabel, mosqueName }: Props) {
  const set = (patch: Partial<HotelFilterValue>) => onChange({ ...value, ...patch });

  const starsActive = isHotelStarsActive(value);
  const distanceActive = isHotelDistanceActive(value);
  const prereqs = useMemo(() => describeHotelPrerequisites(value), [value]);

  const nameOptions = useMemo<Option[]>(
    () =>
      hotels.map((h) => {
        const compat = evaluateHotelCompatibility(h, value);
        const starText = formatStarLabel(h.stars);
        return {
          value: h.name,
          label: h.name,
          sublabel: `${starText} · ${h.distance} m ke ${mosqueName}`,
          searchTerms: `${h.name} ${h.stars} ${starText} ${h.distance}m`,
          searchAliases: h.searchAliases,
          locked: !compat.unlocked,
          lockReason: compat.reason,
          unlockPrompt: compat.unlockPrompt,
          unlockChoices: compat.unlockChoices?.map((choice) => ({
            label: choice.label,
            onSelect: () => onChange(choice.apply(value)),
          })),
        };
      }),
    [hotels, mosqueName, onChange, value],
  );

  const unlockedCount = useMemo(
    () => nameOptions.filter((o) => !o.locked).length,
    [nameOptions],
  );

  const toggleStar = (s: string) =>
    set({ stars: value.stars.includes(s) ? value.stars.filter((x) => x !== s) : [...value.stars, s] });

  return (
    <>
      {value.mode === 'stars' && (
        <div className="space-y-2">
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
          {starsActive && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => set({ stars: [] })}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Reset bintang
              </button>
            </div>
          )}
        </div>
      )}

      {value.mode === 'distance' && (
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-xs text-slate-500">Jarak hotel ke {mosqueName}</p>
            {distanceActive && (
              <button
                type="button"
                onClick={() => set({ distanceMin: DISTANCE_MIN, distanceMax: DISTANCE_MAX })}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Reset jarak
              </button>
            )}
          </div>
          <RangeSlider
            min={DISTANCE_MIN}
            max={DISTANCE_MAX}
            stops={DISTANCE_STOPS}
            ticks={DISTANCE_TICKS}
            valueMin={value.distanceMin}
            valueMax={value.distanceMax}
            onChange={(a, b) => set({ distanceMin: a, distanceMax: b })}
            format={formatDistance}
          />
        </div>
      )}

      {value.mode === 'name' && (
        <div className="space-y-2">
          {prereqs.length > 0 &&
            (unlockedCount === 0 ? (
              <div
                role="status"
                className="flex items-start gap-1.5 rounded-md border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs text-amber-900"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                <p className="leading-relaxed">
                  Tidak ada hotel di {cityLabel} yang memenuhi gabungan prasyarat{' '}
                  <span className="font-semibold">{prereqs.join(' & ')}</span>. Longgarkan Bintang/Jarak atau klik{' '}
                  <span className="font-semibold">Buka</span> pada opsi hotel.
                </p>
              </div>
            ) : (
              <p className="text-[11px] text-slate-500">
                Prasyarat aktif ({prereqs.join(' · ')}) ·{' '}
                <span className="font-semibold text-emerald-700">
                  {unlockedCount} dari {hotels.length} hotel
                </span>{' '}
                tersedia
              </p>
            ))}

          <MultiSelect
            options={nameOptions}
            selected={value.names}
            onChange={(names) => set({ names })}
            placeholder={`Cari hotel ${cityLabel}`}
            searchPlaceholder="Ketik nama hotel, bintang, atau jarak..."
          />
        </div>
      )}
    </>
  );
}

export function HotelFilter(props: Props) {
  const { value, hotels, onChange } = props;
  return (
    <div className="space-y-3">
      <HotelModeTabs
        value={value}
        hotels={hotels}
        onSelectMode={(mode) => onChange({ ...value, mode })}
        expanded
      />
      <HotelFilterBody {...props} />
    </div>
  );
}
