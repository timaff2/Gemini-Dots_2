/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArtConfig } from './types';
import { ArtCanvas } from './components/ArtCanvas';
import { ControlPanel } from './components/ControlPanel';

export default function App() {
  const [config, setConfig] = useState<ArtConfig>(() => {
    const saved = localStorage.getItem('art_engine_current_config');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return {
      width: 400,
      height: 300,
      numDots: 30,
      speed: 0.15,
      connectionRadius: 100,
      maxConnections: 4,
      lineBrightness: 0.5,
      dotBrightness: 0.9,
      dotSize: 1.5,
    };
  });

  React.useEffect(() => {
    localStorage.setItem('art_engine_current_config', JSON.stringify(config));
  }, [config]);

  const [controlsOpen, setControlsOpen] = useState(true);

  return (
    <div className="flex h-screen w-full bg-[#020408] overflow-hidden font-sans text-slate-400">
      
      <ControlPanel 
        config={config} 
        setConfig={setConfig} 
        isOpen={controlsOpen}
        setIsOpen={setControlsOpen}
      />

      <main className="flex-1 relative flex items-center justify-center p-12 bg-[radial-gradient(circle_at_center,_#0a1428_0%,_#020408_100%)]">
        <div className="absolute top-8 left-8 text-slate-600 font-mono text-[10px]">
          CORE_COORDS: 40.7128° N, 74.0060° W
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <ArtCanvas config={config} />
        </div>

        <div className="absolute bottom-8 right-8 flex gap-4 text-slate-500 font-mono text-[10px]">
          <div>NODES_ALIVE: <span className="text-cyan-400">{config.numDots}</span></div>
          <div>CANVAS: <span className="text-cyan-400">{config.width}x{config.height}</span></div>
        </div>
      </main>
      
    </div>
  );
}
