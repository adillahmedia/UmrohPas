import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FlightTypes } from '../types';
import { cn } from '../utils/cn';
import { normalizeFlightTypes } from '../utils/filters';
import { Checkbox } from './ui';

interface Props {
  value: FlightTypes;
  onChange: (next: FlightTypes) => void;
}

function Group({
  label,
  checked,
  shadow,
  onToggle,
  children,
}: {
  label: string;
  checked: boolean;
  shadow: boolean;
  onToggle: (v: boolean) => void;
  children: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(true);
  const childrenShadow = shadow || !checked;

  return (
    <div className="rounded-md border border-slate-200 bg-slate-50/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <Checkbox checked={checked} shadow={shadow} onChange={onToggle} label={label} className="flex-1" />
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          aria-label={expanded ? `Ciutkan ${label}` : `Bentangkan ${label}`}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-500 transition hover:bg-slate-200 hover:text-slate-700"
        >
          <ChevronDown className={cn('h-4 w-4 transition-transform duration-200', expanded && 'rotate-180')} />
        </button>
      </div>
      {expanded && (
        <div className={cn('mt-2.5 space-y-2 border-l-2 pl-4', childrenShadow ? 'border-slate-300' : 'border-emerald-200')}>
          {children}
        </div>
      )}
    </div>
  );
}

export function FlightTypeSelector({ value, onChange }: Props) {
  const current = normalizeFlightTypes(value);
  const [transitOpen, setTransitOpen] = useState(current.transit);

  useEffect(() => {
    if (current.transit) setTransitOpen(true);
  }, [current.transit]);

  const transitShadow = !current.transit;
  const domesticSubShadow = !current.transit || !current.transitDomestic;
  const internationalSubShadow = !current.transit || !current.transitInternational;

  const set = (patch: Partial<FlightTypes>) => onChange({ ...current, ...patch });

  const toggleTransit = (v: boolean) => {
    if (v) {
      setTransitOpen(true);
      set({
        transit: true,
        transitDomestic: true,
        transitDomesticOvernight: true,
        transitDomesticNoOvernight: true,
        transitInternational: true,
        transitInternationalCityTour: true,
        transitInternationalNoCityTour: true,
      });
    } else {
      set({ transit: false });
    }
  };

  const toggleDomestic = (v: boolean) => {
    if (v) {
      set({
        transit: true,
        transitDomestic: true,
        transitDomesticOvernight: true,
        transitDomesticNoOvernight: true,
      });
    } else {
      set({
        transitDomestic: false,
        transit: current.transitInternational ? current.transit : false,
      });
    }
  };

  const toggleDomesticOvernight = (v: boolean) => {
    if (v) {
      set({
        transit: true,
        transitDomestic: true,
        transitDomesticOvernight: true,
      });
    } else {
      const nextDomestic = current.transitDomesticNoOvernight ? current.transitDomestic : false;
      set({
        transitDomesticOvernight: false,
        transitDomestic: nextDomestic,
        transit: nextDomestic || current.transitInternational ? current.transit : false,
      });
    }
  };

  const toggleDomesticNoOvernight = (v: boolean) => {
    if (v) {
      set({
        transit: true,
        transitDomestic: true,
        transitDomesticNoOvernight: true,
      });
    } else {
      const nextDomestic = current.transitDomesticOvernight ? current.transitDomestic : false;
      set({
        transitDomesticNoOvernight: false,
        transitDomestic: nextDomestic,
        transit: nextDomestic || current.transitInternational ? current.transit : false,
      });
    }
  };

  const toggleInternational = (v: boolean) => {
    if (v) {
      set({
        transit: true,
        transitInternational: true,
        transitInternationalCityTour: true,
        transitInternationalNoCityTour: true,
      });
    } else {
      set({
        transitInternational: false,
        transit: current.transitDomestic ? current.transit : false,
      });
    }
  };

  const toggleInternationalCityTour = (v: boolean) => {
    if (v) {
      set({
        transit: true,
        transitInternational: true,
        transitInternationalCityTour: true,
      });
    } else {
      const nextInternational = current.transitInternationalNoCityTour ? current.transitInternational : false;
      set({
        transitInternationalCityTour: false,
        transitInternational: nextInternational,
        transit: current.transitDomestic || nextInternational ? current.transit : false,
      });
    }
  };

  const toggleInternationalNoCityTour = (v: boolean) => {
    if (v) {
      set({
        transit: true,
        transitInternational: true,
        transitInternationalNoCityTour: true,
      });
    } else {
      const nextInternational = current.transitInternationalCityTour ? current.transitInternational : false;
      set({
        transitInternationalNoCityTour: false,
        transitInternational: nextInternational,
        transit: current.transitDomestic || nextInternational ? current.transit : false,
      });
    }
  };

  return (
    <div className="space-y-3">
      <Checkbox
        checked={current.direct}
        onChange={(v) => set({ direct: v })}
        label="Langsung"
        description="Tanpa transit, penerbangan paling cepat"
      />
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <Checkbox
            checked={current.transit}
            onChange={toggleTransit}
            label="Transit"
            description="Pilih jenis transit di bawah (opsional)"
            className="flex-1"
          />
          <button
            type="button"
            onClick={() => setTransitOpen((o) => !o)}
            aria-expanded={transitOpen}
            aria-label={transitOpen ? 'Ciutkan sub-menu Transit' : 'Bentangkan sub-menu Transit'}
            title={transitOpen ? 'Sembunyikan opsi transit' : 'Lihat opsi transit'}
            className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
          >
            <ChevronDown className={cn('h-4 w-4 transition-transform duration-200', transitOpen && 'rotate-180')} />
          </button>
        </div>
        {transitOpen && (
          <div className="space-y-2.5 pl-1">
            <Group
              label="Transit Domestik"
              checked={current.transitDomestic}
              shadow={transitShadow}
              onToggle={toggleDomestic}
            >
              <Checkbox
                checked={current.transitDomesticOvernight}
                shadow={domesticSubShadow}
                onChange={toggleDomesticOvernight}
                label="Menginap"
              />
              <Checkbox
                checked={current.transitDomesticNoOvernight}
                shadow={domesticSubShadow}
                onChange={toggleDomesticNoOvernight}
                label="Tidak Menginap"
              />
            </Group>
            <Group
              label="Transit Internasional"
              checked={current.transitInternational}
              shadow={transitShadow}
              onToggle={toggleInternational}
            >
              <Checkbox
                checked={current.transitInternationalCityTour}
                shadow={internationalSubShadow}
                onChange={toggleInternationalCityTour}
                label="City Tour"
              />
              <Checkbox
                checked={current.transitInternationalNoCityTour}
                shadow={internationalSubShadow}
                onChange={toggleInternationalNoCityTour}
                label="Tanpa City Tour"
              />
            </Group>
          </div>
        )}
      </div>
    </div>
  );
}
