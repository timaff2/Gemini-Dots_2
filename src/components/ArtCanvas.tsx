import React, { useEffect, useRef } from 'react';
import { ArtConfig, Particle } from '../types';

interface ArtCanvasProps {
  config: ArtConfig;
}

export function ArtCanvas({ config }: ArtCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>();

  // Initialize and update particle count
  useEffect(() => {
    const particles = particlesRef.current;
    
    // Add missing particles
    if (particles.length < config.numDots) {
      const additional = config.numDots - particles.length;
      for (let i = 0; i < additional; i++) {
        const minX = -20;
        const maxX = config.width + 20;
        const minY = -20;
        const maxY = config.height + 20;
        
        particles.push({
          x: minX + Math.random() * (maxX - minX),
          y: minY + Math.random() * (maxY - minY),
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
        });
      }
    } 
    // Remove extra particles if config reduced
    else if (particles.length > config.numDots) {
      particlesRef.current = particles.slice(0, config.numDots);
    }
  }, [config.numDots, config.width, config.height]);

  // Main animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime = performance.now();

    const render = (time: number) => {
      const deltaTime = time - lastTime;
      lastTime = time;
      
      const particles = particlesRef.current;

      // Update positions
      const timeScale = deltaTime / 16.6; // normalize to ~60fps
      
      const minX = -20;
      const maxX = config.width + 20;
      const minY = -20;
      const maxY = config.height + 20;

      particles.forEach(p => {
        p.x += p.vx * config.speed * timeScale;
        p.y += p.vy * config.speed * timeScale;

        // Wrap around logic when passing 20px off-screen boundaries
        if (p.x < minX) p.x = maxX;
        else if (p.x > maxX) p.x = minX;
        
        if (p.y < minY) p.y = maxY;
        else if (p.y > maxY) p.y = minY;
      });

      // Clear Canvas to transparent instead of Deep Blue to let grid show
      ctx.clearRect(0, 0, config.width, config.height);

      // Track active connections for each particle
      const connectionCounts = new Array(particles.length).fill(0);

      // Draw lines
      ctx.lineWidth = 0.8;
      
      // Helper to check if a particle is visible within the canvas frame
      const isVisible = (p: Particle) => p.x >= 0 && p.x <= config.width && p.y >= 0 && p.y <= config.height;

      // Calculate connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          // Both must be visible to connect
          if (!isVisible(particles[i]) || !isVisible(particles[j])) continue;

          // If both have remaining allowed connections
          if (connectionCounts[i] < config.maxConnections && connectionCounts[j] < config.maxConnections) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distSq = dx * dx + dy * dy;
            const radiusSq = config.connectionRadius * config.connectionRadius;

            if (distSq < radiusSq) {
              const dist = Math.sqrt(distSq);
              // Opacity fades out as distance approaches max radius
              const opacity = 1 - (dist / config.connectionRadius);
              
              ctx.beginPath();
              // Pure white colored line matching the sleek reference image
              ctx.strokeStyle = `rgba(255, 255, 255, ${opacity * config.lineBrightness})`;
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.stroke();

              connectionCounts[i]++;
              connectionCounts[j]++;
            }
          }
        }
      }

      // Draw Dots
      ctx.fillStyle = `rgba(255, 255, 255, ${config.dotBrightness})`;
      particles.forEach(p => {
        // Only render the dot if it's currently on screen (with a little margin)
        if (p.x >= -5 && p.x <= config.width + 5 && p.y >= -5 && p.y <= config.height + 5) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, config.dotSize, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [config]);

  return (
    <div 
      className="relative bg-[#0066ff] border border-blue-400/20 shadow-[0_20px_50px_rgba(0,102,255,0.3)] overflow-hidden rounded-[32px] group"
      style={{ width: config.width, height: config.height }}
    >
      <div className="absolute top-3 left-4 px-2 py-1 bg-black/20 backdrop-blur rounded text-[8px] font-mono text-white/80 z-10 uppercase tracking-tighter pointer-events-none">
        Render_Output: {config.width}x{config.height}
      </div>

      <canvas 
        ref={canvasRef} 
        width={config.width} 
        height={config.height}
        className="block relative z-10"
      />
    </div>
  );
}
