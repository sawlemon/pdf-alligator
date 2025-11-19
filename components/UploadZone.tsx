import React, { useCallback, useState } from 'react';
import { UploadCloud, FileText, AlertCircle } from 'lucide-react';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onFileSelect }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setError(null);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type !== 'application/pdf') {
        setError("Only PDF files are allowed because Alligators can't digest other formats.");
        return;
      }
      onFileSelect(file);
    }
  }, [onFileSelect]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type !== 'application/pdf') {
        setError("Only PDF files are allowed.");
        return;
      }
      onFileSelect(file);
    }
  }, [onFileSelect]);

  return (
    <div className="w-full max-w-xl mx-auto mt-10 animate-fade-in-up">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300
          flex flex-col items-center justify-center min-h-[300px] group cursor-pointer
          ${isDragging 
            ? 'border-gator-500 bg-gator-50 scale-[1.02] shadow-xl shadow-gator-200/50' 
            : 'border-slate-300 bg-white hover:border-gator-400 hover:bg-slate-50'
          }
        `}
      >
        <input
          type="file"
          accept="application/pdf"
          onChange={handleInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        
        <div className={`bg-gator-100 p-5 rounded-full mb-6 transition-transform duration-300 ${isDragging ? 'scale-110 rotate-3' : 'group-hover:scale-110'}`}>
          <UploadCloud className={`w-12 h-12 ${isDragging ? 'text-gator-600' : 'text-gator-500'}`} />
        </div>

        <h3 className="text-xl font-semibold text-slate-800 mb-2">
          Feed the Alligator
        </h3>
        <p className="text-slate-500 max-w-xs mx-auto mb-6">
          Drag and drop your PDF book here, or click to browse.
        </p>
        
        <div className="flex gap-4 text-xs font-mono text-slate-400 bg-slate-100 py-2 px-4 rounded-full">
          <span className="flex items-center gap-1"><FileText size={12} /> PDF Only</span>
          <span className="flex items-center gap-1">MAX 50MB</span>
        </div>

        {error && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-full max-w-sm">
            <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 border border-red-100 shadow-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};