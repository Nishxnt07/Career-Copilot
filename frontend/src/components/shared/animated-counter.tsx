"use client";

import { useEffect, useState } from "react";
import { motion, useSpring, useTransform } from "framer-motion";

export function AnimatedCounter({
  value,
  duration = 0.8,
  suffix = "",
}: {
  value: number;
  duration?: number;
  suffix?: string;
}) {
  const spring = useSpring(0, { duration: duration * 1000 });
  const display = useTransform(spring, (v) => Math.round(v));
  const [shown, setShown] = useState(0);

  useEffect(() => {
    spring.set(value);
    const unsub = display.on("change", (v) => setShown(v));
    return unsub;
  }, [value, spring, display]);

  return (
    <motion.span className="tabular-nums">
      {shown}
      {suffix}
    </motion.span>
  );
}
