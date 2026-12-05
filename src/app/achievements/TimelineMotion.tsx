"use client";

import { type ReactNode, useEffect, useRef } from "react";
import styles from "./page.module.css";

export default function TimelineMotion({ children }: { children: ReactNode }) {
  const timeline = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = timeline.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const slots = root.querySelectorAll("[data-timeline-slot]");

    // Observe the unmoving slots, not the cards whose bounds are animated.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.toggleAttribute(
            "data-timeline-visible",
            entry.isIntersecting,
          );
        }
        root.setAttribute("data-timeline-motion", "");
      },
      { rootMargin: "-144px 0px -72px 0px", threshold: 0.01 },
    );
    for (const slot of slots) observer.observe(slot);

    return () => {
      observer.disconnect();
      root.removeAttribute("data-timeline-motion");
      for (const slot of slots) slot.removeAttribute("data-timeline-visible");
    };
  }, []);

  return (
    <div ref={timeline} className={styles.timeline}>
      {children}
    </div>
  );
}
