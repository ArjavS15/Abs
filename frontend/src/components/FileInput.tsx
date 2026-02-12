import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FileInputProps {
  type: 'image' | 'video';
  file: File | null;
  onChange: (file: File | null) => void;
}

export const FileInput = ({ type, file, onChange }: FileInputProps) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onChange(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onChange(e.target.files[0]);
    }
  };

  const accept = type === 'image' ? 'image/*' : 'video/*';

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-700 uppercase tracking-wider">
        Upload {type === 'image' ? 'Image' : 'Video'}
      </label>

      {file ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6" data-testid="file-preview">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center">
                <Upload className="w-6 h-6 text-slate-600" />
              </div>
              <div>
                <p className="font-medium text-slate-900">{file.name}</p>
                <p className="text-sm text-slate-500">{(file.size / 1024).toFixed(2)} KB</p>
              </div>
            </div>
            <Button
              onClick={() => onChange(null)}
              variant="ghost"
              size="icon"
              className="text-slate-400 hover:text-slate-600"
              data-testid="remove-file-btn"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
            dragActive
              ? 'border-slate-400 bg-slate-50'
              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
          }`}
          data-testid="file-dropzone"
        >
          <input
            type="file"
            id="file-upload"
            accept={accept}
            onChange={handleChange}
            className="hidden"
            data-testid="file-input"
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Upload className="w-8 h-8 text-slate-600" />
            </div>
            <p className="text-base font-medium text-slate-900 mb-1">
              Drop your {type} here or click to browse
            </p>
            <p className="text-sm text-slate-500">
              Supports {type === 'image' ? 'PNG, JPG, JPEG' : 'MP4, MOV, AVI'} files
            </p>
          </label>
        </div>
      )}
    </div>
  );
};
