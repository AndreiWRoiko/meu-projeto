import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUploadInvoice } from "@/hooks/use-invoices";
import { motion, AnimatePresence } from "framer-motion";

export function InvoiceUpload({ onUploadComplete }: { onUploadComplete?: () => void }) {
  const { mutate: upload, isPending } = useUploadInvoice();
  const [files, setFiles] = useState<File[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles((prev) => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const handleUpload = () => {
    if (files.length === 0) return;
    
    // Process sequentially for simplicity, could be parallel
    files.forEach((file) => {
      const formData = new FormData();
      formData.append("file", file);
      
      upload(formData, {
        onSuccess: () => {
          setFiles((current) => current.filter((f) => f !== file));
          if (onUploadComplete && files.length === 1) onUploadComplete();
        },
      });
    });
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-xl p-10 text-center transition-all duration-200 cursor-pointer
          ${isDragActive ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"}
        `}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
            <Upload className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              {isDragActive ? "Drop invoices here" : "Upload Invoices"}
            </h3>
            <p className="text-slate-500 mt-1">
              Drag & drop PDF files here, or click to select files
            </p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-6 space-y-3"
          >
            <div className="flex items-center justify-between text-sm text-slate-500 mb-2">
              <span>{files.length} file(s) selected</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setFiles([])}
                className="h-auto p-0 text-slate-400 hover:text-red-500"
              >
                Clear all
              </Button>
            </div>

            {files.map((file, idx) => (
              <div
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between p-3 bg-white rounded-lg border shadow-sm"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-8 h-8 rounded bg-red-50 text-red-500 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium truncate text-slate-700">
                    {file.name}
                  </span>
                  <span className="text-xs text-slate-400 flex-shrink-0">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-slate-400 hover:text-red-500"
                  onClick={() => setFiles(files.filter((f) => f !== file))}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}

            <div className="pt-4 flex justify-end">
              <Button
                onClick={handleUpload}
                disabled={isPending}
                className="w-full md:w-auto min-w-[150px]"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  "Start Processing"
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
