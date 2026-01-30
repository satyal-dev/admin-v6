import React from 'react';

export interface LightboxItem {
  id: string;
  kind: 'image' | 'video';
  processed_url: string;
  thumb_url: string;
}

interface ThumbnailStripProps {
  items: LightboxItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

export const ThumbnailStrip: React.FC<ThumbnailStripProps> = ({ items, activeIndex, onSelect }) => (
  <div className="flex gap-3 overflow-x-auto overflow-y-hidden py-3 px-4 no-scrollbar">
    {items.map((item, index) => {
      const isActive = index === activeIndex;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(index)}
          className={`
            relative rounded-2xl border transition-all duration-200 focus-visible:outline focus-visible:outline-2
            ${isActive ? 'border-blue-500 ring-1 ring-blue-400' : 'border-white/40 hover:border-blue-400'}
          `}
        >
          <span className="absolute bottom-1 right-1 text-[10px] font-black uppercase tracking-[0.35em] text-white bg-slate-900/70 px-2 py-0.5 rounded-full">
            {index + 1}
          </span>
          <img
            src={item.thumb_url}
            alt={`Thumbnail ${index + 1}`}
            className="h-20 w-28 object-cover rounded-2xl"
            loading="lazy"
          />
        </button>
      );
    })}
  </div>
);
