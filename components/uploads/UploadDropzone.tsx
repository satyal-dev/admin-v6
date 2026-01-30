import React, { useRef, useState } from 'react';
import { ICONS } from '../../constants';
import { AppIcon } from '../UI';

interface UploadDropzoneProps {
  label?: string;
  description?: string;
  accept?: string;
  maxSizeMB?: number;
  multiple?: boolean;
  disabled?: boolean;
  error?: string | null;
  onFilesSelected: (files: File[]) => void;
}

export const UploadDropzone: React.FC<UploadDropzoneProps> = ({
  label,
  description,
  accept = 'image/*',
  maxSizeMB = 10,
  multiple = false,
  disabled = false,
  error,
  onFilesSelected,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    onFilesSelected(Array.from(fileList));
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="space-y-2">
      {label && (
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-slate-200 uppercase tracking-wide">{label}</p>
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
            Max {maxSizeMB}MB
          </p>
        </div>
      )}
      {description && (
        <p className="text-xs text-slate-500 font-medium">{description}</p>
      )}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (disabled) return;
          handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-2xl border-2 border-dashed p-6 transition-all ${
          disabled
            ? 'cursor-not-allowed bg-slate-900/60 border-slate-800 text-slate-400'
            : isDragging
              ? 'border-blue-500/70 bg-blue-500/10 shadow-lg shadow-blue-500/20'
              : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
        }`}
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${isDragging ? 'bg-blue-600/90 text-white shadow-blue-500/30 shadow-lg' : 'bg-slate-800 text-slate-500'}`}>
            <AppIcon icon={ICONS.Plus} size={22} />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-100">
              Drag & drop files here
            </p>
            <p className="text-xs text-slate-500 font-medium">
              or
              <button
                type="button"
                className="ml-1 text-blue-300 font-bold hover:text-blue-200"
                onClick={() => inputRef.current?.click()}
                disabled={disabled}
              >
                browse files
              </button>
            </p>
          </div>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            Supported: {accept}
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          multiple={multiple}
          accept={accept}
          onChange={(e) => handleFiles(e.target.files)}
          disabled={disabled}
        />
      </div>
      {error && (
        <div className="text-xs font-bold text-red-400">{error}</div>
      )}
    </div>
  );
};
