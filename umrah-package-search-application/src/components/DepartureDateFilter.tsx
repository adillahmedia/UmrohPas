import { useMemo, useState } from 'react';
import { CalendarDays, Clock } from 'lucide-react';
import { allPackages } from '../data/packages';
import { travelDaysOptions } from '../data/constants';
import type { Filters } from '../types';
import { getProjectedReturnWindow } from '../utils/dateProjection';
import { filterPackages } from '../utils/filters';
import { cn } from '../utils/cn';
import { DateRangePicker } from './DateRangePicker';

type DateTab = 'duration' | 'date';

interface Props {
  filters: Filters;
  travelDays: string[];
  onChangeTravelDays: (next: string[]) => void;
  start: string;
  end: string;
  onChangeDates: (start: string, end: string) => void;
  defaultMonth: string;
  compact?: boolean;
}

const TABS: { key: DateTab; label: string; icon: typeof Clock }[] = [
  { key: 'duration', label: 'Durasi', icon: Clock },
  { key: 'date', label: 'Tanggal', icon: CalendarDays },
];

export function DepartureDateFilter({
  filters,
  travelDays,
  onChangeTravelDays,
  start,
  end,
  onChangeDates,
  defaultMonth,
  compact = false,
}: Props) {
  const [tab, setTab] = useState<DateTab>('date');
  const dateCount = start || end ? 1 : 0;
  const matchingPackagesWithoutDate = useMemo(
    () =>
      filterPackages(
        {
          ...filters,
          airports:
            filters.airports.length > 0
              ? filters.airports
              : [...new Set(allPackages.map((pkg) => pkg.airportCode))],
          departureDateStart: '',
          departureDateEnd: '',
        },
        allPackages,
      ),
    [filters],
  );
  const returnWindow = useMemo(
    () =>
      getProjectedReturnWindow(
        start,
        end,
        travelDays,
        matchingPackagesWithoutDate,
      ),
    [end, matchingPackagesWithoutDate, start, travelDays],
  );

  const toggleDuration = (value: string) => {
    onChangeTravelDays(
      travelDays.includes(value)
        ? travelDays.filter((day) => day !== value)
        : [...travelDays, value],
    );
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1">
        {TABS.map(({ key, label, icon: Icon }) => {
          const active = tab === key;
          const count = key === 'duration' ? travelDays.length : dateCount;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              aria-pressed={active}
              className={cn(
                'flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition',
                active
                  ? 'bg-white text-emerald-900 shadow-sm ring-1 ring-stone-200/80'
                  : 'text-stone-600 hover:text-stone-900',
              )}
            >
              <Icon className={cn('h-3.5 w-3.5 shrink-0', active ? 'text-emerald-700' : 'text-stone-400')} />
              <span>{label}</span>
              {count > 0 && (
                <span
                  className={cn(
                    'inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full px-1 text-[10px] font-bold',
                    active ? 'bg-emerald-700 text-white' : 'bg-emerald-100 text-emerald-800',
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {tab === 'duration' ? (
        <div className={cn('grid grid-cols-2 gap-2', !compact && 'md:grid-cols-3')}>
          {travelDaysOptions.map((option) => {
            const active = travelDays.includes(option.value);
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => toggleDuration(option.value)}
                className={cn(
                  'rounded-md border px-3 py-2 text-sm font-medium whitespace-nowrap transition',
                  !compact && 'md:px-2 md:text-xs lg:px-3 lg:text-sm',
                  active
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      ) : (
        <DateRangePicker
          start={start}
          end={end}
          onChange={onChangeDates}
          defaultMonth={defaultMonth}
          returnWindow={returnWindow}
          compact={compact}
        />
      )}
    </div>
  );
}
