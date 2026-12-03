import type { DomesticFeederFilterValue } from '../types';
import { normalizeDomesticFeederFilter } from '../utils/filters';
import { TriStateCheckRow } from './TriStateCheckRow';

interface Props {
  value: DomesticFeederFilterValue;
  onChange: (next: DomesticFeederFilterValue) => void;
}

export function DomesticFeederFilter({ value, onChange }: Props) {
  const current = normalizeDomesticFeederFilter(value);

  const toggleInclude = () =>
    onChange({ state: current.state === 'include' ? 'neutral' : 'include' });
  const toggleExclude = () =>
    onChange({ state: current.state === 'exclude' ? 'neutral' : 'exclude' });

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
      <TriStateCheckRow
        state={current.state}
        label="Feeder Domestik"
        ariaName="Feeder Domestik"
        showStateText
        onToggleInclude={toggleInclude}
        onToggleExclude={toggleExclude}
      />
    </div>
  );
}
