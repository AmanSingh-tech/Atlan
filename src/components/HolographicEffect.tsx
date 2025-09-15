import { useRef, useEffect } from 'react';

interface HolographicEffectProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}

export const HolographicEffect = ({ 
  children, 
  className = '', 
  intensity = 1 
}: HolographicEffectProps) => {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!elementRef.current) return;

    const element = elementRef.current;
    let animationId: number;

    const animate = () => {
      const time = Date.now() * 0.002;
      
      // Create holographic shimmer effect
      const shimmer = Math.sin(time) * 0.5 + 0.5;
      const hue = (time * 30) % 360;
      
      element.style.setProperty('--holographic-shimmer', shimmer.toString());
      element.style.setProperty('--holographic-hue', hue.toString());
      
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [intensity]);

  return (
    <div
      ref={elementRef}
      className={`holographic-container ${className}`}
      style={{
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="holographic-overlay"></div>
      {children}
    </div>
  );
};

export default HolographicEffect;
