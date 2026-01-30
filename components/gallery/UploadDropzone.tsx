import React, { useRef, useState, DragEvent, ChangeEvent } from 'react';
import { Button } from '../UI';
import { ICONS } from '../../constants';

const ACCEPTED_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'video/mp4',
  'video/quicktime',
  'video/webm',
].join(',');

interface UploadDropzoneProps {
  onFilesAdded: (files: File[]) => void;
  disabled?: boolean;
}

export const UploadDropzone: React.FC<UploadDropzoneProps> = ({ onFilesAdded, disabled }) => {
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerBrowse = () => {
    if (disabled) return;
    fileInputRef.current?.click();
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (disabled) return;
    setDragging(false);
    const files = Array.from(event.dataTransfer.files);
    if (files.length) {
      onFilesAdded(files);
    }
  };

  const handleSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;
    onFilesAdded(Array.from(files));
    event.target.value = '';
  };

  return (
    <section
      className={`
        relative rounded-3xl border border-slate-800 bg-slate-900/80 backdrop-blur-xl shadow-2xl shadow-black/30 p-8 text-center transition-all duration-200
        ${dragging ? 'border-blue-500/70 bg-blue-500/10 shadow-blue-500/20' : 'hover:border-slate-700'}
        ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
      `}
      onDragEnter={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (!disabled && (event.key === 'Enter' || event.key === ' ')) {
          triggerBrowse();
        }
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={ACCEPTED_TYPES}
        className="hidden"
        onChange={handleSelect}
      />
      <div className="flex flex-col items-center gap-3">
        <div
          className={`
            w-12 h-12 rounded-2xl border-2 border-dashed ${dragging ? 'border-blue-500/80' : 'border-slate-700'}
            flex items-center justify-center text-blue-300 bg-slate-900/90 shadow-inner shadow-black/10
          `}
        >
          <ICONS.Camera size={24} />
        </div>
        <p className="text-lg font-bold text-slate-200 tracking-tight">
          {dragging ? 'Drop to upload' : 'Drag & drop photos or videos'}
        </p>
        <p className="text-sm text-slate-500">
          Images up to 12MB, videos up to 120MB. HEIC and web formats supported.
        </p>
        <Button
          variant="primary"
          size="md"
          className="px-6 mt-2"
          type="button"
          onClick={triggerBrowse}
          disabled={disabled}
        >
          Browse files
        </Button>
      </div>
    </section>
  );
};
