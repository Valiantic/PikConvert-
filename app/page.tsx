"use client";

import React, { useState } from "react";
import { Dropzone } from "./_components/Dropzone";
import { FileItem } from "./_components/FileItem";
import { ConversionSettings } from "./_components/ConversionSettings";
import { BatchDownload } from "./_components/BatchDownload";
import { motion, AnimatePresence } from "framer-motion";
import { Layers, Download, Trash2, Cpu } from "lucide-react";

export default function Home() {
  const [files, setFiles] = useState<{ id: string; file: File; downloadUrl?: string }[]>([]);
  const [targetFormat, setTargetFormat] = useState("jpg");
  const [options, setOptions] = useState({
    stripMetadata: false,
    quality: 85,
  });

  const onFilesAdded = (newFiles: File[]) => {
    const mapped = newFiles.map(f => ({
      id: Math.random().toString(36).substring(7),
      file: f
    }));
    setFiles(prev => [...prev, ...mapped]);
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const clearAll = () => {
    setFiles([]);
  };

  const onFileComplete = (id: string, url: string) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, downloadUrl: url } : f));
  };

  const completedImages = files
    .filter(f => f.downloadUrl)
    .map(f => ({ 
      filename: f.file.name, 
      url: f.downloadUrl!, 
      targetFormat 
    }));

  return (
    <main className="container mx-auto px-4 py-12 min-h-screen max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-accent flex items-center justify-center industrial-border">
            <Cpu className="text-black w-7 h-7" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tighter uppercase italic">PikConvert</h1>
            <p className="text-[10px] font-mono text-white/30 tracking-widest uppercase">High-Speed Image Processing Unit</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden md:block text-right">
            <p className="text-[10px] font-mono text-white/20 uppercase">Network Status</p>
            <p className="text-xs font-mono text-accent">OPTIMIZED_LATENCY</p>
          </div>
          <div className="w-px h-8 bg-white/10 hidden md:block" />
          <div className="text-right">
            <p className="text-[10px] font-mono text-white/20 uppercase">Auth Level</p>
            <p className="text-xs font-mono text-white/60">GUEST_PRO</p>
          </div>
        </div>
      </div>

      <ConversionSettings 
        targetFormat={targetFormat}
        setTargetFormat={setTargetFormat}
        options={options}
        setOptions={setOptions}
      />

      <Dropzone onFilesAdded={onFilesAdded} />

      {files.length > 0 && (
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
               <Layers className="w-4 h-4 text-white/40" />
               <h2 className="text-sm font-mono uppercase tracking-widest text-white/60">Processing Queue [{files.length}]</h2>
            </div>
            
            <div className="flex gap-3">
               <BatchDownload completedImages={completedImages} />
               <button 
                 onClick={clearAll}
                 className="flex items-center gap-2 px-3 py-1.5 rounded border border-white/10 text-white/40 text-xs font-mono hover:bg-white/5 transition-all"
               >
                 <Trash2 className="w-3 h-3" />
                 CLEAR ALL
               </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {files.map((f) => (
                <FileItem 
                  key={f.id} 
                  file={f.file} 
                  targetFormat={targetFormat}
                  options={options}
                  onRemove={() => removeFile(f.id)}
                  onComplete={(url) => onFileComplete(f.id, url)}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Footer Info */}
      <div className="mt-24 border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between gap-8 opacity-40 grayscale hover:grayscale-0 transition-all duration-700">
         <div className="max-w-xs">
           <h4 className="text-xs font-mono mb-2 uppercase tracking-widest text-accent">Privacy Protocol</h4>
           <p className="text-[10px] leading-relaxed">Files are processed in an isolated environment and automatically purged after 15 minutes. No data is retained on our permanent storage nodes.</p>
         </div>
         <div className="max-w-xs">
           <h4 className="text-xs font-mono mb-2 uppercase tracking-widest text-accent">Tech Stack</h4>
           <p className="text-[10px] leading-relaxed">Powered by Convex, Sharp Engine, and Next.js. HEIC decoding via libheif-js.</p>
         </div>
         <div className="max-w-xs">
           <h4 className="text-xs font-mono mb-2 uppercase tracking-widest text-accent">Version Control</h4>
           <p className="text-[10px] leading-relaxed">PIK_CONVERT v0.1.0-BETA<br/>STABLE_BUILD_2026_04_28</p>
         </div>
      </div>
    </main>
  );
}
