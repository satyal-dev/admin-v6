import React, { useState, useMemo, useEffect } from 'react';
import { 
  format, 
  addMonths, 
  subMonths,
  endOfMonth, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  isToday, 
  addDays,
  isBefore,
  isValid,
  isAfter,
  startOfMonth,
  startOfDay,
  setYear,
  setMonth,
  getYear,
  eachMonthOfInterval,
  startOfYear,
  endOfYear,
  isWithinInterval
} from 'date-fns';
import { ICONS } from '../constants';
import { Button, Modal, AppIcon } from './UI';
import { DateRange } from '../types';

interface DateRangePickerProps {
  onRangeChange: (range: DateRange) => void;
  initialRange?: DateRange;
  label?: string;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
}

type ViewMode = 'calendar' | 'monthYear';

export const DateRangePicker: React.FC<DateRangePickerProps> = ({ 
  onRangeChange, 
  initialRange, 
  label, 
  className = '',
  placeholder = "Select date range",
  disabled = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [tempRange, setTempRange] = useState<DateRange>(initialRange || { from: undefined, to: undefined });
  const [viewMonth, setViewMonth] = useState(initialRange?.from ? startOfMonth(initialRange.from) : startOfMonth(new Date()));
  const [hoverDate, setHoverDate] = useState<Date | undefined>(undefined);
  const [yearGridStart, setYearGridStart] = useState(getYear(viewMonth) - 5);

  const handleOpen = () => {
    if (disabled) return;
    setTempRange(initialRange || { from: undefined, to: undefined });
    setViewMonth(initialRange?.from ? startOfMonth(initialRange.from) : startOfMonth(new Date()));
    setViewMode('calendar');
    setIsOpen(true);
  };

  const handleDone = () => {
    onRangeChange(tempRange);
    setIsOpen(false);
  };

  const handleDayClick = (day: Date) => {
    const d = startOfDay(day);
    if (!tempRange.from || (tempRange.from && tempRange.to)) {
      setTempRange({ from: d, to: undefined });
    } else {
      if (isBefore(d, tempRange.from)) {
        setTempRange({ from: d, to: tempRange.from });
      } else {
        setTempRange({ from: tempRange.from, to: d });
      }
    }
  };

  const renderMonthDays = (month: Date) => {
    const monthStart = startOfMonth(month);
    const monthEnd = endOfMonth(monthStart);
    const startDate = addDays(monthStart, -monthStart.getDay());
    const endDate = endOfWeek(monthEnd);
    const days = eachDayOfInterval({ start: startDate, end: endDate });
    const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

    return (
      <div className="flex-1 min-w-[280px]">
        <div className="text-center mb-4">
          <span className="text-sm font-black uppercase text-slate-100 tracking-widest">{format(month, 'MMMM yyyy')}</span>
        </div>
        <div className="grid grid-cols-7 mb-2 px-1">
          {weekDays.map((wd, i) => (
            <div key={i} className="text-center text-[10px] font-black text-slate-500 py-1 uppercase">{wd}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1 px-1">
          {days.map((day, idx) => {
            const dayNorm = startOfDay(day);
            const isS = tempRange.from && isSameDay(dayNorm, tempRange.from);
            const isE = tempRange.to && isSameDay(dayNorm, tempRange.to);
            let inR = false;
            let inPreview = false;

            if (tempRange.from && tempRange.to) {
              inR = isWithinInterval(dayNorm, { start: tempRange.from, end: tempRange.to });
            } else if (tempRange.from && hoverDate) {
              const [start, end] = isBefore(hoverDate, tempRange.from) ? [hoverDate, tempRange.from] : [tempRange.from, hoverDate];
              inPreview = isWithinInterval(dayNorm, { start, end });
            }

            const muted = !isSameMonth(day, monthStart);
            const tdy = isToday(day);

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleDayClick(day)}
                onMouseEnter={() => setHoverDate(dayNorm)}
                onMouseLeave={() => setHoverDate(undefined)}
                className={`
                  h-10 w-full flex items-center justify-center text-sm font-semibold transition-all relative outline-none focus:ring-2 focus:ring-blue-500/40 focus:ring-offset-0
                  ${isS || isE ? 'bg-blue-600/80 text-white rounded-lg z-10 shadow-lg shadow-blue-500/30 scale-105' : inR ? 'bg-slate-900/80 text-slate-100' : inPreview ? 'bg-slate-900/60 text-slate-300' : 'hover:bg-slate-900/70 text-slate-200'}
                  ${muted ? 'opacity-40' : 'opacity-100'}
                  ${tdy && !isS && !isE ? 'text-blue-300 ring-1 ring-blue-500/30 rounded-lg bg-blue-500/10' : ''}
                  ${isS && tempRange.to ? 'rounded-r-none' : ''}
                  ${isE ? 'rounded-l-none' : ''}
                  ${inR && !isS && !isE ? 'rounded-none' : ''}
                `}
              >
                {format(day, 'd')}
                {tdy && !isS && !isE && <div className="absolute bottom-1.5 w-1 h-1 bg-blue-600 rounded-full" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderSelector = () => {
    const months = eachMonthOfInterval({ start: startOfYear(viewMonth), end: endOfYear(viewMonth) });
    const years = Array.from({ length: 12 }, (_, i) => yearGridStart + i);
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 animate-in zoom-in-95 duration-200 p-2">
        <div className="space-y-4">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Choose Month</p>
           <div className="grid grid-cols-3 gap-2">
             {months.map((m, i) => (
               <button key={i} onClick={() => { setViewMonth(m); setViewMode('calendar'); }}
                 className={`py-3 rounded-lg text-[11px] font-black uppercase transition-all ${format(m, 'MMM') === format(viewMonth, 'MMM') ? 'bg-blue-600/20 text-blue-100 shadow-lg shadow-blue-500/20' : 'bg-slate-900/80 text-slate-300 hover:bg-slate-900'}`}>
                 {format(m, 'MMM')}
               </button>
             ))}
           </div>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Choose Year</p>
            <div className="flex gap-1.5">
               <button onClick={() => setYearGridStart(y => y - 12)} className="p-1.5 hover:bg-slate-900 rounded-md text-slate-500 transition-colors"><AppIcon icon={ICONS.ChevronLeft} size={14}/></button>
               <button onClick={() => setYearGridStart(y => y + 12)} className="p-1.5 hover:bg-slate-900 rounded-md text-slate-500 transition-colors"><AppIcon icon={ICONS.ChevronRight} size={14}/></button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {years.map(y => (
              <button key={y} onClick={() => { setViewMonth(setYear(viewMonth, y)); setViewMode('calendar'); }}
                className={`py-3 rounded-lg text-[11px] font-black transition-all ${y === getYear(viewMonth) ? 'bg-blue-600/20 text-blue-100 shadow-lg shadow-blue-500/20' : 'bg-slate-900/80 text-slate-300 hover:bg-slate-900'}`}>
                {y}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const displayText = tempRange.from && isValid(tempRange.from) ? (
    <span className="text-slate-100 font-bold text-base">
      {format(tempRange.from, 'dd MMM')}
      {tempRange.to && isValid(tempRange.to) ? ` — ${format(tempRange.to, 'dd MMM')}` : ' — ...'}
    </span>
  ) : (
    <span className="text-slate-500 font-medium">{placeholder}</span>
  );

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      {label && <label className="text-sm font-bold text-slate-300 ml-0.5 uppercase tracking-wide">{label}</label>}
      <button 
        type="button"
        disabled={disabled}
        onClick={handleOpen}
        className={`
          flex h-11 w-full items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/80 px-4 text-base ring-offset-slate-900 
          hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:ring-offset-1 transition-all duration-200 shadow-inner shadow-black/10
          ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-900/70' : 'cursor-pointer'}
        `}
      >
        <AppIcon icon={ICONS.CalendarIcon} size={18} className="text-slate-500 shrink-0" />
        <span className="flex-1 text-left truncate font-semibold">{displayText}</span>
        <AppIcon icon={ICONS.Filter} size={14} className="text-slate-500 shrink-0" />
      </button>

      <Modal 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
        title={label || "Select Date Range"}
        size="md"
        footer={
          <div className="flex w-full justify-between items-center px-1">
            <button 
              onClick={() => setTempRange({ from: undefined, to: undefined })} 
              className="text-[11px] font-black text-slate-500 hover:text-red-600 uppercase tracking-[0.15em] transition-all focus:outline-none"
            >
              Reset Selection
            </button>
            <div className="flex gap-3">
              <Button variant="secondary" size="sm" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={handleDone}>Done</Button>
            </div>
          </div>
        }
      >
        <div className="space-y-8 flex flex-col min-h-0">
          <div className="grid grid-cols-2 gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800 shrink-0">
            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 shadow-sm">
               <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1.5">Commence</p>
               <p className="text-base font-bold text-slate-100 truncate">{tempRange.from ? format(tempRange.from, 'dd MMM yyyy') : '---'}</p>
            </div>
            <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 shadow-sm">
               <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1.5">Conclude</p>
               <p className="text-base font-bold text-slate-100 truncate">{tempRange.to ? format(tempRange.to, 'dd MMM yyyy') : '---'}</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 py-1">
            <button onClick={() => setViewMonth(m => subMonths(m, 1))} className="p-2 hover:bg-slate-900 rounded-lg text-slate-500 transition-colors"><AppIcon icon={ICONS.ChevronLeft} size={22}/></button>
            <button onClick={() => setViewMode(v => v === 'calendar' ? 'monthYear' : 'calendar')}
              className="px-6 py-2 hover:bg-slate-900 rounded-lg text-base font-bold text-slate-100 transition-all flex items-center gap-2">
              {format(viewMonth, 'MMMM yyyy')}
              <AppIcon icon={ICONS.ChevronRight} size={16} className={`text-slate-300 transition-transform ${viewMode === 'monthYear' ? '-rotate-90' : 'rotate-90'}`} />
            </button>
            <button onClick={() => setViewMonth(m => addMonths(m, 1))} className="p-2 hover:bg-slate-900 rounded-lg text-slate-500 transition-colors"><AppIcon icon={ICONS.ChevronRight} size={22}/></button>
          </div>

          <div className="min-h-[350px] overflow-y-auto custom-scrollbar overflow-x-hidden px-1">
            {viewMode === 'calendar' ? (
              <div className="flex flex-col lg:flex-row gap-10 items-start justify-center pb-6">
                {renderMonthDays(viewMonth)}
                <div className="hidden xl:block w-px bg-slate-900 h-64 self-center mx-2 shrink-0"></div>
                <div className="hidden xl:block">
                  {renderMonthDays(addMonths(viewMonth, 1))}
                </div>
              </div>
            ) : renderSelector()}
          </div>
        </div>
      </Modal>
    </div>
  );
};
