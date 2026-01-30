import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  useSortable,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ICONS } from '../../constants';

export type SortableThumbnailItem =
  | {
      id: string;
      kind: 'image' | 'video';
      status: 'saved';
      previewUrl: string;
      fileName?: string;
      durationSec?: number | null;
    }
  | {
      id: string;
      kind: 'image' | 'video';
      status: 'pending';
      previewUrl: string;
      progress: number;
      fileName?: string;
      error?: string;
    };

interface SortableThumbnailGridProps {
  items: SortableThumbnailItem[];
  onOrderChange: (orderedIds: string[]) => void;
  onRemove: (id: string, status: SortableThumbnailItem['status']) => void;
}

const SortableThumb: React.FC<{
  item: SortableThumbnailItem;
  index: number;
  onRemove: (id: string, status: SortableThumbnailItem['status']) => void;
}> = ({ item, index, onRemove }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    cursor: 'grab',
  };

  const orderBadge = index + 1;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0.5 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`
        relative rounded-3xl border border-slate-800 bg-slate-900/80 shadow-2xl shadow-black/30 overflow-hidden
        ${isDragging ? 'ring-2 ring-blue-500/50' : 'hover:border-slate-700'}
      `}
      {...attributes}
      {...listeners}
    >
      <div className="relative aspect-video">
        <img
          src={item.previewUrl}
          className="w-full h-full object-cover select-none pointer-events-none"
          alt={item.fileName ?? `Asset ${orderBadge}`}
        />
        {item.kind === 'video' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="rounded-full bg-slate-900/90 text-slate-100 p-2 shadow-md shadow-black/40">
              <ICONS.Video size={22} />
            </div>
          </div>
        )}
        <div className="absolute top-3 left-3 bg-slate-900/70 text-white text-[11px] font-black uppercase tracking-[0.3em] px-2 py-1 rounded-full">
          {orderBadge}
        </div>
        <button
          className="absolute top-3 right-3 text-slate-200 hover:text-white bg-slate-900/60 hover:bg-slate-900/80 rounded-full p-2 transition-colors"
          type="button"
          aria-label="Remove asset"
          onClick={(event) => {
            event.stopPropagation();
            onRemove(item.id, item.status);
          }}
        >
          <ICONS.X size={16} />
        </button>
      </div>
      <div className="px-4 py-3 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold tracking-[0.3em] uppercase text-slate-500">
          <span>{item.status === 'pending' ? 'Uploading' : item.kind}</span>
          {item.status === 'saved' && item.durationSec ? (
            <span>{item.durationSec}s</span>
          ) : null}
        </div>
        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
          {item.status === 'pending' && (
            <motion.div
              className="h-full bg-blue-500"
              initial={false}
              animate={{ width: `${item.progress}%` }}
              transition={{ duration: 0.2 }}
            />
          )}
        </div>
        {item.status === 'pending' && item.error && (
          <p className="text-[11px] text-red-400 font-bold">{item.error}</p>
        )}
      </div>
    </motion.div>
  );
};

export const SortableThumbnailGrid: React.FC<SortableThumbnailGridProps> = ({ items, onOrderChange, onRemove }) => {
  const sensors = useSensors(useSensor(PointerSensor));

  const orderedIds = useMemo(() => items.map((item) => item.id), [items]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = orderedIds.indexOf(active.id as string);
    const newIndex = orderedIds.indexOf(over.id as string);
    if (oldIndex === -1 || newIndex === -1) return;
    const next = arrayMove(orderedIds, oldIndex, newIndex);
    onOrderChange(next);
  };

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-800 bg-slate-900/70 text-center py-16 text-sm font-bold text-slate-400">
        No media yet. Upload to start building the gallery.
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={orderedIds} strategy={rectSortingStrategy}>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
          <AnimatePresence initial={false}>
            {items.map((item, index) => (
              <SortableThumb key={item.id} item={item} index={index} onRemove={(id, status) => onRemove(id, status)} />
            ))}
          </AnimatePresence>
        </div>
      </SortableContext>
    </DndContext>
  );
};
