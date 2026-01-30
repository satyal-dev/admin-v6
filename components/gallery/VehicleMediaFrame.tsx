import React from 'react';
import { AppIcon, Button } from '../UI';
import { ICONS } from '../../constants';

interface VehicleMediaFrameProps {
  coverUrl?: string;
  isVideo?: boolean;
  loading?: boolean;
  isAdmin?: boolean;
  onViewGallery: () => void;
  onManage?: () => void;
  className?: string;
}

export const VehicleMediaFrame: React.FC<VehicleMediaFrameProps> = ({
  coverUrl,
  isVideo = false,
  loading = false,
  isAdmin = false,
  onViewGallery,
  onManage,
  className = '',
}) => {
  const showManage = isAdmin && typeof onManage === 'function';

  return (
    <div className={`relative w-full ${className}`}>
      <div
        className="group relative w-full overflow-hidden rounded-3xl border border-slate-800 bg-slate-800 shadow-inner"
        style={{ paddingBottom: '66.666%' }}
        onClick={onViewGallery}
      >
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center text-slate-500">
            Loading gallery…
          </div>
        ) : coverUrl ? (
          <img
            src={coverUrl}
            alt="Vehicle media cover"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-500">
            <AppIcon icon={ICONS.Car} size={48} />
            {isAdmin && <span className="text-xs font-semibold tracking-[0.4em] uppercase">Add photos/videos</span>}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/60 opacity-0 transition duration-200 group-hover:opacity-100 pointer-events-none" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-3xl opacity-0 transition duration-200 group-hover:opacity-100">
          <div className="rounded-[24px] border border-slate-700/80 bg-slate-900/80 px-6 py-4 text-center backdrop-blur-xl shadow-2xl shadow-black/40">
            <p className="text-xs font-semibold uppercase tracking-[0.5em] text-slate-200">Vehicle gallery</p>
            <Button
              variant="primary"
              size="md"
              className="mt-2 px-6"
              onClick={(event) => {
                event.stopPropagation();
                onViewGallery();
              }}
            >
              View gallery
            </Button>
            {showManage && (
              <Button
                variant="ghost"
                size="md"
                className="mt-2 px-6"
                onClick={(event) => {
                  event.stopPropagation();
                  onManage();
                }}
              >
                Manage
              </Button>
            )}
          </div>
        </div>
        {showManage && (
          <button
            type="button"
            aria-label="Manage gallery"
            className="pointer-events-auto absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 bg-slate-900/90 text-slate-200 shadow-lg shadow-black/30 transition hover:text-slate-50 hover:border-blue-500/40"
            onClick={(event) => {
              event.stopPropagation();
              onManage();
            }}
          >
            <ICONS.Edit size={16} />
          </button>
        )}
      </div>
    </div>
  );
};
