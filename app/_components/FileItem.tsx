"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Download, AlertCircle, Loader2, X, Settings2 } from "lucide-react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

interface FileItemProps {
  file: File;
  targetFormat: string;
  options: {
    stripMetadata: boolean;
    quality: number;
  };
  onRemove: () => void;
  onComplete: (url: string) => void;
}

export function FileItem({ file, targetFormat, options, onRemove }: FileItemProps) {
  const [imageId, setImageId] = useState<Id<"images"> | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const generateUploadUrl = useMutation(api.images.generateUploadUrl);
  const createImage = useMutation(api.images.createImage);
  const processImage = useAction(api.convert.processImage);
  const imageStatus = useQuery(api.images.getStatus, imageId ? { imageId } : "skip");
  const downloadUrl = useQuery(api.images.getImageUrl, imageStatus?.convertedStorageId ? { storageId: imageStatus.convertedStorageId } : "skip");

  useEffect(() => {
    const upload = async () => {
      if (imageId || isUploading) return;
      setIsUploading(true);

      try {
        const uploadUrl = await generateUploadUrl();
        
        // Simulating upload progress for UX (actual Fetch API progress is harder without XHR)
        const progressInterval = setInterval(() => {
          setUploadProgress(p => p < 90 ? p + 5 : p);
        }, 100);

        const result = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": file.type },
          body: file,
        });

        clearInterval(progressInterval);
        setUploadProgress(100);

        const { storageId } = await result.json();

        const id = await createImage({
          storageId,
          filename: file.name,
          originalFormat: file.name.split('.').pop() || "unknown",
          targetFormat,
          options,
        });

        setImageId(id);
        setIsUploading(false);

        // Trigger conversion
        await processImage({ imageId: id });
      } catch (err) {
        console.error("Upload failed", err);
        setIsUploading(false);
      }
    };

    upload();
  }, [file, targetFormat, options]);

  const status = imageStatus?.status || (isUploading ? "uploading" : "pending");
  const progress = imageStatus?.progress ?? uploadProgress;

  useEffect(() => {
    if (status === "completed" && downloadUrl) {
      onComplete(downloadUrl);
    }
  }, [status, downloadUrl]);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="glass-panel p-4 mb-3 border border-white/5 industrial-border"
    >
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-white/5 flex items-center justify-center rounded border border-white/10 overflow-hidden relative">
          {file.type.startsWith("image/") ? (
             <img 
               src={URL.createObjectURL(file)} 
               alt="preview" 
               className="w-full h-full object-cover opacity-50"
             />
          ) : (
            <div className="text-[10px] font-mono text-white/20">RAW</div>
          )}
          <div className="absolute inset-0 flex items-center justify-center">
            {status === "completed" && <CheckCircle2 className="w-5 h-5 text-accent" />}
            {status === "error" && <AlertCircle className="w-5 h-5 text-red-500" />}
            {(status === "converting" || status === "uploading") && <Loader2 className="w-5 h-5 text-accent animate-spin" />}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h4 className="text-sm font-medium truncate tracking-tight">{file.name}</h4>
            <span className="text-[10px] font-mono text-white/30 uppercase">{file.size > 1024 * 1024 ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : `${(file.size / 1024).toFixed(2)} KB`}</span>
          </div>
          
          <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              className={`h-full ${status === 'error' ? 'bg-red-500' : 'bg-accent'}`}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          <div className="flex items-center justify-between mt-2">
            <div className="text-[10px] font-mono flex items-center gap-2">
               <span className={status === "completed" ? "text-accent" : "text-white/40"}>
                 {status.toUpperCase()}
               </span>
               {status === "completed" && (
                 <>
                   <span className="text-white/10">|</span>
                   <span className="text-white/60">→ {targetFormat.toUpperCase()}</span>
                 </>
               )}
            </div>

            <div className="flex items-center gap-2">
               {status === "completed" && downloadUrl && (
                 <a 
                   href={downloadUrl} 
                   download={`${file.name.split('.')[0]}.${targetFormat}`}
                   className="p-1.5 hover:bg-accent/10 text-accent transition-colors rounded border border-accent/20"
                 >
                   <Download className="w-3.5 h-3.5" />
                 </a>
               )}
               <button 
                 onClick={onRemove}
                 className="p-1.5 hover:bg-white/10 text-white/40 transition-colors rounded border border-white/10"
               >
                 <X className="w-3.5 h-3.5" />
               </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
