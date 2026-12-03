import { useMemo } from 'react';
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
import { InfoPopover } from './ui';
import { TriStateCheckRow } from './TriStateCheckRow';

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

const TOKOH_AFFILIATION_INFO = `Tokoh belum tentu mendampingi paket.

Peran ini mencakup peran internal seperti pemilik atau eksekutif travel.

Serta peran eksternal seperti ambasador artis dan influencer. Bisa juga sebagai penasihat dan pembina oleh mentor atau pendakwah.

Peran ini memudahkan pencarian pengguna berdasarkan kepercayaan afiliasi tokoh dengan travel, sekalipun sang tokoh belum tentu mendampingi paket umroh.`;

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

  const setTokoh = (patch: Partial<TokohFilterValue>) =>
    onChangeTokoh({ ...current, ...patch });
  const toggleMendampingiInclude = () =>
    setTokoh({ mendampingi: current.mendampingi === 'include' ? 'neutral' : 'include' });
  const toggleMendampingiExclude = () =>
    setTokoh({ mendampingi: current.mendampingi === 'exclude' ? 'neutral' : 'exclude' });

  const travelOptions = useMemo<Option[]>(
    () =>
      travelBrands.map((t) => {
        const { sublabel, searchExtra } = formatTravelSublabel(t);
        return {
          value: t.name,
          label: t.name,
          sublabel,
          searchTerms: `${t.name} ${searchExtra}`,
          searchAliases: t.searchAliases,
        };
      }),
    [],
  );

  const tokohOptions = useMemo<Option[]>(
    () =>
      tokohCatalog.map((t) => {
        const stats = getTokohCatalogStats(t.id);
        const compat = evaluateTokohCompatibility(t.id, current);
        const sublabel = stats.summary || undefined;

        return {
          value: t.id,
          label: t.name,
          sublabel,
          searchTerms: `${t.name} ${stats.summary}`,
          searchAliases: [...(t.searchAliases ?? []), ...stats.searchAliases],
          locked: !compat.unlocked,
          lockReason: compat.reason,
        };
      }),
    [current, onChangeTokoh],
  );

  const tokohSummary = useMemo(() => describeTokohFilter(current), [current]);

  const additiveHelp = (
    <p className="text-[11px] leading-relaxed text-slate-500">
      Jika Travel dan Tokoh sama-sama dipilih, hasil dapat cocok melalui salah satu pilihan—tidak harus keduanya sekaligus.
    </p>
  );

  if (current.mode === 'travel') {
    return (
      <div className="space-y-2.5">
        {additiveHelp}
        <MultiSelect
          options={travelOptions}
          selected={selectedTravels}
          onChange={onChangeTravels}
          placeholder="Pilih travel agency"
          searchPlaceholder="Cari nama travel atau tokoh afiliasi..."
        />
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {additiveHelp}
      <div>
        <div className="mb-1.5 flex items-center gap-1.5">
          <span className="text-xs font-medium text-slate-500">Tokoh</span>
          <InfoPopover
            text={TOKOH_AFFILIATION_INFO}
            ariaLabel="Info Pemilik & Afiliasi tokoh"
            align="left"
          />
        </div>
        <MultiSelect
          options={tokohOptions}
          selected={current.tokohIds}
          onChange={(tokohIds) => setTokoh({ tokohIds })}
          placeholder="Pilih satu atau lebih tokoh"
          searchPlaceholder="Cari ustadz, publik figur, komika..."
        />
      </div>

      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="px-3.5 py-2">
          <TriStateCheckRow
            state={current.mendampingi}
            label="Mendampingi"
            ariaName="Mendampingi"
            showStateText
            labelAccessory={
              <InfoPopover
                text="Tokoh ikut berangkat mendampingi jamaah secara langsung pada jadwal keberangkatan paket ini."
                ariaLabel="Info peran Mendampingi"
                align="left"
              />
            }
            onToggleInclude={toggleMendampingiInclude}
            onToggleExclude={toggleMendampingiExclude}
          />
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
          Pilih Tokoh untuk membatasi hasil berdasarkan nama. Mendampingi dapat digunakan sebagai filter tambahan.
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
