import { useEffect, useCallback } from 'react';

interface ScrollEffectsOptions {
  enableParallax?: boolean;
  enableRevealOnScroll?: boolean;
  enableMagneticHover?: boolean;
}

export const useScrollEffects = (options: ScrollEffectsOptions = {}) => {
  const { enableParallax = true, enableRevealOnScroll = true, enableMagneticHover = true } = options;
  
  // Parallax effect inspired by Apple
  const handleParallax = useCallback(() => {
    if (!enableParallax) return;
    
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.parallax-element');
    
    parallaxElements.forEach((element, index) => {
      const rate = scrolled * -0.5 * (index + 1) * 0.1;
      const opacity = Math.max(0, 1 - scrolled / 1000);
      
      if (element instanceof HTMLElement) {
        element.style.transform = `translate3d(0, ${rate}px, 0)`;
        element.style.opacity = opacity.toString();
      }
    });
  }, [enableParallax]);

  // Reveal elements on scroll
  const handleRevealOnScroll = useCallback(() => {
    if (!enableRevealOnScroll) return;
    
    const elements = document.querySelectorAll('.reveal-on-scroll');
    const windowHeight = window.innerHeight;
    
    elements.forEach((element) => {
      const elementTop = element.getBoundingClientRect().top;
      const elementVisible = 150;
      
      if (elementTop < windowHeight - elementVisible) {
        element.classList.add('revealed');
      }
    });
  }, [enableRevealOnScroll]);

  // Magnetic hover effect
  const setupMagneticHover = useCallback(() => {
    if (!enableMagneticHover) return;
    
    const magneticElements = document.querySelectorAll('.magnetic-hover');
    
    magneticElements.forEach((element) => {
      const handleMouseMove = (e: Event) => {
        const mouseEvent = e as MouseEvent;
        const rect = element.getBoundingClientRect();
        const x = mouseEvent.clientX - rect.left - rect.width / 2;
        const y = mouseEvent.clientY - rect.top - rect.height / 2;
        
        const distance = Math.sqrt(x * x + y * y);
        const maxDistance = 100;
        
        if (distance < maxDistance) {
          const force = (maxDistance - distance) / maxDistance;
          const translateX = x * force * 0.3;
          const translateY = y * force * 0.3;
          
          if (element instanceof HTMLElement) {
            element.style.transform = `translate(${translateX}px, ${translateY}px) scale(${1 + force * 0.1})`;
          }
        }
      };
      
      const handleMouseLeave = () => {
        if (element instanceof HTMLElement) {
          element.style.transform = 'translate(0, 0) scale(1)';
        }
      };
      
      element.addEventListener('mousemove', handleMouseMove);
      element.addEventListener('mouseleave', handleMouseLeave);
      
      return () => {
        element.removeEventListener('mousemove', handleMouseMove);
        element.removeEventListener('mouseleave', handleMouseLeave);
      };
    });
  }, [enableMagneticHover]);

  // Smooth scroll with easing
  const smoothScrollTo = useCallback((target: string | number, duration: number = 1000) => {
    const startPosition = window.pageYOffset;
    let targetPosition: number;
    
    if (typeof target === 'string') {
      const element = document.querySelector(target);
      if (!element) return;
      targetPosition = element.getBoundingClientRect().top + startPosition - 80;
    } else {
      targetPosition = target;
    }
    
    const distance = targetPosition - startPosition;
    let startTime: number | null = null;
    
    const easeInOutCubic = (t: number): number => {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };
    
    const animation = (currentTime: number) => {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      const ease = easeInOutCubic(progress);
      
      window.scrollTo(0, startPosition + distance * ease);
      
      if (progress < 1) {
        requestAnimationFrame(animation);
      }
    };
    
    requestAnimationFrame(animation);
  }, []);

  // Main scroll handler with throttling
  const scrollHandler = useCallback(() => {
    let ticking = false;
    
    return () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleParallax();
          handleRevealOnScroll();
          ticking = false;
        });
        ticking = true;
      }
    };
  }, [handleParallax, handleRevealOnScroll]);

  useEffect(() => {
    const throttledScrollHandler = scrollHandler();
    
    window.addEventListener('scroll', throttledScrollHandler, { passive: true });
    window.addEventListener('resize', throttledScrollHandler, { passive: true });
    
    // Initial setup
    handleRevealOnScroll();
    setupMagneticHover();
    
    return () => {
      window.removeEventListener('scroll', throttledScrollHandler);
      window.removeEventListener('resize', throttledScrollHandler);
    };
  }, [scrollHandler, handleRevealOnScroll, setupMagneticHover]);

  return {
    smoothScrollTo,
  };
};
