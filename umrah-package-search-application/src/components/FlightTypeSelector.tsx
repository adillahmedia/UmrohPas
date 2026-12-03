import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FlightTypes } from '../types';
import { cn } from '../utils/cn';
import { normalizeFlightTypes } from '../utils/filters';
import { Checkbox, InfoPopover } from './ui';

interface Props {
  value: FlightTypes;
  onChange: (next: FlightTypes) => void;
}

function FlightOptionWithSubMenu({
  label,
  description,
  checked,
  onToggle,
  children,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onToggle: (v: boolean) => void;
  children: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(checked);

  useEffect(() => {
    if (checked) setExpanded(true);
  }, [checked]);

  const handleToggle = (v: boolean) => {
    if (v) setExpanded(true);
    onToggle(v);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-2">
        <Checkbox
          checked={checked}
          onChange={handleToggle}
          label={label}
          description={description}
          className="flex-1"
        />
        <button
          type="button"
          onClick={() => setExpanded((o) => !o)}
          aria-expanded={expanded}
          aria-label={expanded ? `Ciutkan sub-opsi ${label}` : `Bentangkan sub-opsi ${label}`}
          title={expanded ? 'Sembunyikan sub-opsi' : 'Lihat sub-opsi'}
          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
        >
          <ChevronDown className={cn('h-4 w-4 transition-transform duration-200', expanded && 'rotate-180')} />
        </button>
      </div>
      {expanded && (
        <div
          className={cn(
            'ml-2 space-y-2 border-l-2 pl-4',
            checked ? 'border-emerald-200' : 'border-slate-300',
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export function FlightTypeSelector({ value, onChange }: Props) {
  const current = normalizeFlightTypes(value);
  const set = (patch: Partial<FlightTypes>) => onChange({ ...current, ...patch });

  const domesticSubShadow = !current.transitDomestic;

  return (
    <div className="space-y-3">
      <Checkbox
        checked={current.direct}
        onChange={(v) => set({ direct: v })}
        label="Langsung"
        description="Tanpa transit, penerbangan paling cepat"
      />

      <FlightOptionWithSubMenu
        label="Feeder Domestik"
        description="Melanjutkan perjalanan melalui kota hub di Indonesia"
        checked={current.transitDomestic}
        onToggle={(v) =>
          set(
            v
              ? {
                  transitDomestic: true,
                  transitDomesticOvernight: true,
                  transitDomesticNoOvernight: true,
                }
              : { transitDomestic: false },
          )
        }
      >
        <Checkbox
          checked={current.transitDomesticOvernight}
          shadow={domesticSubShadow}
          onChange={(v) =>
            set(
              v
                ? { transitDomestic: true, transitDomesticOvernight: true }
                : {
                    transitDomesticOvernight: false,
                    transitDomestic: current.transitDomesticNoOvernight ? current.transitDomestic : false,
                  },
            )
          }
          label="Menginap"
        />
        <Checkbox
          checked={current.transitDomesticNoOvernight}
          shadow={domesticSubShadow}
          onChange={(v) =>
            set(
              v
                ? { transitDomestic: true, transitDomesticNoOvernight: true }
                : {
                    transitDomesticNoOvernight: false,
                    transitDomestic: current.transitDomesticOvernight ? current.transitDomestic : false,
                  },
            )
          }
          label="Tidak Menginap"
        />
      </FlightOptionWithSubMenu>

      <div className="flex items-start justify-between gap-2">
        <Checkbox
          checked={current.transitInternational}
          onChange={(v) =>
            set(
              v
                ? {
                    transitInternational: true,
                    transitInternationalCityTour: false,
                    transitInternationalNoCityTour: true,
                  }
                : { transitInternational: false },
            )
          }
          label="Transit Internasional"
          description="Transit via bandara hub luar negeri"
          className="flex-1"
        />
        <InfoPopover
          text="Penerbangan transit internasional umroh reguler tanpa city tour."
          ariaLabel="Info Transit Internasional Reguler"
          align="right"
        />
      </div>
    </div>
  );
}
