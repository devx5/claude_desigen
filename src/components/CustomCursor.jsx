import { useEffect, useRef, useState } from 'react';

export default function CustomCursor() {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const mousePos = useRef({ x: -100, y: -100 });
  const outerPos = useRef({ x: -100, y: -100 });
  const rafRef = useRef(null);

  useEffect(() => {
    // تعطيل الماوس المخصص على شاشات اللمس لتجنب أي تعليق
    if (window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const handleMouseMove = (e) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
      setIsVisible(true);

      if (innerRef.current) {
        innerRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      }

      const target = e.target.closest('a, button, [role="button"], input, textarea, select, .cursor-pointer');
      setIsHovering(Boolean(target));
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const animateOuter = () => {
      outerPos.current.x += (mousePos.current.x - outerPos.current.x) * 0.22;
      outerPos.current.y += (mousePos.current.y - outerPos.current.y) * 0.22;

      if (outerRef.current) {
        outerRef.current.style.transform = `translate3d(${outerPos.current.x + 5}px, ${outerPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      rafRef.current = requestAnimationFrame(animateOuter);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    rafRef.current = requestAnimationFrame(animateOuter);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <>
      {/* الدائرة الخارجية */}
      <div
        ref={outerRef}
        aria-hidden="true"
        className={`fixed top-0 left-0 w-[25px] h-[25px] rounded-full border border-brand-500 pointer-events-none z-[999991] print:hidden transition-[background-color,opacity] duration-200 ease-out ${
          isHovering ? 'bg-brand-500/40' : 'bg-transparent'
        }`}
      />

      {/* الدائرة الداخلية */}
      <div
        ref={innerRef}
        aria-hidden="true"
        className={`fixed top-0 left-0 rounded-full bg-brand-500 pointer-events-none z-[999991] print:hidden transition-[width,height,opacity] duration-300 ease-out ${
          isHovering ? 'w-[25px] h-[25px] opacity-40' : 'w-[10px] h-[10px] opacity-30'
        }`}
      />
    </>
  );
}