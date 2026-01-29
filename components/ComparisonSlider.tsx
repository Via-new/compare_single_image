import React, { useState, useRef, useEffect, useCallback } from 'react';

interface ComparisonSliderProps {
  images: string[]; // Array of image URLs
  labels?: string[];
}

const ComparisonSlider: React.FC<ComparisonSliderProps> = ({ 
  images,
  labels = []
}) => {
  // Store positions as percentages (0-100).
  // For N images, we have N-1 dividers.
  const [positions, setPositions] = useState<number[]>([]);
  const [activeHandleIndex, setActiveHandleIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize positions evenly when number of images changes
  useEffect(() => {
    if (images.length < 2) {
      setPositions([]);
      return;
    }
    const numDividers = images.length - 1;
    const step = 100 / images.length;
    const newPositions = Array.from({ length: numDividers }, (_, i) => (i + 1) * step);
    setPositions(newPositions);
  }, [images.length]);

  const handleMove = useCallback((clientX: number) => {
    if (containerRef.current && activeHandleIndex !== null) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
      const percentage = (x / rect.width) * 100;

      setPositions(prev => {
        const newPositions = [...prev];
        
        // Constraint: Handle[i] cannot go past Handle[i-1] or Handle[i+1]
        // Allow a small gap (e.g. 1%) to prevent total overlap
        const min = activeHandleIndex === 0 ? 0 : prev[activeHandleIndex - 1] + 1;
        const max = activeHandleIndex === prev.length - 1 ? 100 : prev[activeHandleIndex + 1] - 1;
        
        newPositions[activeHandleIndex] = Math.max(min, Math.min(max, percentage));
        return newPositions;
      });
    }
  }, [activeHandleIndex]);

  const onMouseUp = useCallback(() => setActiveHandleIndex(null), []);
  
  const onMouseMove = useCallback((e: MouseEvent) => {
    if (activeHandleIndex !== null) {
      e.preventDefault();
      handleMove(e.clientX);
    }
  }, [activeHandleIndex, handleMove]);

  const onTouchMove = useCallback((e: TouchEvent) => {
    if (activeHandleIndex !== null) {
      handleMove(e.touches[0].clientX);
    }
  }, [activeHandleIndex, handleMove]);

  useEffect(() => {
    if (activeHandleIndex !== null) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      window.addEventListener('touchmove', onTouchMove);
      window.addEventListener('touchend', onMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onMouseUp);
    };
  }, [activeHandleIndex, onMouseMove, onTouchMove, onMouseUp]);

  if (images.length === 0) return null;

  // Single image view
  if (images.length === 1) {
    return (
      <div className="relative w-full h-[60vh] md:h-[75vh] rounded-xl overflow-hidden shadow-2xl bg-black/50 border border-slate-700">
         <img
            src={images[0]}
            alt="Single view"
            className="absolute inset-0 w-full h-full object-contain"
            draggable={false}
          />
      </div>
    )
  }

  return (
    <div 
      className="relative w-full h-[60vh] md:h-[75vh] rounded-xl overflow-hidden shadow-2xl bg-black/50 border border-slate-700 select-none group"
      ref={containerRef}
    >
      {/* Render Images */}
      {images.map((imgSrc, index) => {
        // Calculate visible range for this image
        // Image 0: 0% to positions[0]%
        // Image i: positions[i-1]% to positions[i]%
        // Image Last: positions[last]% to 100%
        
        const start = index === 0 ? 0 : positions[index - 1];
        const end = index === images.length - 1 ? 100 : positions[index];
        
        // CSS inset: top right bottom left
        // We clip from Right by (100 - end)%
        // We clip from Left by (start)%
        const clipStyle = {
          clipPath: `inset(0 ${100 - end}% 0 ${start}%)`,
          zIndex: 10 + index // Ensure stacking order doesn't matter too much due to clip, but good practice
        };

        return (
          <React.Fragment key={index}>
            <img
              src={imgSrc}
              alt={labels[index] || `Image ${index + 1}`}
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              style={clipStyle}
              draggable={false}
            />
            {/* Label */}
            <div 
              className="absolute top-4 bg-black/60 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-medium border border-white/20 pointer-events-none z-30 transition-opacity"
              style={{ 
                left: `${start + (end - start)/2}%`, 
                transform: 'translateX(-50%)',
                opacity: (end - start) < 10 ? 0 : 1 // Hide label if slice is too thin
              }}
            >
              {labels[index] || `Image ${index + 1}`}
            </div>
          </React.Fragment>
        );
      })}

      {/* Render Handles */}
      {positions.map((pos, index) => (
        <div
          key={`handle-${index}`}
          className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-40 shadow-[0_0_10px_rgba(0,0,0,0.5)] hover:bg-blue-400 transition-colors"
          style={{ left: `${pos}%` }}
          onMouseDown={() => setActiveHandleIndex(index)}
          onTouchStart={() => setActiveHandleIndex(index)}
        >
          {/* Invisible touch target */}
          <div className="absolute inset-y-0 -left-6 -right-6 bg-transparent" />
          
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full shadow-lg flex items-center justify-center text-slate-900 transition-transform ${activeHandleIndex === index ? 'scale-110 bg-blue-100' : 'bg-white'}`}>
             {/* Dynamic Icon based on number */}
             <span className="text-xs font-bold">{index + 1}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ComparisonSlider;