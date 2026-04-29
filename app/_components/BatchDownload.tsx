"use client";

import React, { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import JSZip from "jszip";

interface BatchDownloadProps {
  completedImages: { filename: string; url: string; targetFormat: string }[];
}

export function BatchDownload({ completedImages }: BatchDownloadProps) {
  const [isZipping, setIsZipping] = useState(false);

  const downloadZip = async () => {
    if (completedImages.length === 0) return;
    setIsZipping(true);
    
    try {
      const zip = new JSZip();
      
      const promises = completedImages.map(async (img) => {
        const response = await fetch(img.url);
        const blob = await response.blob();
        const baseName = img.filename.split('.')[0];
        zip.file(`${baseName}.${img.targetFormat}`, blob);
      });

      await Promise.all(promises);
      const content = await zip.generateAsync({ type: "blob" });
      
      const link = document.createElement("a");
      link.href = URL.createObjectURL(content);
      link.download = `pikconvert_batch_${Date.now()}.zip`;
      link.click();
    } catch (err) {
      console.error("Zip failed", err);
    } finally {
      setIsZipping(false);
    }
  };

  if (completedImages.length < 2) return null;

  return (
    <button
      onClick={downloadZip}
      disabled={isZipping}
      className="flex items-center gap-2 px-4 py-2 bg-accent text-black text-xs font-bold font-mono rounded hover:bg-accent/90 transition-all disabled:opacity-50 industrial-border"
    >
      {isZipping ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <Download className="w-3.5 h-3.5" />
      )}
      DOWNLOAD ALL (.ZIP)
    </button>
  );
}
