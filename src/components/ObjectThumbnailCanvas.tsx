import React, { useEffect, useRef, useState } from 'react';
import { draw2DMotionObject } from '../engine/draw2DMotionObject';
import { MotionObjectDefinition, SketchStyleMode } from '../types/studio';

interface ObjectThumbnailCanvasProps {
  item: MotionObjectDefinition;
  sketchStyle: SketchStyleMode;
}

export const ObjectThumbnailCanvas: React.FC<ObjectThumbnailCanvasProps> =
  React.memo(({ item, sketchStyle }) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [isHovered, setIsHovered] = useState(false);
    const [isInView, setIsInView] = useState(false);

    // Observe scroll visibility so off-screen thumbnails never waste CPU/GPU
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]) {
            setIsInView(entries[0].isIntersecting);
          }
        },
        { rootMargin: '120px' }
      );
      observer.observe(el);
      return () => observer.disconnect();
    }, []);

    // Draw once statically at a dynamic hero pose; only run RAF while user hovers over this card
    // (Eliminates 15+ simultaneous background canvas loops that starved the main StageViewport!)
    useEffect(() => {
      if (!isInView) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const drawFrame = (tVal: number) => {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2 + 7);
        ctx.scale(1.12, 1.12);

        draw2DMotionObject({
          ctx,
          objectId: item.id,
          t: tVal,
          strokeColor: item.defaultStrokeColor,
          accentColor: item.defaultAccentColor,
          strokeWidth: 2.8,
          sketchStyle,
        });

        ctx.restore();
      };

      if (!isHovered) {
        drawFrame(0.65);
        return;
      }

      let animId = 0;
      const startTime = performance.now();
      const render = (now: number) => {
        const elapsed = 0.65 + ((now - startTime) / 1000) * 1.45;
        drawFrame(elapsed);
        animId = requestAnimationFrame(render);
      };

      animId = requestAnimationFrame(render);
      return () => cancelAnimationFrame(animId);
    }, [item, isHovered, sketchStyle, isInView]);

    return (
      <div
        ref={containerRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="relative flex items-center justify-center w-full h-24 rounded-md canvas-checkerboard-dark border border-slate-800/80 overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          width={260}
          height={186}
          className="w-[140px] h-[100px] pointer-events-none"
        />
      </div>
    );
  });

