import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FlightTypes } from '../types';
import { cn } from '../utils/cn';
import { Checkbox } from './ui';

interface Props {
  value: FlightTypes;
  onChange: (next: FlightTypes) => void;
}

function Group({
  label,
  checked,
  onToggle,
  children,
}: {
  label: string;
  checked: boolean;
  onToggle: (v: boolean) => void;
  children: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(true);
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <Checkbox checked={checked} onChange={onToggle} label={label} />
        {checked && (
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-label={expanded ? 'Ciutkan' : 'Bentangkan'}
            className="rounded p-1 text-slate-400 hover:bg-slate-200"
          >
            <ChevronDown className={cn('h-4 w-4 transition-transform', expanded && 'rotate-180')} />
          </button>
        )}
      </div>
      {checked && expanded && <div className="mt-2.5 space-y-2 border-l-2 border-emerald-200 pl-4">{children}</div>}
    </div>
  );
}

export function FlightTypeSelector({ value, onChange }: Props) {
  const set = (patch: Partial<FlightTypes>) => onChange({ ...value, ...patch });

  const toggleTransit = (v: boolean) =>
    set(
      v
        ? { transit: true }
        : {
            transit: false,
            transitDomestic: false,
            transitDomesticOvernight: false,
            transitDomesticNoOvernight: false,
            transitInternational: false,
            transitInternationalCityTour: false,
            transitInternationalNoCityTour: false,
          },
    );

  const toggleDomestic = (v: boolean) =>
    set(
      v
        ? { transit: true, transitDomestic: true }
        : { transitDomestic: false, transitDomesticOvernight: false, transitDomesticNoOvernight: false },
    );

  const toggleInternational = (v: boolean) =>
    set(
      v
        ? { transit: true, transitInternational: true }
        : { transitInternational: false, transitInternationalCityTour: false, transitInternationalNoCityTour: false },
    );

  return (
    <div className="space-y-3">
      <Checkbox
        checked={value.direct}
        onChange={(v) => set({ direct: v })}
        label="Langsung"
        description="Tanpa transit, penerbangan paling cepat"
      />
      <Checkbox
        checked={value.transit}
        onChange={toggleTransit}
        label="Transit"
        description="Pilih jenis transit di bawah (opsional)"
      />
      {value.transit && (
        <div className="space-y-2.5 pl-1">
          <Group label="Transit Domestik" checked={value.transitDomestic} onToggle={toggleDomestic}>
            <Checkbox
              checked={value.transitDomesticOvernight}
              onChange={(v) => set({ transit: true, transitDomestic: true, transitDomesticOvernight: v })}
              label="Menginap"
            />
            <Checkbox
              checked={value.transitDomesticNoOvernight}
              onChange={(v) => set({ transit: true, transitDomestic: true, transitDomesticNoOvernight: v })}
              label="Tidak Menginap"
            />
          </Group>
          <Group label="Transit Internasional" checked={value.transitInternational} onToggle={toggleInternational}>
            <Checkbox
              checked={value.transitInternationalCityTour}
              onChange={(v) => set({ transit: true, transitInternational: true, transitInternationalCityTour: v })}
              label="City Tour"
            />
            <Checkbox
              checked={value.transitInternationalNoCityTour}
              onChange={(v) => set({ transit: true, transitInternational: true, transitInternationalNoCityTour: v })}
              label="Tanpa City Tour"
            />
          </Group>
        </div>
      )}
    </div>
  );
}
