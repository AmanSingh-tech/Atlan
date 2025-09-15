import { useRef, useEffect } from 'react';

interface FloatingCard3DProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}

export const FloatingCard3D = ({ 
  children, 
  className = '', 
  intensity = 1 
}: FloatingCard3DProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (!cardRef.current) return;

    const card = cardRef.current;
    let mouseX = 0;
    let mouseY = 0;
    let targetRotationX = 0;
    let targetRotationY = 0;
    let currentRotationX = 0;
    let currentRotationY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      mouseX = (e.clientX - centerX) / (rect.width / 2);
      mouseY = (e.clientY - centerY) / (rect.height / 2);
      
      targetRotationY = mouseX * 15 * intensity;
      targetRotationX = -mouseY * 15 * intensity;
    };

    const handleMouseLeave = () => {
      targetRotationX = 0;
      targetRotationY = 0;
    };

    const animate = () => {
      currentRotationX += (targetRotationX - currentRotationX) * 0.1;
      currentRotationY += (targetRotationY - currentRotationY) * 0.1;
      
      card.style.transform = `
        perspective(1000px) 
        rotateX(${currentRotationX}deg) 
        rotateY(${currentRotationY}deg)
        translateZ(${Math.abs(currentRotationX) + Math.abs(currentRotationY)}px)
      `;
      
      animationRef.current = requestAnimationFrame(animate);
    };

    card.addEventListener('mousemove', handleMouseMove);
    card.addEventListener('mouseleave', handleMouseLeave);
    animate();

    return () => {
      card.removeEventListener('mousemove', handleMouseMove);
      card.removeEventListener('mouseleave', handleMouseLeave);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [intensity]);

  return (
    <div
      ref={cardRef}
      className={`transform-gpu transition-all duration-300 ${className}`}
      style={{
        transformStyle: 'preserve-3d',
        backfaceVisibility: 'hidden',
      }}
    >
      {children}
    </div>
  );
};

export default FloatingCard3D;
