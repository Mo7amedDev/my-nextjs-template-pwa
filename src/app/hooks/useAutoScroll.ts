'use client'

import { useEffect, useRef } from "react";

/**
 * Hook to automatically scroll a container to bottom when content changes.
 * 
 * @param deps - dependencies to watch for scrolling (usually messages array or string)
 * @returns ref - attach to the scrollable container
 */
export function useAutoScroll(deps: any[] = []) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // If it's a Radix ScrollArea, the actual scrollable element is the Viewport
    const scrollableElement = containerRef.current.querySelector('[data-slot="scroll-area-viewport"]') || containerRef.current;

    // scroll to bottom smoothly
    scrollableElement.scrollTo({
      top: scrollableElement.scrollHeight,
      behavior: "smooth",
    });
  }, deps);

  return containerRef;
}
