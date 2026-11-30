import { useState } from 'react';
import { AlertCircle, Check } from 'lucide-react';
import {
  PRICE_MIN,
  PRICE_NO_LIMIT,
  PRICE_SEGMENTS,
  PRICE_STOPS,
  PRICE_TICKS,
  bsiExchangeRates,
  roomTypeOptions,
} from '../data/constants';
import type { PriceFilterValue, PriceSubMode, RoomType } from '../types';
import { cn } from '../utils/cn';
import {
  isPriceRangeActive,
  isPriceRoomsActive,
  isPriceRoomsCustom,
  normalizePriceFilter,
} from '../utils/filters';
import { formatJuta } from '../utils/format';
import { RangeSlider } from './RangeSlider';
import { InfoPopover } from './ui';

interface Props {
  value: PriceFilterValue;
  onChange: (next: PriceFilterValue) => void;
}

const tabs: { mode: PriceSubMode; label: string }[] = [
  { mode: 'rooms', label: 'Tipe Kamar' },
  { mode: 'range', label: 'Rentang Harga' },
];

interface TabsProps {
  value: PriceFilterValue;
  onSelectMode: (mode: PriceSubMode) => void;
  expanded?: boolean;
}

export function PriceModeTabs({ value, onSelectMode, expanded = true }: TabsProps) {
  const current = normalizePriceFilter(value);
  const roomsActive = isPriceRoomsActive(current);
  const rangeActive = isPriceRangeActive(current);

  return (
    <div role="tablist" className="grid grid-cols-2 rounded-lg bg-slate-100 p-1">
      {tabs.map((t) => {
        const isCurrent = current.mode === t.mode;
        const isHighlighted = expanded && isCurrent;
        const active = t.mode === 'rooms' ? roomsActive : rangeActive;
        const isSavedCollapsed = !expanded && active;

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
            {active && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
          </button>
        );
      })}
    </div>
  );
}

export function PriceFilterBody({ value, onChange }: Props) {
  const [minRoomWarning, setMinRoomWarning] = useState(false);
  const current = normalizePriceFilter(value);
  const set = (patch: Partial<PriceFilterValue>) => onChange({ ...current, ...patch });

  const roomsCustom = isPriceRoomsCustom(current);
  const rangeActive = isPriceRangeActive(current);

  const toggleRoom = (room: RoomType) => {
    const isSelected = current.roomTypes.includes(room);
    if (isSelected && current.roomTypes.length === 1) {
      setMinRoomWarning(true);
      return;
    }
    setMinRoomWarning(false);
    const next = isSelected
      ? current.roomTypes.filter((r) => r !== room)
      : [...current.roomTypes, room];
    set({ roomTypes: next });
  };

  return (
    <>
      {current.mode === 'rooms' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-600">
              Pilih Tipe Kamar<span className="ml-0.5 text-red-500" aria-hidden="true">*</span>
            </p>
            {roomsCustom && (
              <button
                type="button"
                onClick={() => {
                  setMinRoomWarning(false);
                  set({ roomTypes: ['quad'] });
                }}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Reset ke Quad
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {roomTypeOptions.map((opt) => {
              const on = current.roomTypes.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleRoom(opt.value)}
                  className={cn(
                    'flex items-start gap-2 rounded-md border px-2.5 py-2 text-left transition',
                    on
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                      on ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white',
                    )}
                  >
                    {on && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold">{opt.label}</span>
                    <span className="block truncate text-[11px] text-slate-500">{opt.occupancy}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {minRoomWarning ? (
            <p role="status" className="flex items-center gap-1 text-[11px] font-medium text-amber-700">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              Minimal satu tipe kamar wajib dipilih (pilih tipe lain terlebih dahulu jika ingin mengganti).
            </p>
          ) : (
            <p className="text-[11px] text-slate-500">
              {current.roomTypes.length} tipe kamar dipilih · Wajib minimal satu opsi
            </p>
          )}
        </div>
      )}

      {current.mode === 'range' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 text-xs text-slate-600">
              <span>Rentang harga per pax</span>
              <InfoPopover
                text="Harga minimal paket umroh resmi menurut Kemenhaj RI adalah Rp 21 Juta."
                ariaLabel="Info harga minimal Kemenhaj RI"
                align="left"
              />
            </div>
            {rangeActive && (
              <button
                type="button"
                onClick={() => set({ min: PRICE_MIN, max: PRICE_NO_LIMIT })}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Reset harga
              </button>
            )}
          </div>

          <RangeSlider
            min={PRICE_MIN}
            max={PRICE_NO_LIMIT}
            stops={PRICE_STOPS}
            segments={PRICE_SEGMENTS}
            ticks={PRICE_TICKS}
            valueMin={current.min}
            valueMax={current.max}
            onChange={(min, max) => set({ min, max })}
            format={formatJuta}
          />

          <div className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600">
            <span className="truncate">
              Paket USD/SAR otomatis mengikuti <span className="font-semibold text-slate-800">{bsiExchangeRates.sourceLabel}</span>
            </span>
            <InfoPopover
              text={`Harga paket dalam USD atau SAR dikonversi otomatis menggunakan ${bsiExchangeRates.sourceLabel} (1 USD = Rp ${bsiExchangeRates.USD.toLocaleString('id-ID')} · 1 SAR = Rp ${bsiExchangeRates.SAR.toLocaleString('id-ID')}). Penyesuaian kurs internal masing-masing travel dilakukan langsung saat konsultasi dengan Contact Person travel.`}
              ariaLabel="Info konversi Kurs Jual BSI"
              align="right"
            />
          </div>
        </div>
      )}
    </>
  );
}

export function PriceFilter({ value, onChange }: Props) {
  const current = normalizePriceFilter(value);
  return (
    <div className="space-y-3">
      <PriceModeTabs
        value={current}
        onSelectMode={(mode) => onChange({ ...current, mode })}
        expanded
      />
      <PriceFilterBody value={current} onChange={onChange} />
    </div>
  );
}
