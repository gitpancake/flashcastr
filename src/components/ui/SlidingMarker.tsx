"use client";

import { LazyMotion, MotionConfig, m } from "motion/react";
import { SPRING } from "~/lib/motion";

const loadMotionFeatures = () => import("~/lib/motionFeatures").then((module) => module.default);

export function SlidingMarker({ layoutId }: { layoutId: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures}>
        <m.span
          aria-hidden="true"
          data-marker
          layoutId={layoutId}
          transition={SPRING}
          className="absolute inset-0 bg-foreground"
        />
      </LazyMotion>
    </MotionConfig>
  );
}
