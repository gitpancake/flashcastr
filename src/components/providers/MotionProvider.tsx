"use client";

import { LazyMotion, MotionConfig } from "motion/react";

const loadMotionFeatures = () => import("~/lib/motionFeatures").then((module) => module.default);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures}>{children}</LazyMotion>
    </MotionConfig>
  );
}
