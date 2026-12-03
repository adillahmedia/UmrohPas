import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AlertCircle, ChevronDown, Info, X } from 'lucide-react';
import type { SaudiRoutesFilter } from '../types';
import { cn } from '../utils/cn';
import { defaultSaudiRoutes, describeSaudiRoutes, normalizeSaudiRoutes } from '../utils/filters';
import { Checkbox, useClickOutside } from './ui';

interface Props {
  value: SaudiRoutesFilter;
  onChange: (next: SaudiRoutesFilter) => void;
}

function RouteWithSubOptions({
  label,
  checked,
  onToggle,
  makkahFirst,
  onToggleMakkahFirst,
  madinahFirst,
  onToggleMadinahFirst,
  infoContent,
}: {
  label: string;
  checked: boolean;
  onToggle: (v: boolean) => void;
  makkahFirst: boolean;
  onToggleMakkahFirst: (v: boolean) => void;
  madinahFirst: boolean;
  onToggleMadinahFirst: (v: boolean) => void;
  infoContent?: ReactNode;
}) {
  const [expanded, setExpanded] = useState(true);
  const [infoOpen, setInfoOpen] = useState(false);

  useEffect(() => {
    if (checked) setExpanded(true);
  }, [checked]);

  const subShadow = !checked;

  const handleParentToggle = (v: boolean) => {
    if (v) setExpanded(true);
    onToggle(v);
  };

  return (
    <div className="px-3 py-2">
      <div className="flex items-center justify-between gap-2">
        <Checkbox checked={checked} onChange={handleParentToggle} label={label} className="flex-1" />
        {infoContent && (
          <button
            type="button"
            aria-label={`Informasi ${label}`}
            aria-expanded={infoOpen}
            aria-controls="other-landing-info"
            title="Lihat informasi bandara lainnya"
            onClick={() => setInfoOpen((open) => !open)}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            <Info className="h-4 w-4" />
          </button>
        )}
        <button
          type="button"
          onClick={() => setExpanded((o) => !o)}
          aria-expanded={expanded}
          aria-label={expanded ? `Ciutkan sub-opsi ${label}` : `Bentangkan sub-opsi ${label}`}
          title={expanded ? 'Sembunyikan sub-opsi' : 'Lihat sub-opsi'}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
        >
          <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-200', expanded && 'rotate-180')} />
        </button>
      </div>
      {infoOpen && infoContent && (
        <div
          id="other-landing-info"
          role="region"
          aria-label={`Informasi ${label}`}
          className="mt-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-700"
        >
          {infoContent}
        </div>
      )}
      {expanded && (
        <div
          className={cn(
            'mt-2 ml-2 space-y-2 border-l-2 pl-3.5',
            subShadow ? 'border-slate-300' : 'border-emerald-200',
          )}
        >
          <Checkbox
            checked={makkahFirst}
            shadow={subShadow}
            onChange={onToggleMakkahFirst}
            label="Makkah Dulu"
          />
          <Checkbox
            checked={madinahFirst}
            shadow={subShadow}
            onChange={onToggleMadinahFirst}
            label="Madinah Dulu"
          />
        </div>
      )}
    </div>
  );
}

export function SaudiRouteSelector({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false), open);

  const current = normalizeSaudiRoutes(value);
  const set = (patch: Partial<SaudiRoutesFilter>) => onChange({ ...current, ...patch });
  const chips = describeSaudiRoutes(current);
  const count = chips.length;
  const isEmpty = count === 0;
  const allSelected =
    current.jedMed &&
    current.medJed &&
    current.jedJed &&
    current.jedJedMakkahFirst &&
    current.jedJedMadinahFirst &&
    current.otherLanding &&
    current.otherLandingMakkahFirst &&
    current.otherLandingMadinahFirst;

  const clearSelected = () =>
    set({
      jedMed: false,
      medJed: false,
      jedJed: false,
      otherLanding: false,
    });

  const selectAll = () => onChange(defaultSaudiRoutes());

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-invalid={isEmpty}
        className={cn(
          'flex w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2.5 text-left text-sm transition',
          open
            ? 'border-emerald-500 ring-2 ring-emerald-200'
            : isEmpty
              ? 'border-red-400 hover:border-red-500'
              : 'border-slate-300 hover:border-slate-400',
        )}
      >
        <span className={cn('truncate', count ? 'font-medium text-slate-900' : 'text-slate-500')}>
          {allSelected ? 'Semua rute dipilih' : count ? `${count} dipilih` : 'Pilih rute'}
        </span>
        <span className="flex items-center gap-2">
          {count > 0 && (
            <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white">
              {count}
            </span>
          )}
          <ChevronDown className={cn('h-4 w-4 text-slate-400 transition-transform', open && 'rotate-180')} />
        </span>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
          <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto py-1">
            <div className="px-3 py-2 hover:bg-slate-50">
              <Checkbox
                checked={current.jedMed}
                onChange={(v) => set({ jedMed: v })}
                label="JED - MED (Makkah Dulu)"
              />
            </div>
            <div className="px-3 py-2 hover:bg-slate-50">
              <Checkbox
                checked={current.medJed}
                onChange={(v) => set({ medJed: v })}
                label="MED - JED (Madinah Dulu)"
              />
            </div>
            <RouteWithSubOptions
              label="JED - JED"
              checked={current.jedJed}
              onToggle={(v) =>
                set(
                  v
                    ? { jedJed: true, jedJedMakkahFirst: true, jedJedMadinahFirst: true }
                    : { jedJed: false },
                )
              }
              makkahFirst={current.jedJedMakkahFirst}
              onToggleMakkahFirst={(v) =>
                set(
                  v
                    ? { jedJed: true, jedJedMakkahFirst: true }
                    : {
                        jedJedMakkahFirst: false,
                        jedJed: current.jedJedMadinahFirst ? current.jedJed : false,
                      },
                )
              }
              madinahFirst={current.jedJedMadinahFirst}
              onToggleMadinahFirst={(v) =>
                set(
                  v
                    ? { jedJed: true, jedJedMadinahFirst: true }
                    : {
                        jedJedMadinahFirst: false,
                        jedJed: current.jedJedMakkahFirst ? current.jedJed : false,
                      },
                )
              }
            />
            <RouteWithSubOptions
              label="Landing lainnya"
              infoContent={
                <div className="space-y-1.5 break-words">
                  <p>Bandara selain JED/MED, seperti:</p>
                  <ul className="list-disc space-y-0.5 pl-4">
                    <li>
                      <strong>Riyadh (RUH)</strong> – Bandara Internasional Raja Khalid
                    </li>
                    <li>
                      <strong>Dammam (DMM)</strong> – Bandara Internasional Raja Fahd
                    </li>
                    <li>
                      <strong>Ta'if (TIF)</strong> – Bandara Internasional Taif
                    </li>
                    <li>
                      <strong>Buraidah / Al-Qassim (ELQ)</strong> – Bandara Internasional Pangeran Naif bin Abdulaziz
                    </li>
                    <li>
                      <strong>Abha (AHB)</strong> – Bandara Internasional Abha
                    </li>
                    <li>
                      <strong>Al-Hofuf / Al-Ahsa (HOF)</strong> – Bandara Internasional Al-Ahsa
                    </li>
                    <li>
                      <strong>Ha'il (HAS)</strong> – Bandara Internasional Ha'il
                    </li>
                    <li>
                      <strong>Al-'Ula (ULH)</strong> – Bandara Internasional Pangeran Abdul Majeed bin Abdulaziz
                    </li>
                    <li>
                      <strong>Yanbu (YNB)</strong> – Bandara Internasional Pangeran Abdul Mohsin bin Abdulaziz
                    </li>
                    <li>
                      <strong>Tabuk (TUU)</strong> – Bandara Tabuk
                    </li>
                    <li>
                      <strong>Jizan (GIZ)</strong> – Bandara Jizan
                    </li>
                    <li>
                      <strong>Neom (NUM)</strong> – Bandara Teluk Neom
                    </li>
                    <li>
                      <strong>Sakakah / Al-Jouf (AJF)</strong> – Bandara Internasional Al-Jouf
                    </li>
                    <li>
                      <strong>Hanak / Red Sea (RSI)</strong> – Bandara Internasional Laut Merah
                    </li>
                  </ul>
                </div>
              }
              checked={current.otherLanding}
              onToggle={(v) =>
                set(
                  v
                    ? {
                        otherLanding: true,
                        otherLandingMakkahFirst: true,
                        otherLandingMadinahFirst: true,
                      }
                    : { otherLanding: false },
                )
              }
              makkahFirst={current.otherLandingMakkahFirst}
              onToggleMakkahFirst={(v) =>
                set(
                  v
                    ? { otherLanding: true, otherLandingMakkahFirst: true }
                    : {
                        otherLandingMakkahFirst: false,
                        otherLanding: current.otherLandingMadinahFirst ? current.otherLanding : false,
                      },
                )
              }
              madinahFirst={current.otherLandingMadinahFirst}
              onToggleMadinahFirst={(v) =>
                set(
                  v
                    ? { otherLanding: true, otherLandingMadinahFirst: true }
                    : {
                        otherLandingMadinahFirst: false,
                        otherLanding: current.otherLandingMakkahFirst ? current.otherLanding : false,
                      },
                )
              }
            />
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-3 py-2 text-xs">
            {isEmpty ? (
              <span className="inline-flex items-center gap-1 font-medium text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" /> Pilih minimal satu opsi
              </span>
            ) : (
              <span className="text-slate-500">{allSelected ? 'Semua rute dipilih' : `${count} dipilih`}</span>
            )}
            <div className="flex gap-3">
              {!allSelected && (
                <button
                  type="button"
                  onClick={selectAll}
                  className="font-medium text-emerald-700 hover:text-emerald-800"
                >
                  Pilih semua
                </button>
              )}
              {count > 0 && (
                <button
                  type="button"
                  onClick={clearSelected}
                  className="font-medium text-slate-600 hover:text-slate-900"
                >
                  Hapus semua
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="font-semibold text-emerald-700 hover:text-emerald-800"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {isEmpty && (
        <p role="alert" className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" /> Pilih minimal satu opsi
        </p>
      )}

      {!allSelected && chips.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <span
              key={c.key}
              className="inline-flex max-w-full items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 py-1 pl-2.5 pr-1.5 text-xs font-medium text-emerald-800"
            >
              <span className="truncate">{c.label}</span>
              <button
                type="button"
                onClick={() => set({ [c.key]: false })}
                aria-label={`Hapus ${c.label}`}
                className="rounded p-0.5 hover:bg-emerald-100"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
