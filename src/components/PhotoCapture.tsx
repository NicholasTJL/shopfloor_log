import React, { useRef } from 'react';
import { Camera, Image as ImageIcon, X } from 'lucide-react';

interface PhotoCaptureProps {
  photos: { id: string; blob: Blob; preview: string; caption?: string }[];
  onAdd: (blob: Blob) => void;
  onRemove: (id: string) => void;
  onUpdateCaption: (id: string, caption: string) => void;
}

export default function PhotoCapture({ photos, onAdd, onRemove, onUpdateCaption }: PhotoCaptureProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (file.type.startsWith('image/')) {
        onAdd(file);
      }
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-slate-200 rounded-2xl bg-white hover:border-accent hover:bg-accent/5 transition-all text-slate-500 hover:text-accent"
        >
          <Camera size={32} />
          <span className="text-sm font-semibold">Take Photo</span>
        </button>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {photos.length > 0 && (
        <div className="grid grid-cols-1 gap-4">
          {photos.map((photo) => (
            <div key={photo.id} className="card relative group">
              <img
                src={photo.preview}
                alt="Log capture"
                className="w-full aspect-video object-cover"
              />
              <button
                type="button"
                onClick={() => onRemove(photo.id)}
                className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
              >
                <X size={16} />
              </button>
              <div className="p-3">
                <input
                  type="text"
                  placeholder="Add a caption..."
                  className="w-full text-sm bg-transparent border-none focus:ring-0 p-0 placeholder:text-slate-400"
                  value={photo.caption || ''}
                  onChange={(e) => onUpdateCaption(photo.id, e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
