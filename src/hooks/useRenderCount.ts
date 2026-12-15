import { useRef } from 'react';

/**
 * Counts how many times the component function body executed (rendered).
 * Uses a ref so incrementing never triggers an extra render cycle.
 */
export function useRenderCount(): number {
  const countRef = useRef(0);
  countRef.current += 1;
  return countRef.current;
}
