"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The tagline in large type. Words start muted and switch to full
 * strength one at a time, in reading order, as the block crosses a
 * trigger line while scrolling. The scroll handler is throttled through
 * requestAnimationFrame.
 */
export function TaglineReveal({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = lines.map((line) => line.split(" "));
  const total = words.reduce((sum, line) => sum + line.length, 0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const rect = node.getBoundingClientRect();
      const viewport = window.innerHeight;
      // 0 when the block's top reaches 85% of the viewport height,
      // 1 when its bottom reaches 45%.
      const start = viewport * 0.85;
      const end = viewport * 0.45 - rect.height;
      const progress = (start - rect.top) / (start - end);
      setActive(Math.round(Math.max(0, Math.min(1, progress)) * total));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [total]);

  // Position of each line's first word in the overall reading order.
  const offsets = words.map((_, lineIndex) =>
    words.slice(0, lineIndex).reduce((sum, line) => sum + line.length, 0),
  );

  return (
    <p ref={ref} className="font-display text-4xl font-medium text-ink sm:text-5xl">
      {words.map((line, lineIndex) => (
        <span key={lineIndex} className="block">
          {line.map((word, wordIndex) => {
            const position = (offsets[lineIndex] ?? 0) + wordIndex;
            return (
              <span
                key={position}
                className={
                  "tagline-word transition-opacity duration-500 ease-settle " +
                  (position < active ? "opacity-100" : "opacity-30")
                }
              >
                {word}{" "}
              </span>
            );
          })}
        </span>
      ))}
    </p>
  );
}
