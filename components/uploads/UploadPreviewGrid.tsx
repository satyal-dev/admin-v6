import React, { useRef } from 'react';
import { ICONS } from '../../constants';
import { AppIcon } from '../UI';
import type { UploadedFile, UploadingFile } from '../../lib/hooks/useUploader';

interface UploadPreviewGridProps {
  files: UploadedFile[];
  uploading?: UploadingFile[];
  onRemove?: (file: UploadedFile) => void;
  onReplace?: (file: UploadedFile, next: File) => void;
  onView?: (index: number) => void;
  draggable?: boolean;
  onDragStart?: (index: number) => void;
  onDragOver?: (index: number) => void;
  onDrop?: (index: number) => void;
  highlightIndex?: number | null;
  dragOverIndex?: number | null;
}

export const UploadPreviewGrid: React.FC<UploadPreviewGridProps> = ({
  files,
  uploading = [],
  onRemove,
  onReplace,
  onView,
  draggable = false,
  onDragStart,
  onDragOver,
  onDrop,
  highlightIndex = null,
  dragOverIndex = null,
}) => {
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleReplace = (file: UploadedFile) => {
    const ref = inputRefs.current[file.url];
    if (ref) ref.click();
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {files.map((file, index) => {
        const isThumbnail = highlightIndex === index;
        const isDragOver = dragOverIndex === index;
        return (
          <div
            key={`${file.url}-${index}`}
            className={`group relative rounded-2xl border ${isDragOver ? 'border-blue-500/70 bg-blue-500/10 shadow-lg shadow-blue-500/20' : 'border-slate-800 bg-slate-900/80'} overflow-hidden`}
            draggable={draggable}
            onDragStart={(e) => {
              if (!draggable) return;
              e.dataTransfer.effectAllowed = 'move';
              onDragStart?.(index);
            }}
            onDragOver={(e) => {
              if (!draggable) return;
              e.preventDefault();
              onDragOver?.(index);
            }}
            onDrop={(e) => {
              if (!draggable) return;
              e.preventDefault();
              onDrop?.(index);
            }}
          >
            {(file.type === 'image' || file.type === 'video') && (
              <button
                type="button"
                className="absolute inset-0"
                onClick={() => onView?.(index)}
                aria-label={`View ${file.filename}`}
              />
            )}
            {file.type === 'image' && (
              <img src={file.url} alt={file.filename} className="h-32 w-full object-cover" />
            )}
            {file.type === 'video' && (
              <div className="h-32 w-full bg-slate-900/5 flex items-center justify-center">
                <AppIcon icon={ICONS.Video} size={26} className="text-slate-500" />
              </div>
            )}
            {file.type === 'file' && (
              <div className="h-32 w-full bg-slate-900 flex flex-col items-center justify-center gap-2">
                <AppIcon icon={ICONS.FileText} size={26} className="text-slate-500" />
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">File</span>
              </div>
            )}

            {isThumbnail && (
              <span className="absolute top-3 left-3 px-2 py-1 text-[10px] font-black uppercase tracking-wider rounded-full bg-slate-900 text-white">Thumbnail</span>
            )}

            <div className="p-3 space-y-2">
              <p className="text-xs font-bold text-slate-200 truncate">{file.filename}</p>
              <div className="flex items-center gap-2">
                {file.type === 'file' && (
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-200"
                  >
                    View
                  </a>
                )}
                {onRemove && (
                  <button
                    type="button"
                    onClick={() => onRemove(file)}
                    className="text-[10px] font-black uppercase tracking-widest text-red-400 hover:text-red-300"
                  >
                    Remove
                  </button>
                )}
                {onReplace && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleReplace(file)}
                      className="text-[10px] font-black uppercase tracking-widest text-blue-300 hover:text-blue-200"
                    >
                      Replace
                    </button>
                    <input
                      ref={(el) => (inputRefs.current[file.url] = el)}
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const next = e.target.files?.[0];
                        if (next) onReplace(file, next);
                      }}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {uploading.map((file) => (
        <div key={file.id} className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden">
          <div className="h-32 w-full flex items-center justify-center">
            <AppIcon icon={ICONS.Plus} size={24} className="text-slate-500" />
          </div>
          <div className="p-3 space-y-2">
            <p className="text-xs font-bold text-slate-300 truncate">Uploading {file.filename}</p>
            <progress value={file.progress} max={100} className="w-full h-1.5" />
          </div>
        </div>
      ))}
    </div>
  );
};
