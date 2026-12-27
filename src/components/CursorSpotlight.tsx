import { useEffect, useRef } from 'react';

/** Desktop-only cursor spotlight behind the hero. */
export default function CursorSpotlight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const move = (e: MouseEvent) => {
      el.style.opacity = '1';
      el.style.transform = `translate(${e.clientX - 250}px, ${e.clientY - 250}px)`;
    };
    const leave = () => {
      el.style.opacity = '0';
    };
    window.addEventListener('mousemove', move);
    document.documentElement.addEventListener('mouseleave', leave);
    return () => {
      window.removeEventListener('mousemove', move);
      document.documentElement.removeEventListener('mouseleave', leave);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-0 hidden h-[500px] w-[500px] rounded-full opacity-0 transition-opacity duration-500 md:block"
      style={{
        background:
          'radial-gradient(circle, rgba(124,58,237,0.14) 0%, rgba(124,58,237,0.05) 40%, transparent 70%)',
      }}
    />
  );
}
