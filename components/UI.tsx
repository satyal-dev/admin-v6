
import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ICONS } from '../constants';
import { LucideProps } from 'lucide-react';
import Cropper from 'react-easy-crop';

// --- ICON WRAPPER ---
interface AppIconProps extends LucideProps {
  icon: React.ElementType;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export const AppIcon: React.FC<AppIconProps> = ({ 
  icon: IconComponent, 
  size = 18, 
  strokeWidth = 2, 
  className = '',
  ...props 
}) => (
  <IconComponent 
    size={size} 
    strokeWidth={strokeWidth} 
    className={`shrink-0 align-middle ${className}`} 
    {...props} 
  />
);

// --- PAGE WRAPPERS ---
export const PageContainer: React.FC<{ children: React.ReactNode; variant?: 'list' | 'form' | 'details'; className?: string }> = ({ 
  children, 
  variant = 'list', 
  className = '' 
}) => {
  const widths = {
    list: 'max-w-[1400px]', 
    form: 'max-w-[1024px]', 
    details: 'max-w-[1400px]' 
  };
  return (
    <div className={`${widths[variant]} mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-12 ${className}`}>
      {children}
    </div>
  );
};

export const PageHeader: React.FC<{ 
  title: string; 
  description?: string; 
  actions?: React.ReactNode;
  backAction?: () => void;
}> = ({ title, description, actions, backAction }) => (
  <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-8 pb-2">
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        {backAction && (
          <button 
            onClick={backAction}
            className="p-1.5 -ml-1.5 rounded-md hover:bg-gray-100 text-gray-500 transition-colors"
            aria-label="Go back"
          >
            <AppIcon icon={ICONS.ChevronLeft} size={20} strokeWidth={2.5} />
          </button>
        )}
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          {title}
        </h1>
      </div>
      {description && <p className="text-base text-gray-500 font-medium max-w-2xl leading-relaxed">{description}</p>}
    </div>
    {actions && <div className="flex items-center gap-3 shrink-0 no-print">{actions}</div>}
  </header>
);

// --- BUTTON ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline' | 'social';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  icon?: React.ReactNode;
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  icon,
  isLoading,
  disabled,
  ...props 
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none rounded-xl gap-2.5 shrink-0 select-none active:scale-[0.98]';
  
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm border border-transparent',
    secondary: 'bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 shadow-sm',
    outline: 'border border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-900',
    ghost: 'hover:bg-gray-100 text-gray-600 border border-transparent',
    danger: 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-100',
    social: 'bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 shadow-sm',
  };

  const sizes = {
    sm: 'h-9 px-3.5 text-sm',
    md: 'h-11 px-5 text-base',
    lg: 'h-13 px-7 text-lg',
    xl: 'h-14 px-8 text-lg font-bold',
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} 
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <div className="w-5 h-5 border-2 border-current/30 border-t-current rounded-full animate-spin" />
      ) : (
        <>
          {icon && <span className="shrink-0">{icon}</span>}
          {children}
        </>
      )}
    </button>
  );
};

// --- INPUT ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ label, error, icon, className = '', ...props }) => {
  return (
    <div className="w-full space-y-2">
      {label && <label className="text-sm font-bold text-gray-600 ml-0.5 uppercase tracking-wide">{label}</label>}
      <div className="relative group">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors">
            {icon}
          </div>
        )}
        <input
          className={`
            flex h-12 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base ring-offset-white 
            placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
            disabled:cursor-not-allowed disabled:opacity-50 transition-all
            ${icon ? 'pl-12' : ''}
            ${error ? 'border-red-500 focus:ring-red-500/10' : ''}
            ${className}
          `}
          {...props}
        />
      </div>
      {error && <p className="text-sm text-red-600 font-bold ml-0.5 mt-1">{error}</p>}
    </div>
  );
};

// --- SEGMENTED CONTROL ---
interface SegmentedControlProps {
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export const SegmentedControl: React.FC<SegmentedControlProps> = ({ options, value, onChange, className = '' }) => {
  const activeIndex = options.findIndex(opt => opt.value === value);
  const widthPercentage = 100 / options.length;

  return (
    <div className={`relative flex bg-gray-100 p-1 rounded-xl w-full h-12 ${className}`}>
      {/* Background Slider */}
      <div 
        className="absolute top-1 bottom-1 bg-white rounded-lg shadow-sm transition-all duration-300 ease-out"
        style={{ 
          width: `calc(${widthPercentage}% - 8px)`, 
          left: `calc(${activeIndex * widthPercentage}% + 4px)` 
        }}
      />
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`relative z-10 flex-1 text-sm font-bold transition-colors ${value === opt.value ? 'text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
};

// --- CARD ---
export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden ${className}`}>
    {children}
  </div>
);

// --- BADGE ---
export const Badge: React.FC<{ children: React.ReactNode; variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral' }> = ({ children, variant = 'neutral' }) => {
  const variants = {
    success: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    warning: 'bg-amber-50 text-amber-700 border-amber-100',
    danger: 'bg-red-50 text-red-700 border-red-100',
    info: 'bg-blue-50 text-blue-700 border-blue-100',
    neutral: 'bg-gray-50 text-gray-600 border-gray-200',
  };
  return (
    <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-tight border ${variants[variant]}`}>
      {children}
    </span>
  );
};

// --- TABLE ---
export const Table: React.FC<{ headers: string[]; children: React.ReactNode }> = ({ headers, children }) => (
  <div className="w-full overflow-x-auto">
    <table className="w-full text-left border-collapse min-w-[800px]">
      <thead>
        <tr className="border-b border-gray-100 bg-gray-50/50">
          {headers.map((h, i) => (
            <th key={i} className="px-6 py-4 text-xs font-bold uppercase tracking-[0.1em] text-gray-400 whitespace-nowrap">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-50">
        {children}
      </tbody>
    </table>
  </div>
);

// --- MODAL ---
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md', footer }) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  
  const sizeClasses = {
    xs: 'max-w-sm',
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    '2xl': 'max-w-6xl',
    '3xl': 'max-w-7xl'
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm transition-opacity duration-150">
      <div 
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        className={`bg-white rounded-2xl shadow-2xl w-full ${sizeClasses[size]} overflow-hidden border border-gray-200 flex flex-col max-h-[90vh] transition-all duration-150 scale-100`}
      >
        <div className="px-8 py-5 border-b border-gray-100 flex items-center justify-between shrink-0 bg-gray-50/30">
          <h3 className="text-xl font-bold text-gray-900 tracking-tight">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-400 hover:text-gray-900"><AppIcon icon={ICONS.X} size={20} strokeWidth={2.5} /></button>
        </div>
        <div className="p-8 overflow-y-auto min-h-0">{children}</div>
        {footer && <div className="px-8 py-5 border-t border-gray-100 bg-gray-50 flex justify-end gap-4 shrink-0">{footer}</div>}
      </div>
    </div>
  );
};

// --- EMPTY STATE ---
export const EmptyState: React.FC<{ title: string; description: string; action?: React.ReactNode; icon?: React.ElementType }> = ({ title, description, action, icon: IconComponent }) => (
  <div className="flex flex-col items-center justify-center py-20 px-8 text-center">
    <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300 mb-6 border border-gray-100">
      {IconComponent ? <AppIcon icon={IconComponent} size={40} /> : <AppIcon icon={ICONS.Search} size={40} />}
    </div>
    <h3 className="text-xl font-bold text-gray-900 tracking-tight mb-2">{title}</h3>
    <p className="text-base text-gray-500 font-medium max-w-lg mb-8 leading-relaxed">{description}</p>
    {action}
  </div>
);

// --- IMAGE CROPPER MODAL ---
interface ImageCropperModalProps {
  isOpen: boolean;
  onClose: () => void;
  image: string | null;
  onCropComplete: (croppedImage: string) => void;
}

export const ImageCropperModal: React.FC<ImageCropperModalProps> = ({ isOpen, onClose, image, onCropComplete }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

  const onCropChange = useCallback((crop: { x: number, y: number }) => setCrop(crop), []);
  const onZoomChange = useCallback((zoom: number) => setZoom(zoom), []);
  const onCropAreaChange = useCallback((_: any, croppedAreaPixels: any) => setCroppedAreaPixels(croppedAreaPixels), []);

  const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener('load', () => resolve(image));
      image.addEventListener('error', (error) => reject(error));
      image.setAttribute('crossOrigin', 'anonymous');
      image.src = url;
    });

  const getCroppedImg = async (imageSrc: string, pixelCrop: any): Promise<string> => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) return '';

    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );

    return canvas.toDataURL('image/jpeg');
  };

  const handleSave = async () => {
    if (!image || !croppedAreaPixels) return;
    try {
      const cropped = await getCroppedImg(image, croppedAreaPixels);
      onCropComplete(cropped);
      onClose();
    } catch (e) {
      console.error(e);
      alert('Failed to crop image');
    }
  };

  if (!isOpen || !image) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Update Avatar" size="md" footer={
      <div className="flex gap-3">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave}>Save Avatar</Button>
      </div>
    }>
      <div className="space-y-6">
        <div className="relative w-full aspect-square bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
          <Cropper
            image={image}
            crop={crop}
            zoom={zoom}
            aspect={1}
            onCropChange={onCropChange}
            onCropComplete={onCropAreaChange}
            onZoomChange={onZoomChange}
          />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold text-gray-500 uppercase tracking-widest">
            <span>Zoom</span>
            <span>{Math.round(zoom * 100)}%</span>
          </div>
          <input
            type="range"
            value={zoom}
            min={1}
            max={3}
            step={0.1}
            aria-labelledby="Zoom"
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
        </div>
      </div>
    </Modal>
  );
};

// --- FILE DROPZONE ---
interface FileDropzoneProps {
  label: string;
  onFileChange: (base64: string) => void;
  initialImage?: string;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({ label, onFileChange, initialImage }) => {
  const [preview, setPreview] = useState<string | undefined>(initialImage);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPreview(result);
      onFileChange(result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-bold text-gray-600 uppercase tracking-wide">{label}</label>
      <div 
        onClick={() => inputRef.current?.click()}
        className="relative aspect-[1.58/1] rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all overflow-hidden group"
      >
        {preview ? (
          <img src={preview} alt={label} className="w-full h-full object-cover" />
        ) : (
          <>
            <AppIcon icon={ICONS.Camera} size={32} className="text-gray-300 mb-2" />
            <span className="text-xs font-bold text-gray-400 uppercase">Click to upload</span>
          </>
        )}
        <input 
          type="file" 
          ref={inputRef} 
          className="hidden" 
          accept="image/*"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} 
        />
      </div>
    </div>
  );
};

// --- MULTI IMAGE UPLOAD ---
interface MultiImageUploadProps {
  label: string;
  initialImages?: string[];
  onFilesChange: (images: string[]) => void;
}

export const MultiImageUpload: React.FC<MultiImageUploadProps> = ({ label, initialImages = [], onFilesChange }) => {
  const [images, setImages] = useState<string[]>(initialImages);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList) => {
    const newImages: string[] = [...images];
    let processedCount = 0;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        newImages.push(reader.result as string);
        processedCount++;
        if (processedCount === files.length) {
          setImages(newImages);
          onFilesChange(newImages);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    onFilesChange(newImages);
  };

  return (
    <div className="space-y-4">
      <label className="text-sm font-bold text-gray-600 uppercase tracking-wide">{label}</label>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {images.map((img, idx) => (
          <div key={idx} className="relative aspect-video rounded-xl border border-gray-100 overflow-hidden group">
            <img src={img} alt={`${label} ${idx}`} className="w-full h-full object-cover" />
            <button 
              type="button"
              onClick={() => removeImage(idx)}
              className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-all"
            >
              <AppIcon icon={ICONS.X} size={14} />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="aspect-video rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 flex flex-col items-center justify-center hover:border-blue-500 hover:bg-blue-50 transition-all text-gray-400"
        >
          <AppIcon icon={ICONS.Plus} size={24} />
          <span className="text-[10px] font-bold uppercase mt-1">Add Photo</span>
        </button>
      </div>
      <input 
        type="file" 
        ref={inputRef} 
        multiple 
        className="hidden" 
        accept="image/*"
        onChange={(e) => e.target.files && handleFiles(e.target.files)} 
      />
    </div>
  );
};

// --- FORM FOOTER ---
interface FormFooterProps {
  onBack: () => void;
  onNext: () => void;
  isFirstStep?: boolean;
  isLastStep?: boolean;
  isSubmitting?: boolean;
  maxWidth?: string;
}

export const FormFooter: React.FC<FormFooterProps> = ({ 
  onBack, 
  onNext, 
  isFirstStep, 
  isLastStep, 
  isSubmitting,
  maxWidth = "max-w-4xl"
}) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 lg:left-72 bg-white/80 backdrop-blur-md border-t border-gray-100 p-4 md:p-6 z-40 no-print">
      <div className={`${maxWidth} mx-auto flex items-center justify-between gap-4`}>
        <Button 
          variant="secondary" 
          onClick={onBack}
          icon={<AppIcon icon={ICONS.ChevronLeft} size={18} />}
          disabled={isSubmitting}
        >
          {isFirstStep ? 'Cancel' : 'Back'}
        </Button>
        <Button 
          onClick={onNext}
          isLoading={isSubmitting}
          className="min-w-[120px]"
        >
          {isLastStep ? 'Complete & Save' : 'Continue'}
          {!isLastStep && <AppIcon icon={ICONS.ChevronRight} size={18} />}
        </Button>
      </div>
    </div>
  );
};

// --- MEDIA UPLOAD (SMART COMPONENT FOR PHOTOS/VIDEOS) ---
export interface MediaAttachment {
  url: string;
  type: 'image' | 'video';
  filename: string;
  size?: number;
  createdAt: string;
}

interface MediaUploadProps {
  label: string;
  onFilesChange: (files: MediaAttachment[]) => void;
  initialFiles?: MediaAttachment[];
}

export const MediaUpload: React.FC<MediaUploadProps> = ({ label, onFilesChange, initialFiles = [] }) => {
  const [files, setFiles] = useState<MediaAttachment[]>(initialFiles);
  const [uploading, setUploading] = useState<{[key: string]: number}>({});
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    /* Fix: Type selectedFiles as File[] to resolve 'unknown' property errors */
    const selectedFiles: File[] = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const newAttachments: MediaAttachment[] = [];
    
    for (const file of selectedFiles) {
      const id = Math.random().toString(36).substr(2, 9);
      // Simulate progress
      setUploading(prev => ({ ...prev, [id]: 10 }));
      
      const isVideo = file.type.startsWith('video/');
      const isImage = file.type.startsWith('image/');
      
      if (!isVideo && !isImage) continue;

      const reader = new FileReader();
      const uploadPromise = new Promise<string>((resolve) => {
        reader.onload = () => {
          setUploading(prev => ({ ...prev, [id]: 100 }));
          setTimeout(() => {
             setUploading(prev => {
                const copy = { ...prev };
                delete copy[id];
                return copy;
             });
             resolve(reader.result as string);
          }, 500);
        };
      });
      
      reader.readAsDataURL(file);
      const url = await uploadPromise;

      const attachment: MediaAttachment = {
        url,
        type: isVideo ? 'video' : 'image',
        filename: file.name,
        size: file.size,
        createdAt: new Date().toISOString(),
      };
      
      newAttachments.push(attachment);
    }

    const updated = [...files, ...newAttachments];
    setFiles(updated);
    onFilesChange(updated);
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeFile = (idx: number) => {
    const updated = files.filter((_, i) => i !== idx);
    setFiles(updated);
    onFilesChange(updated);
  };

  return (
    <div className="space-y-4">
      <label className="text-sm font-bold text-gray-600 uppercase tracking-wide">{label}</label>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {files.map((file, idx) => (
          <div key={idx} className="relative aspect-square rounded-2xl border border-gray-100 overflow-hidden group bg-gray-100">
            {file.type === 'image' ? (
              <img src={file.url} alt={file.filename} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-blue-600">
                {/* Fix: reference ICONS.Video from constants */}
                <AppIcon icon={ICONS.Video} size={32} />
                <span className="text-[10px] font-black uppercase mt-1">Video</span>
                <video src={file.url} className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none" />
              </div>
            )}
            <button 
              type="button"
              onClick={() => removeFile(idx)}
              className="absolute top-2 right-2 p-1.5 bg-gray-900/60 text-white rounded-lg backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all"
            >
              <AppIcon icon={ICONS.X} size={14} strokeWidth={3} />
            </button>
            <div className="absolute inset-x-0 bottom-0 p-1.5 bg-black/40 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all">
               <p className="text-[9px] text-white truncate font-bold uppercase tracking-tight">{file.filename}</p>
            </div>
          </div>
        ))}
        
        {Object.keys(uploading).length > 0 && Object.entries(uploading).map(([id, prog]) => (
          <div key={id} className="aspect-square rounded-2xl border border-gray-100 overflow-hidden bg-gray-50 flex flex-col items-center justify-center p-4">
             <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden mb-2">
                <div className="h-full bg-blue-600 transition-all" style={{ width: `${prog}%` }} />
             </div>
             <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Uploading...</p>
          </div>
        ))}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="aspect-square rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 flex flex-col items-center justify-center hover:border-blue-500 hover:bg-blue-50 transition-all text-gray-400 group"
        >
          <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm mb-2 text-gray-300 group-hover:text-blue-500 group-hover:scale-110 transition-all">
            <AppIcon icon={ICONS.Plus} size={24} strokeWidth={3} />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">Add Media</span>
        </button>
      </div>
      <input 
        type="file" 
        ref={inputRef} 
        multiple 
        className="hidden" 
        accept="image/*,video/*"
        onChange={handleUpload} 
      />
      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest italic">Supports JPG, PNG, MP4, MOV</p>
    </div>
  );
};

// --- DOCUMENT UPLOADER (SINGLE FILE WITH ACTIONS) ---
interface DocumentUploaderProps {
  label: string;
  initialUrl?: string;
  onFileChange: (url: string | undefined) => void;
  accept?: string;
}

export const DocumentUploader: React.FC<DocumentUploaderProps> = ({ label, initialUrl, onFileChange, accept = "application/pdf,image/*" }) => {
  const [url, setUrl] = useState<string | undefined>(initialUrl);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setUrl(result);
        onFileChange(result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-bold text-gray-600 uppercase tracking-wide">{label}</label>
      {url ? (
        <div className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-2xl shadow-sm animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <AppIcon icon={url.startsWith('data:application/pdf') ? ICONS.FileText : ICONS.Camera} size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 truncate max-w-[150px]">Document Attached</p>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Ready to save</p>
            </div>
          </div>
          <div className="flex gap-2">
             <button 
               type="button" 
               onClick={() => window.open(url)}
               className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
               title="View document"
             >
               <AppIcon icon={ICONS.Eye} size={18} />
             </button>
             <button 
               type="button" 
               onClick={() => inputRef.current?.click()}
               className="p-2 hover:bg-gray-100 rounded-lg text-blue-600 transition-colors"
               title="Replace document"
             >
               <AppIcon icon={ICONS.RefreshCcw} size={18} />
             </button>
             <button 
               type="button" 
               onClick={() => { setUrl(undefined); onFileChange(undefined); }}
               className="p-2 hover:bg-gray-100 rounded-lg text-red-600 transition-colors"
               title="Remove document"
             >
               <AppIcon icon={ICONS.Trash} size={18} />
             </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-200 rounded-2xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
        >
          <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center mb-3 group-hover:bg-blue-100 transition-colors">
            <AppIcon icon={ICONS.Plus} size={20} className="text-gray-400 group-hover:text-blue-600" />
          </div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest group-hover:text-blue-600">Upload {label}</p>
        </button>
      )}
      <input 
        type="file" 
        ref={inputRef} 
        className="hidden" 
        accept={accept}
        onChange={handleUpload} 
      />
    </div>
  );
};
