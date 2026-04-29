"use client";

import React from "react";
import { Settings2, Sliders, Image as ImageIcon } from "lucide-react";

interface SettingsProps {
  targetFormat: string;
  setTargetFormat: (f: string) => void;
  options: {
    stripMetadata: boolean;
    quality: number;
  };
  setOptions: (o: any) => void;
}

export function ConversionSettings({ targetFormat, setTargetFormat, options, setOptions }: SettingsProps) {
  return (
    <div className="glass-panel p-6 border border-white/5 industrial-border mb-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-accent/10 rounded border border-accent/20">
          <Settings2 className="w-4 h-4 text-accent" />
        </div>
        <h2 className="text-lg font-medium tracking-tight uppercase">Pipeline Configuration</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Format Selection */}
        <div>
          <label className="text-[10px] font-mono text-white/30 uppercase tracking-widest block mb-3">Output Format</label>
          <div className="flex gap-2">
            {["jpg", "png", "webp"].map((f) => (
              <button
                key={f}
                onClick={() => setTargetFormat(f)}
                className={`flex-1 py-2 rounded text-xs font-mono transition-all border ${
                  targetFormat === f 
                    ? "bg-accent/10 border-accent text-accent" 
                    : "bg-white/5 border-white/10 text-white/40 hover:border-white/20"
                }`}
              >
                {f.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Quality Slider */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <label className="text-[10px] font-mono text-white/30 uppercase tracking-widest block">Compression Quality</label>
            <span className="text-[10px] font-mono text-accent">{options.quality}%</span>
          </div>
          <input
            type="range"
            min="1"
            max="100"
            value={options.quality}
            onChange={(e) => setOptions({ ...options, quality: parseInt(e.target.value) })}
            className="w-full accent-accent h-1 bg-white/5 rounded-full appearance-none cursor-pointer"
          />
        </div>

        {/* Metadata Toggle */}
        <div>
          <label className="text-[10px] font-mono text-white/30 uppercase tracking-widest block mb-3">Metadata Handling</label>
          <button
            onClick={() => setOptions({ ...options, stripMetadata: !options.stripMetadata })}
            className={`w-full py-2 rounded text-xs font-mono transition-all border flex items-center justify-center gap-2 ${
              options.stripMetadata 
                ? "bg-accent/10 border-accent text-accent" 
                : "bg-white/5 border-white/10 text-white/40 hover:border-white/20"
            }`}
          >
            {options.stripMetadata ? "STRIP EXIF" : "PRESERVE EXIF"}
          </button>
        </div>
      </div>
    </div>
  );
}
