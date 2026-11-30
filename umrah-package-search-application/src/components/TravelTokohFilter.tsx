import { useEffect, useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { tokohCatalog, travelBrands } from '../data/travelAgencies';
import type { TokohFilterValue, TravelAgency, TravelTokohSubMode } from '../types';
import { cn } from '../utils/cn';
import {
  defaultTokohFilter,
  describeTokohFilter,
  evaluateTokohCompatibility,
  getTokohCatalogStats,
  isTokohFilterActive,
  normalizeTokohFilter,
} from '../utils/filters';
import { MultiSelect, type Option } from './MultiSelect';
import { Checkbox, InfoPopover } from './ui';

interface Props {
  selectedTravels: string[];
  onChangeTravels: (next: string[]) => void;
  tokoh: TokohFilterValue;
  onChangeTokoh: (next: TokohFilterValue) => void;
}

const tabs: { mode: TravelTokohSubMode; label: string }[] = [
  { mode: 'travel', label: 'Travel' },
  { mode: 'tokoh', label: 'Tokoh' },
];

function formatTravelSublabel(agency: TravelAgency): { sublabel: string; searchExtra: string } {
  const affs = agency.affiliations ?? [];
  if (affs.length === 0) {
    return {
      sublabel: `Admin CP: ${agency.contact}`,
      searchExtra: agency.contact,
    };
  }
  const pemilikNames = affs
    .filter((a) => a.afiliasi === 'pemilik')
    .map((a) => tokohCatalog.find((t) => t.id === a.tokohId)?.name ?? a.tokohId);
  const ambasadorNames = affs
    .filter((a) => a.afiliasi === 'ambasador')
    .map((a) => tokohCatalog.find((t) => t.id === a.tokohId)?.name ?? a.tokohId);

  const parts: string[] = [];
  if (pemilikNames.length > 0) parts.push(`Pemilik: ${pemilikNames.join(', ')}`);
  if (ambasadorNames.length > 0) parts.push(`Ambasador: ${ambasadorNames.join(', ')}`);

  return {
    sublabel: parts.join(' · '),
    searchExtra: `${pemilikNames.join(' ')} ${ambasadorNames.join(' ')} ${agency.contact}`,
  };
}

interface TabsProps {
  selectedTravels: string[];
  tokoh: TokohFilterValue;
  onSelectMode: (mode: TravelTokohSubMode) => void;
  expanded?: boolean;
}

export function TravelTokohModeTabs({
  selectedTravels,
  tokoh,
  onSelectMode,
  expanded = true,
}: TabsProps) {
  const current = normalizeTokohFilter(tokoh);
  const travelActive = selectedTravels.length > 0;
  const tokohActive = isTokohFilterActive(current);

  return (
    <div role="tablist" className="grid grid-cols-2 rounded-lg bg-slate-100 p-1">
      {tabs.map((t) => {
        const isCurrent = current.mode === t.mode;
        const isHighlighted = expanded && isCurrent;
        const active = t.mode === 'travel' ? travelActive : tokohActive;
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
            {active && (
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            )}
          </button>
        );
      })}
    </div>
  );
}

export function TravelTokohFilterBody({
  selectedTravels,
  onChangeTravels,
  tokoh,
  onChangeTokoh,
}: Props) {
  const current = normalizeTokohFilter(tokoh);
  const [afiliasiOpen, setAfiliasiOpen] = useState(current.afiliasi);

  useEffect(() => {
    if (current.afiliasi) setAfiliasiOpen(true);
  }, [current.afiliasi]);

  const setTokoh = (patch: Partial<TokohFilterValue>) =>
    onChangeTokoh({ ...current, ...patch });

  const travelOptions = useMemo<Option[]>(
    () =>
      travelBrands.map((t) => {
        const { sublabel, searchExtra } = formatTravelSublabel(t);
        return {
          value: t.name,
          label: t.name,
          sublabel,
          searchTerms: `${t.name} ${searchExtra}`,
        };
      }),
    [],
  );

  const tokohOptions = useMemo<Option[]>(
    () =>
      tokohCatalog.map((t) => {
        const stats = getTokohCatalogStats(t.id);
        const compat = evaluateTokohCompatibility(t.id, current);
        const sublabel = stats.summary
          ? `${stats.summary} · ${t.descriptor}`
          : t.descriptor;

        return {
          value: t.id,
          label: t.name,
          sublabel,
          searchTerms: `${t.name} ${t.descriptor} ${stats.summary}`,
          locked: !compat.unlocked,
          lockReason: compat.reason,
          unlockPrompt: compat.unlockPrompt,
          onUnlock: compat.applyUnlock
            ? () => onChangeTokoh(compat.applyUnlock!(current))
            : undefined,
        };
      }),
    [current, onChangeTokoh],
  );

  // 3-state parent-child handlers for Afiliasi -> Pemilik & Ambasador
  const toggleAfiliasi = (checked: boolean) => {
    if (checked) setAfiliasiOpen(true);
    setTokoh(
      checked
        ? { afiliasi: true, pemilik: true, ambasador: true }
        : { afiliasi: false },
    );
  };

  const toggleAfiliasiChild = (field: 'pemilik' | 'ambasador', checked: boolean) => {
    if (checked) {
      setTokoh({ afiliasi: true, [field]: true });
      return;
    }
    const otherOn = field === 'pemilik' ? current.ambasador : current.pemilik;
    if (otherOn) {
      setTokoh({ [field]: false });
    } else {
      setTokoh({ afiliasi: false, pemilik: true, ambasador: true });
    }
  };

  const afiliasiShadow = !current.afiliasi;
  const tokohSummary = useMemo(() => describeTokohFilter(current), [current]);

  if (current.mode === 'travel') {
    return (
      <MultiSelect
        options={travelOptions}
        selected={selectedTravels}
        onChange={onChangeTravels}
        placeholder="Pilih travel agency"
        searchPlaceholder="Cari nama travel atau tokoh afiliasi..."
      />
    );
  }

  return (
    <div className="space-y-2.5">
      <MultiSelect
        options={tokohOptions}
        selected={current.tokohIds}
        onChange={(tokohIds) => setTokoh({ tokohIds })}
        placeholder="Pilih tokoh (atau filter peran di bawah)"
        searchPlaceholder="Cari ustadz, publik figur, komika..."
      />

      <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        {/* Scope 1: Mendampingi */}
        <div className="px-3.5 py-2">
          <Checkbox
            checked={current.mendampingi}
            onChange={(mendampingi) => setTokoh({ mendampingi })}
            label={
              <span className="inline-flex items-center gap-1">
                <span>Mendampingi</span>
                <InfoPopover
                  text="Tokoh ikut berangkat mendampingi jamaah secara langsung pada jadwal keberangkatan paket ini."
                  ariaLabel="Info peran Mendampingi"
                  align="left"
                />
              </span>
            }
          />
        </div>

        {/* Scope 2: Afiliasi -> Pemilik & Ambasador */}
        <div className="px-3.5 py-2">
          <div className="flex items-center justify-between gap-2">
            <Checkbox
              checked={current.afiliasi}
              onChange={toggleAfiliasi}
              label="Afiliasi"
              className="flex-1"
            />
            <button
              type="button"
              onClick={() => setAfiliasiOpen((o) => !o)}
              aria-expanded={afiliasiOpen}
              aria-label={
                afiliasiOpen ? 'Ciutkan sub-opsi Afiliasi' : 'Bentangkan sub-opsi Afiliasi'
              }
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
            >
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 transition-transform duration-200',
                  afiliasiOpen && 'rotate-180',
                )}
              />
            </button>
          </div>

          {afiliasiOpen && (
            <div
              className={cn(
                'mt-2 ml-2 space-y-2 border-l-2 pl-3.5',
                afiliasiShadow ? 'border-slate-300' : 'border-emerald-200',
              )}
            >
              <Checkbox
                checked={current.pemilik}
                shadow={afiliasiShadow}
                onChange={(v) => toggleAfiliasiChild('pemilik', v)}
                label="Pemilik"
              />
              <Checkbox
                checked={current.ambasador}
                shadow={afiliasiShadow}
                onChange={(v) => toggleAfiliasiChild('ambasador', v)}
                label={
                  <span className="inline-flex items-center gap-1">
                    <span>Ambasador</span>
                    <InfoPopover
                      text="Mencakup seluruh peran selain Pemilik: Brand Ambassador, pembina/penasihat tetap, influencer, maupun tamu pendamping 1x keberangkatan."
                      ariaLabel="Info sub-peran Ambasador"
                      align="left"
                    />
                  </span>
                }
              />
            </div>
          )}
        </div>
      </div>

      {tokohSummary.length > 0 ? (
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="truncate">
            Aktif: <span className="font-medium text-emerald-800">{tokohSummary.join(' · ')}</span>
          </span>
          <button
            type="button"
            onClick={() => onChangeTokoh({ ...defaultTokohFilter(), mode: 'tokoh' })}
            className="shrink-0 font-medium text-slate-500 hover:text-slate-800"
          >
            Reset tokoh
          </button>
        </div>
      ) : (
        <p className="text-[11px] text-slate-500">
          Kosongkan peran untuk menampilkan semua peran tokoh terpilih, atau centang peran saja.
        </p>
      )}
    </div>
  );
}

export function TravelTokohFilter(props: Props) {
  const current = normalizeTokohFilter(props.tokoh);
  return (
    <div className="space-y-3">
      <TravelTokohModeTabs
        selectedTravels={props.selectedTravels}
        tokoh={current}
        onSelectMode={(mode) => props.onChangeTokoh({ ...current, mode })}
        expanded
      />
      <TravelTokohFilterBody {...props} tokoh={current} />
    </div>
  );
}
