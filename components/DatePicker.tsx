import React, { useState, useMemo } from 'react';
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
  isValid,
  isAfter,
  isBefore,
  startOfMonth,
  startOfDay,
  setYear,
  setMonth,
  getYear,
  eachMonthOfInterval,
  startOfYear,
  endOfYear
} from 'date-fns';
import { ICONS } from '../constants';
import { Button, Modal, AppIcon } from './UI';

interface DatePickerProps {
  value?: string; // YYYY-MM-DD
  onChange: (date: string) => void;
  label?: string;
  placeholder?: string;
  minDate?: Date;
  maxDate?: Date;
  disabled?: boolean;
  className?: string;
  error?: string;
}

type ViewMode = 'calendar' | 'monthYear';

export const DatePicker: React.FC<DatePickerProps> = ({ 
  value, 
  onChange, 
  label, 
  placeholder = "Select date",
  minDate,
  maxDate,
  disabled = false,
  className = '',
  error
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [tempDate, setTempDate] = useState<Date | undefined>(value ? startOfDay(new Date(value)) : undefined);
  const [viewMonth, setViewMonth] = useState(tempDate && isValid(tempDate) ? startOfMonth(tempDate) : startOfMonth(new Date()));
  const [yearGridStart, setYearGridStart] = useState(getYear(viewMonth) - 5);

  const handleOpen = () => {
    if (disabled) return;
    const initialDate = value ? startOfDay(new Date(value)) : undefined;
    setTempDate(initialDate);
    setViewMonth(initialDate && isValid(initialDate) ? startOfMonth(initialDate) : startOfMonth(new Date()));
    setViewMode('calendar');
    setIsOpen(true);
  };

  const handleDone = () => {
    if (tempDate && isValid(tempDate)) {
      onChange(format(tempDate, 'yyyy-MM-dd'));
    } else if (!tempDate) {
      onChange('');
    }
    setIsOpen(false);
  };

  const renderDays = () => {
    const monthStart = startOfMonth(viewMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = addDays(monthStart, -monthStart.getDay());
    const endDate = endOfWeek(monthEnd);

    const days = eachDayOfInterval({ start: startDate, end: endDate });
    const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

    return (
      <div className="animate-in fade-in duration-200">
        <div className="grid grid-cols-7 mb-2 px-1">
          {weekDays.map(wd => (
            <div key={wd} className="text-center text-[10px] font-black text-gray-400 py-1 uppercase">{wd}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 px-1">
          {days.map((day, idx) => {
            const isSel = tempDate && isSameDay(day, tempDate);
            const isMuted = !isSameMonth(day, monthStart);
            const isTdy = isToday(day);
            const dayNorm = startOfDay(day);
            const isDis = (minDate && isBefore(dayNorm, startOfDay(minDate))) ||
                          (maxDate && isAfter(dayNorm, startOfDay(maxDate)));

            return (
              <button
                key={idx}
                type="button"
                disabled={isDis}
                onClick={() => setTempDate(dayNorm)}
                className={`
                  h-9 w-9 rounded-xl flex items-center justify-center text-sm font-semibold transition-all relative outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-1
                  ${isSel ? 'bg-gray-900 text-white font-bold shadow-md z-10' : 'hover:bg-gray-100 text-gray-700'}
                  ${isMuted && !isSel ? 'opacity-25' : 'opacity-100'}
                  ${isTdy && !isSel ? 'text-blue-600 ring-1 ring-blue-100 bg-blue-50/50' : ''}
                  ${isDis ? 'cursor-not-allowed opacity-5' : 'cursor-pointer'}
                `}
              >
                {format(day, 'd')}
                {isTdy && !isSel && <div className="absolute bottom-1 w-1.5 h-1.5 bg-blue-600 rounded-full" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderMonthYearSelector = () => {
    const months = eachMonthOfInterval({ start: startOfYear(viewMonth), end: endOfYear(viewMonth) });
    const years = Array.from({ length: 12 }, (_, i) => yearGridStart + i);

    return (
      <div className="space-y-6 animate-in zoom-in-95 duration-200 px-1 py-2">
        <div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] mb-3 px-1">Select Month</p>
          <div className="grid grid-cols-4 gap-2">
            {months.map((m, i) => (
              <button
                key={i}
                onClick={() => { setViewMonth(setMonth(viewMonth, i)); setViewMode('calendar'); }}
                className={`py-3 rounded-xl text-xs font-bold transition-all focus:ring-2 focus:ring-gray-900 ${format(m, 'MMM') === format(viewMonth, 'MMM') ? 'bg-gray-900 text-white shadow-lg scale-105' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
              >
                {format(m, 'MMM')}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em]">Select Year</p>
            <div className="flex gap-1">
               <button onClick={() => setYearGridStart(y => y - 12)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400 transition-colors"><AppIcon icon={ICONS.ChevronLeft} size={14}/></button>
               <button onClick={() => setYearGridStart(y => y + 12)} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400 transition-colors"><AppIcon icon={ICONS.ChevronRight} size={14}/></button>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {years.map(y => (
              <button
                key={y}
                onClick={() => { setViewMonth(setYear(viewMonth, y)); setViewMode('calendar'); }}
                className={`py-3 rounded-xl text-xs font-bold transition-all focus:ring-2 focus:ring-gray-900 ${y === getYear(viewMonth) ? 'bg-gray-900 text-white shadow-lg scale-105' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
              >
                {y}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const formattedDisplay = value && isValid(new Date(value)) ? format(new Date(value), 'dd MMM yyyy') : '';
  const selectedText = tempDate ? format(tempDate, 'dd MMM yyyy') : 'No date selected';

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      {label && <label className="text-[13px] font-bold text-gray-600 ml-1 uppercase tracking-wide">{label}</label>}
      <button 
        type="button"
        disabled={disabled}
        onClick={handleOpen}
        className={`
          flex h-11 w-full items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 text-base ring-offset-white 
          hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-1 transition-all
          ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : 'cursor-pointer'}
          ${error ? 'border-red-500' : ''}
        `}
      >
        <AppIcon icon={ICONS.CalendarIcon} size={18} className="text-gray-400 shrink-0" />
        <span className={`flex-1 text-left truncate font-semibold ${!formattedDisplay ? 'text-gray-400 font-medium' : 'text-gray-900'}`}>
          {formattedDisplay || placeholder}
        </span>
        <AppIcon icon={ICONS.ChevronRight} size={16} className="text-gray-300 rotate-90" />
      </button>

      <Modal 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
        title={label || "Select Date"}
        size="xs"
        footer={
          <div className="flex w-full justify-between items-center px-1">
            <button 
              onClick={() => { setTempDate(undefined); }} 
              disabled={!tempDate}
              className="text-[11px] font-black text-gray-500 hover:text-red-600 uppercase tracking-[0.15em] disabled:opacity-0 transition-all focus:outline-none"
            >
              Reset
            </button>
            <div className="flex gap-3">
              <Button variant="secondary" size="sm" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={handleDone}>Done</Button>
            </div>
          </div>
        }
      >
        <div className="space-y-6">
          <div className="bg-gray-50 border border-gray-100 p-5 rounded-2xl flex items-center justify-between">
            <div className="space-y-0.5">
              <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest leading-none">Selection</p>
              <p className="text-lg font-bold text-gray-900 leading-none">{selectedText}</p>
            </div>
            {viewMode === 'calendar' && (
              <button 
                onClick={() => { setViewMonth(startOfMonth(new Date())); setTempDate(startOfDay(new Date())); }}
                className="text-[10px] font-black text-blue-600 hover:bg-blue-100 bg-blue-50 px-3 py-1.5 rounded-full transition-all uppercase tracking-widest outline-none focus:ring-2 focus:ring-blue-600"
              >
                Today
              </button>
            )}
          </div>

          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <button onClick={() => setViewMonth(m => subMonths(m, 1))} className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 transition-colors"><AppIcon icon={ICONS.ChevronLeft} size={20}/></button>
              <button 
                onClick={() => setViewMode(v => v === 'calendar' ? 'monthYear' : 'calendar')}
                className="px-4 py-1.5 hover:bg-gray-100 rounded-xl text-sm font-bold text-gray-900 transition-all flex items-center gap-2 outline-none focus:ring-2 focus:ring-gray-900"
              >
                {format(viewMonth, 'MMMM yyyy')}
                <AppIcon icon={ICONS.ChevronRight} size={14} className={`text-gray-300 transition-transform ${viewMode === 'monthYear' ? '-rotate-90' : 'rotate-90'}`} />
              </button>
              <button onClick={() => setViewMonth(m => addMonths(m, 1))} className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 transition-colors"><AppIcon icon={ICONS.ChevronRight} size={20}/></button>
            </div>
          </div>

          <div className="min-h-[300px]">
            {viewMode === 'calendar' ? renderDays() : renderMonthYearSelector()}
          </div>
        </div>
      </Modal>
      {error && <p className="text-sm text-red-600 font-bold ml-1 mt-1">{error}</p>}
    </div>
  );
};
