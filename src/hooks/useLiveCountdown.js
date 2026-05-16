// src/hooks/useLiveCountdown.js
import { useState, useEffect } from "react";

// Re-renders caller every `intervalMs` milliseconds.
// Returns a tick counter (number) that increments each interval.
export default function useLiveCountdown(intervalMs = 1000) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return tick;
}
