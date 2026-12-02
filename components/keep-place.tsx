"use client";

import { useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

export function KeepPlace() {
  const { pending } = useFormStatus();
  const y = useRef<number | null>(null);

  useEffect(() => {
    if (pending) {
      y.current = window.scrollY;
      return;
    }
    if (y.current === null) return;
    const top = y.current;
    y.current = null;
    const restore = () => window.scrollTo(0, top);
    restore();
    const frame = requestAnimationFrame(restore);
    return () => cancelAnimationFrame(frame);
  }, [pending]);

  return null;
}
