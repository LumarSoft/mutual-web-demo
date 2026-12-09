"use client";

import { useEffect, useState } from "react";
import { animate } from "framer-motion";

export function CountUp({ to, duration = 1.4, delay = 0 }: { to: number; duration?: number; delay?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const controls = animate(0, to, {
      duration,
      delay,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (x) => setV(Math.round(x)),
    });
    return () => controls.stop();
  }, [to, duration, delay]);
  return <>{v.toLocaleString("es-AR")}</>;
}
