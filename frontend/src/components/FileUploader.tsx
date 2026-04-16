import { Button } from '@/components/ui/button';
import { Upload } from 'lucide-react';

interface FileUploaderProps {
  onUpload: (file: File) => void;
  loading: boolean;
}

export const FileUploader = ({ onUpload, loading }: FileUploaderProps) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUpload(file);
  };

  return (
    <div>
      <input type="file" id="file-upload" accept=".pdf,.docx,.doc,.pptx,.ppt,.txt" onChange={handleFileChange} className="hidden" disabled={loading} data-testid="file-upload-input" />
      <label htmlFor="file-upload">
        <Button type="button" variant="outline" size="sm" disabled={loading} className="cursor-pointer" onClick={() => document.getElementById('file-upload')?.click()} data-testid="upload-file-btn">
          <Upload className="w-4 h-4 mr-2" />Upload File
        </Button>
      </label>
    </div>
  );
};
