"use client";

import React, { useCallback, useState } from "react";
import { Upload, FileImage, ShieldCheck, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

interface DropzoneProps {
  onFilesAdded: (files: File[]) => void;
}

export function Dropzone({ onFilesAdded }: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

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
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith("image/") || f.name.toLowerCase().endsWith(".heic"));
    if (files.length > 0) {
      onFilesAdded(files);
    }
  }, [onFilesAdded]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      onFilesAdded(files);
    }
  }, [onFilesAdded]);

  return (
    <div className="w-full max-w-4xl mx-auto">
      <motion.div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative group cursor-pointer h-80 flex flex-col items-center justify-center border-2 border-dashed transition-all duration-300 glass-panel ${
          isDragging 
            ? "border-accent bg-accent/10 scale-[1.01]" 
            : "border-white/10 hover:border-white/20 hover:bg-white/5"
        }`}
        onClick={() => document.getElementById("file-input")?.click()}
      >
        <input
          id="file-input"
          type="file"
          multiple
          className="hidden"
          accept="image/*,.heic"
          onChange={handleFileInput}
        />

        <div className="scan-line" />
        
        <div className="absolute top-4 left-4 flex gap-2">
           <div className="px-2 py-1 bg-accent/20 text-accent text-[10px] font-mono tracking-tighter rounded border border-accent/30">
            SYSTEM_READY
           </div>
           <div className="px-2 py-1 bg-white/5 text-white/40 text-[10px] font-mono tracking-tighter rounded border border-white/10">
            ENCRYPTION: AES-256
           </div>
        </div>

        <motion.div
          animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
          className="p-6 rounded-full bg-accent/5 border border-accent/20 mb-4"
        >
          <Upload className={`w-12 h-12 transition-colors ${isDragging ? "text-accent" : "text-white/40"}`} />
        </motion.div>

        <h3 className="text-xl font-medium mb-2 tracking-tight">
          Drop images here or <span className="text-accent underline underline-offset-4 decoration-accent/30">browse</span>
        </h3>
        <p className="text-white/40 text-sm font-mono uppercase tracking-widest">
          HEIC, JPG, PNG, WEBP — Multi-batch processing
        </p>

        <div className="mt-8 flex items-center gap-6 text-xs font-mono text-white/30">
           <div className="flex items-center gap-2">
             <ShieldCheck className="w-4 h-4 text-accent/50" />
             <span>PRIVACY SECURED</span>
           </div>
           <div className="flex items-center gap-2">
             <Zap className="w-4 h-4 text-accent/50" />
             <span>GPU ACCELERATED</span>
           </div>
        </div>
      </motion.div>
    </div>
  );
}
