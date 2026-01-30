import React, { useMemo, useState } from 'react';
import { UploadDropzone } from './UploadDropzone';
import { UploadPreviewGrid } from './UploadPreviewGrid';
import { ImageLightboxViewer } from './ImageLightboxViewer';
import { useUploader, UploadedFile, UploadingFile } from '../../lib/hooks/useUploader';

interface UploadFieldProps {
  label: string;
  description?: string;
  accept?: string;
  maxSizeMB?: number;
  multiple?: boolean;
  value: UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
  folder?: string;
  onUploadingChange?: (isUploading: boolean) => void;
}

export const UploadField: React.FC<UploadFieldProps> = ({
  label,
  description,
  accept = 'image/*',
  maxSizeMB = 10,
  multiple = false,
  value,
  onChange,
  folder,
  onUploadingChange,
}) => {
  const { uploadFiles, uploading, error } = useUploader({
    accept,
    maxSizeMB,
    folder: folder || 'app',
  });
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const isUploading = Object.keys(uploading).length > 0;

  React.useEffect(() => {
    onUploadingChange?.(isUploading);
  }, [isUploading, onUploadingChange]);

  const handleUpload = async (files: File[]) => {
    const uploaded = await uploadFiles(files);
    if (!uploaded.length) return;
    if (multiple) {
      onChange([...value, ...uploaded]);
    } else {
      onChange([uploaded[0]]);
    }
  };

  const handleRemove = (file: UploadedFile) => {
    onChange(value.filter(v => v.url !== file.url));
  };

  const handleReplace = async (file: UploadedFile, next: File) => {
    const uploaded = await uploadFiles([next]);
    if (!uploaded.length) return;
    onChange(value.map(v => (v.url === file.url ? uploaded[0] : v)));
  };

  const previewFiles = useMemo(
    () => value.filter(v => v.type === 'image' || v.type === 'video'),
    [value]
  );

  const handleView = (index: number) => {
    const target = value[index];
    const nextIndex = previewFiles.findIndex(v => v.url === target.url);
    if (nextIndex === -1) return;
    setLightboxIndex(nextIndex);
    setIsLightboxOpen(true);
  };

  return (
    <div className="space-y-4">
      <UploadDropzone
        label={label}
        description={description}
        accept={accept}
        maxSizeMB={maxSizeMB}
        multiple={multiple}
        onFilesSelected={handleUpload}
        error={error}
      />
      {(value.length > 0 || Object.keys(uploading).length > 0) && (
        <UploadPreviewGrid
          files={value}
          uploading={Object.values(uploading) as UploadingFile[]}
          onRemove={handleRemove}
          onReplace={handleReplace}
          onView={handleView}
        />
      )}
      <ImageLightboxViewer
        isOpen={isLightboxOpen}
        files={previewFiles}
        startIndex={lightboxIndex}
        onClose={() => setIsLightboxOpen(false)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
};
