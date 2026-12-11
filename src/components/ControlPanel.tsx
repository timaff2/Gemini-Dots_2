import React, { useState, useEffect } from 'react';
import { ArtConfig, SavedConfig } from '../types';
import { Settings2, X, Terminal, Save, Bookmark } from 'lucide-react';

interface ControlPanelProps {
  config: ArtConfig;
  setConfig: React.Dispatch<React.SetStateAction<ArtConfig>>;
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export function ControlPanel({ config, setConfig, isOpen, setIsOpen }: ControlPanelProps) {
  const [savedConfigs, setSavedConfigs] = useState<SavedConfig[]>(() => {
    const saved = localStorage.getItem('art_engine_saved_configs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [presetName, setPresetName] = useState('');

  useEffect(() => {
    localStorage.setItem('art_engine_saved_configs', JSON.stringify(savedConfigs));
  }, [savedConfigs]);

  const handleSavePreset = () => {
    if (!presetName.trim()) return;
    const newConfig: SavedConfig = {
      id: Date.now().toString(),
      name: presetName.trim(),
      config: { ...config }
    };
    setSavedConfigs(prev => [...prev, newConfig]);
    setPresetName('');
  };

  const handleLoadPreset = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    if (!id) return;
    const found = savedConfigs.find(c => c.id === id);
    if (found) {
      setConfig(found.config);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setConfig(prev => ({ ...prev, [name]: parseFloat(value) }));
  };

  if (!isOpen) {
    return (
      <aside className="w-16 bg-[#0a0f1d] border-r border-slate-800 flex flex-col items-center py-6 shrink-0 z-20">
        <button
          onClick={() => setIsOpen(true)}
          className="text-slate-500 hover:text-cyan-400 transition-colors"
          title="Open Controls"
        >
          <Settings2 size={24} />
        </button>
      </aside>
    );
  }

  return (
    <aside className="w-80 bg-[#0a0f1d] border-r border-slate-800 flex flex-col shrink-0 text-slate-400 h-full z-20">
      <div className="p-6 border-b border-slate-800 flex justify-between items-start">
        <div>
          <h1 className="text-white font-semibold text-lg tracking-tight flex items-center gap-2">
            <Terminal size={18} className="text-cyan-400" />
            System Terminal
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-1">v0.4.2-STABLE // ART_ENGINE</p>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="text-slate-500 hover:text-white transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        <section>
          <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-4 block flex items-center gap-2">
            <Bookmark size={12} />
            Presets
          </label>
          <div className="space-y-3">
            <select 
              onChange={handleLoadPreset}
              className="w-full bg-[#03060c] border border-slate-800 text-slate-300 text-xs p-2 rounded focus:outline-none focus:border-cyan-500 transition-colors cursor-pointer"
              defaultValue=""
            >
              <option value="" disabled>Load Saved Preset...</option>
              {savedConfigs.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="Preset Name"
                value={presetName}
                onChange={e => setPresetName(e.target.value)}
                className="flex-1 bg-[#03060c] border border-slate-800 text-slate-300 text-xs px-3 py-2 rounded focus:outline-none focus:border-cyan-500 transition-colors"
              />
              <button 
                onClick={handleSavePreset}
                disabled={!presetName.trim()}
                className="bg-cyan-600/20 text-cyan-400 border border-cyan-500/30 px-3 py-2 rounded text-xs hover:bg-cyan-600/40 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                title="Save Preset"
              >
                <Save size={14} />
              </button>
            </div>
          </div>
        </section>

        <section>
          <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-4 block">Canvas Parameters</label>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span>WIDTH</span>
                <span className="text-cyan-400">{config.width}px</span>
              </div>
              <input
                type="range"
                id="width"
                name="width"
                min="200"
                max="1200"
                value={config.width}
                onChange={handleChange}
                className="w-full accent-cyan-500 h-1 bg-slate-800 rounded-full appearance-none cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span>HEIGHT</span>
                <span className="text-cyan-400">{config.height}px</span>
              </div>
              <input
                type="range"
                id="height"
                name="height"
                min="200"
                max="800"
                value={config.height}
                onChange={handleChange}
                className="w-full accent-cyan-500 h-1 bg-slate-800 rounded-full appearance-none cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span>DOT_COUNT</span>
                <span className="text-cyan-400">{config.numDots}</span>
              </div>
              <input
                type="range"
                id="numDots"
                name="numDots"
                min="0"
                max="150"
                value={config.numDots}
                onChange={handleChange}
                className="w-full accent-cyan-500 h-1 bg-slate-800 rounded-full appearance-none cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span>DRIFT_VELOCITY</span>
                <span className="text-cyan-400">{config.speed.toFixed(2)}</span>
              </div>
              <input
                type="range"
                id="speed"
                name="speed"
                min="0"
                max="3"
                step="0.05"
                value={config.speed}
                onChange={handleChange}
                className="w-full accent-cyan-500 h-1 bg-slate-800 rounded-full appearance-none cursor-pointer"
              />
            </div>
          </div>
        </section>

        <section>
          <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-4 block">Visuals</label>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span>LINE_ALPHA</span>
                <span className="text-cyan-400">{config.lineBrightness.toFixed(2)}</span>
              </div>
              <input
                type="range"
                id="lineBrightness"
                name="lineBrightness"
                min="0"
                max="2"
                step="0.05"
                value={config.lineBrightness}
                onChange={handleChange}
                className="w-full accent-cyan-500 h-1 bg-slate-800 rounded-full appearance-none cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span>DOT_ALPHA</span>
                <span className="text-cyan-400">{config.dotBrightness.toFixed(2)}</span>
              </div>
              <input
                type="range"
                id="dotBrightness"
                name="dotBrightness"
                min="0"
                max="2"
                step="0.05"
                value={config.dotBrightness}
                onChange={handleChange}
                className="w-full accent-cyan-500 h-1 bg-slate-800 rounded-full appearance-none cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span>DOT_SIZE</span>
                <span className="text-cyan-400">{config.dotSize.toFixed(1)}px</span>
              </div>
              <input
                type="range"
                id="dotSize"
                name="dotSize"
                min="0.5"
                max="10"
                step="0.5"
                value={config.dotSize}
                onChange={handleChange}
                className="w-full accent-cyan-500 h-1 bg-slate-800 rounded-full appearance-none cursor-pointer"
              />
            </div>
          </div>
        </section>

        <section>
          <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-4 block">Network Logic</label>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span>LINK_RADIUS</span>
                <span className="text-cyan-400">{config.connectionRadius}px</span>
              </div>
              <input
                type="range"
                id="connectionRadius"
                name="connectionRadius"
                min="10"
                max="300"
                value={config.connectionRadius}
                onChange={handleChange}
                className="w-full accent-cyan-500 h-1 bg-slate-800 rounded-full appearance-none cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span>MAX_CONNS</span>
                <span className="text-cyan-400">{config.maxConnections}</span>
              </div>
              <input
                type="range"
                id="maxConnections"
                name="maxConnections"
                min="0"
                max="20"
                value={config.maxConnections}
                onChange={handleChange}
                className="w-full accent-cyan-500 h-1 bg-slate-800 rounded-full appearance-none cursor-pointer"
              />
            </div>
          </div>
        </section>
      </div>

      <div className="p-6 bg-[#070b14] border-t border-slate-800 mt-auto">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[10px] font-mono text-slate-400">ENGINE_READY_CONNECTED</span>
        </div>
      </div>
    </aside>
  );
}
