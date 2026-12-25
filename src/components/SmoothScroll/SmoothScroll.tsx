import { ReactNode } from "react";
import { ReactLenis } from "@studio-freight/react-lenis";
import { useMotionEnabled } from "../MotionToggle";

export default function SmoothScroll({ children }: { children: ReactNode }) {
  const { enabled } = useMotionEnabled();

  if (!enabled) return <>{children}</>;

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.09,
        duration: 1.05,
        wheelMultiplier: 1,
        smoothWheel: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}
