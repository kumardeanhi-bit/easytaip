import { useState, useRef, useCallback } from 'react';
import { Upload, X, File, Image, Film, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FileUploadProps {
  accept?: string;
  maxSize?: number; // MB
  label?: string;
  description?: string;
  multiple?: boolean;
  value?: File | File[] | null;
  onChange?: (files: File | File[] | null) => void;
}

export default function FileUpload({
  accept = 'image/*,video/*',
  maxSize = 50,
  label = 'Upload File',
  description = 'Drag & drop or click to browse',
  multiple = false,
  value,
  onChange,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [localFiles, setLocalFiles] = useState<File[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const files = (value ? (Array.isArray(value) ? value : [value]) : localFiles) as File[];

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const droppedFiles = Array.from(e.dataTransfer.files);
      if (droppedFiles.length > 0) {
        addFiles(droppedFiles);
      }
    },
    [multiple, maxSize]
  );

  const addFiles = (newFiles: File[]) => {
    const validFiles = newFiles.filter((f) => {
      const sizeMB = f.size / (1024 * 1024);
      return sizeMB <= maxSize;
    });

    if (validFiles.length === 0) {
      alert(`File too large. Max size: ${maxSize}MB`);
      return;
    }

    if (multiple) {
      const updated = [...files, ...validFiles];
      if (onChange) onChange(updated);
      else setLocalFiles(updated);
    } else {
      if (onChange) onChange(validFiles[0]);
      else setLocalFiles([validFiles[0]]);
    }
  };

  const removeFile = (index: number) => {
    const updated = files.filter((_, i) => i !== index);
    if (onChange) onChange(multiple ? updated : updated[0] || null);
    else setLocalFiles(updated);
  };

  const handleClick = () => inputRef.current?.click();

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <Image className="w-5 h-5 text-primary-400" />;
    if (type.startsWith('video/')) return <Film className="w-5 h-5 text-accent-400" />;
    return <File className="w-5 h-5 text-gray-400" />;
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-300 mb-2">{label}</label>

      {/* Drop zone */}
      {files.length === 0 && (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={handleClick}
          className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-200 ${
            isDragging
              ? 'border-primary-500 bg-primary-500/10'
              : 'border-gray-700 hover:border-gray-600 bg-gray-900/50 hover:bg-gray-800/50'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple={multiple}
            className="hidden"
            onChange={(e) => {
              if (e.target.files) addFiles(Array.from(e.target.files));
            }}
          />
          <motion.div
            animate={isDragging ? { scale: 1.05 } : { scale: 1 }}
            className="flex flex-col items-center gap-3"
          >
            <div className={`p-4 rounded-2xl ${isDragging ? 'bg-primary-500/20' : 'bg-gray-800'} transition-colors`}>
              <Upload className={`w-8 h-8 ${isDragging ? 'text-primary-400' : 'text-gray-500'}`} />
            </div>
            <div>
              <p className={`font-medium ${isDragging ? 'text-primary-300' : 'text-gray-300'}`}>
                {isDragging ? 'Drop files here' : description}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Max {maxSize}MB · {accept.split(',').join(', ')}
              </p>
            </div>
          </motion.div>
        </div>
      )}

      {/* File list */}
      <AnimatePresence>
        {files.length > 0 && (
          <div className="mt-3 space-y-2">
            {files.map((file, index) => (
              <motion.div
                key={`${file.name}-${index}`}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-800/80 border border-gray-700"
              >
                {getFileIcon(file.type)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-200 truncate">{file.name}</p>
                  <p className="text-xs text-gray-500">{formatSize(file.size)}</p>
                </div>
                <Check className="w-4 h-4 text-accent-500" />
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(index);
                  }}
                  className="p-1 rounded-lg hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-colors"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </motion.div>
            ))}
            {multiple && (
              <button
                onClick={handleClick}
                className="w-full py-2 rounded-xl border border-dashed border-gray-700 text-sm text-gray-500 hover:text-gray-300 hover:border-gray-600 transition-colors"
              >
                + Add more files
              </button>
            )}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
