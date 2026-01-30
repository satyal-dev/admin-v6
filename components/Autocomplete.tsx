import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  useFloating,
  offset,
  flip,
  size,
  autoUpdate,
  useRole,
  useDismiss,
  useId,
  useInteractions,
  FloatingPortal,
  FloatingFocusManager,
} from '@floating-ui/react';
import { ICONS } from '../constants';
import { AppIcon, Badge } from './UI';

export interface AutocompleteOption {
  id: string;
  label: string;
  sublabel?: string;
  status?: string;
  icon?: React.ElementType;
  data: any;
}

export interface AutocompleteProps {
  label?: string;
  placeholder?: string;
  options: AutocompleteOption[];
  onSelect: (option: AutocompleteOption) => void;
  error?: string;
  value?: string;
  onClear?: () => void;
  className?: string;
  sections?: {
    recent?: AutocompleteOption[];
    recentlyCreated?: AutocompleteOption[];
  };
  icon?: React.ElementType;
}

export const Autocomplete: React.FC<AutocompleteProps> = ({
  label,
  placeholder = "Search...",
  options,
  onSelect,
  error,
  value,
  onClear,
  className = "",
  sections,
  icon: LeadingIcon = ICONS.Search,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    middleware: [
      offset(8),
      flip(),
      size({
        apply({ rects, elements }) {
          Object.assign(elements.floating.style, {
            width: `${rects.reference.width}px`,
            maxHeight: '320px',
          });
        },
        padding: 10,
      }),
    ],
    whileElementsMounted: autoUpdate,
  });

  const dismiss = useDismiss(context);
  const role = useRole(context, { role: 'listbox' });
  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([
    dismiss,
    role,
  ]);

  const filteredOptions = useMemo(() => {
    if (!inputValue) return options;
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(inputValue.toLowerCase()) ||
      opt.sublabel?.toLowerCase().includes(inputValue.toLowerCase()) ||
      opt.id.toLowerCase().includes(inputValue.toLowerCase())
    );
  }, [inputValue, options]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (!isOpen) {
        if (event.key === 'ArrowDown') setIsOpen(true);
        return;
      }

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setActiveIndex((prev) =>
            prev === null || prev === filteredOptions.length - 1 ? 0 : prev + 1
          );
          break;
        case 'ArrowUp':
          event.preventDefault();
          setActiveIndex((prev) =>
            prev === null || prev === 0 ? filteredOptions.length - 1 : prev - 1
          );
          break;
        case 'Enter':
          event.preventDefault();
          if (activeIndex !== null && filteredOptions[activeIndex]) {
            onSelect(filteredOptions[activeIndex]);
            setIsOpen(false);
            setInputValue('');
          }
          break;
        case 'Escape':
          setIsOpen(false);
          break;
      }
    },
    [isOpen, activeIndex, filteredOptions, onSelect]
  );

  return (
    <div className={`w-full space-y-2 relative ${className}`}>
      {label && (
        <label className="text-sm font-bold text-slate-300 ml-0.5 uppercase tracking-wide">
          {label}
        </label>
      )}
      <div className="relative group" ref={refs.setReference}>
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors">
          <AppIcon icon={LeadingIcon} size={20} />
        </div>
        <input
          {...getReferenceProps({
            value: inputValue,
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
              setInputValue(e.target.value);
              setIsOpen(true);
              setActiveIndex(0);
            },
            onFocus: () => setIsOpen(true),
            onKeyDown: handleKeyDown,
            placeholder,
            className: `
              flex h-11 w-full rounded-lg border border-slate-800 bg-slate-900/80 pl-11 pr-10 py-2.5 text-base 
              focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 hover:border-slate-700 transition-shadow shadow-inner shadow-black/10 focus:shadow-blue-500/10 motion-reduce:transition-none
              transition-all ${error ? 'border-red-500' : ''}
            `,
          })}
        />
        {(inputValue || value) && (
          <button
            type="button"
            onClick={() => {
              setInputValue('');
              onClear?.();
              setIsOpen(false);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-300 p-1"
          >
            <AppIcon icon={ICONS.X} size={16} strokeWidth={2.5} />
          </button>
        )}
      </div>

      {isOpen && (
        <FloatingPortal>
          <FloatingFocusManager context={context} initialFocus={-1} modal={false}>
            <div
              {...getFloatingProps({
                ref: refs.setFloating,
                style: floatingStyles,
                className: "z-[100] bg-slate-900/95 border border-slate-800/80 rounded-xl shadow-2xl shadow-black/50 overflow-hidden pointer-events-auto backdrop-blur-sm",
              })}
            >
              <div className="max-h-[300px] overflow-y-auto custom-scrollbar p-1.5 space-y-1">
                {filteredOptions.length > 0 ? (
                  <>
                    {!inputValue && sections?.recent && sections.recent.length > 0 && (
                      <div className="mb-2">
                        <div className="px-2 py-1.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Recent</div>
                        {sections.recent.map((opt, idx) => (
                          <AutocompleteItem
                            key={`recent-${opt.id}`}
                            option={opt}
                            active={activeIndex === idx}
                            {...getItemProps({
                              onClick: () => {
                                onSelect(opt);
                                setIsOpen(false);
                                setInputValue('');
                              },
                              onMouseEnter: () => setActiveIndex(idx),
                            })}
                          />
                        ))}
                      </div>
                    )}
                    
                    <div className="px-2 py-1.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                      {inputValue ? 'Results' : 'Suggestions'}
                    </div>
                    {filteredOptions.map((opt, idx) => (
                      <AutocompleteItem
                        key={opt.id}
                        option={opt}
                        active={activeIndex === idx}
                        {...getItemProps({
                          onClick: () => {
                            onSelect(opt);
                            setIsOpen(false);
                            setInputValue('');
                          },
                          onMouseEnter: () => setActiveIndex(idx),
                        })}
                      />
                    ))}
                  </>
                ) : (
                  <div className="py-8 text-center text-slate-500">
                    <AppIcon icon={ICONS.Search} size={32} className="mx-auto mb-2 opacity-20" />
                    <p className="text-sm font-medium">No results found</p>
                  </div>
                )}
              </div>
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
      {error && <p className="text-sm text-red-600 font-bold ml-1">{error}</p>}
    </div>
  );
};

interface AutocompleteItemProps extends React.HTMLAttributes<HTMLDivElement> {
  option: AutocompleteOption;
  active: boolean;
}

const AutocompleteItem = React.forwardRef<HTMLDivElement, AutocompleteItemProps>(
  ({ option, active, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="option"
        aria-selected={active}
        className={`
          flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all
          ${active ? 'bg-blue-600/90 text-white shadow-lg shadow-blue-500/25' : 'hover:bg-slate-900 text-slate-100'}
        `}
        {...props}
      >
        <div className={`
          w-9 h-9 rounded-lg flex items-center justify-center shrink-0
          ${active ? 'bg-blue-500/15 text-blue-50' : 'bg-slate-900/80'}
        `}>
          <AppIcon 
            icon={option.icon || ICONS.Users} 
            size={18} 
            className={active ? 'text-white' : 'text-slate-400'} 
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className={`text-sm font-bold truncate ${active ? 'text-white' : 'text-slate-100'}`}>
              {option.label}
            </p>
            {option.status && (
              <Badge variant={option.status === 'Active' || option.status === 'Available' ? 'success' : 'neutral'}>
                {option.status}
              </Badge>
            )}
          </div>
          {option.sublabel && (
            <p className={`text-[11px] font-semibold truncate ${active ? 'text-blue-100' : 'text-slate-500'}`}>
              {option.sublabel}
            </p>
          )}
        </div>
      </div>
    );
  }
);
