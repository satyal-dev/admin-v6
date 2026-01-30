import React from 'react';
import { AppIcon } from './UI';
import { ICONS } from '../constants';
import { SortState } from '../lib/sortUtils';

interface SortableHeaderProps {
  label: string;
  columnKey: string;
  sortState: SortState;
  onSortChange: (columnKey: string) => void;
  align?: 'left' | 'right';
}

const getIcon = (isActive: boolean, direction: SortDirection | null) => {
  if (!isActive) return ICONS.ChevronsUpDown;
  return direction === 'asc' ? ICONS.ChevronUp : ICONS.ChevronDown;
};

export const SortableHeader: React.FC<SortableHeaderProps> = ({
  label,
  columnKey,
  sortState,
  onSortChange,
  align = 'left',
}) => {
  const isActive = sortState.column === columnKey;
  const ariaSort = isActive ? (sortState.direction === 'asc' ? 'ascending' : 'descending') : 'none';

  return (
    <th className={`px-6 py-4 text-xs font-bold uppercase tracking-[0.15em] text-slate-500 whitespace-nowrap ${align === 'right' ? 'text-right' : ''}`}>
      <button
        type="button"
        onClick={() => onSortChange(columnKey)}
        className={`inline-flex items-center gap-2 ${isActive ? 'text-slate-100' : 'text-slate-500'} focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2`}
        aria-sort={ariaSort}
      >
        <span>{label}</span>
        <AppIcon icon={getIcon(isActive, sortState.direction)} size={14} className={`${isActive ? 'text-slate-200' : 'text-slate-500'}`} />
      </button>
    </th>
  );
};
