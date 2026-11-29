import { X } from 'lucide-react';

interface Props {
  label: string;
  value: string;
  onRemove?: () => void;
}

export function QuickFilter({ label, value, onRemove }: Props) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-3 py-1 text-xs text-slate-700">
      <span className="font-medium text-slate-500">{label}:</span>
      <span className="truncate font-semibold text-slate-800">{value}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Hapus filter ${label}`}
          className="ml-0.5 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}
