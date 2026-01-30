import React from 'react';
import { ICONS } from '../constants';

interface CardSectionHeaderProps {
  title: string;
  dotColor?: string;
  onEdit?: () => void;
  editLabel?: string;
}

export const CardSectionHeader: React.FC<CardSectionHeaderProps> = ({
  title,
  dotColor = 'bg-slate-400',
  onEdit,
  editLabel = 'Edit section',
}) => (
  <div className="relative pb-3">
    <div className="flex items-center gap-2">
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      <p className="text-xs font-black uppercase text-slate-500 tracking-widest">{title}</p>
    </div>
    {onEdit && (
      <button
        type="button"
        onClick={onEdit}
        aria-label={editLabel}
        className="absolute top-0 right-0 rounded-full border border-slate-800 bg-slate-900 p-2 text-slate-500 transition duration-150 hover:text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 md:opacity-0 md:group-hover:opacity-100"
      >
        <ICONS.Edit size={14} />
      </button>
    )}
  </div>
);
