"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Lets a section rise into place the first time it enters the viewport.
 * Uses IntersectionObserver, never a scroll listener, and reveals once.
 * With reduced motion the section only fades. Without JavaScript the
 * `reveal` class is neutralised by a <noscript> rule in the root layout.
 */
export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={
        "reveal transition-[opacity,transform] duration-700 ease-settle " +
        (shown ? "opacity-100" : "opacity-0 motion-safe:translate-y-8") +
        ` ${className}`
      }
    >
      {children}
    </div>
  );
}
