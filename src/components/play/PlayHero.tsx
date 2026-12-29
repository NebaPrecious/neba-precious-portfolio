"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { enableMotion, haptic, isTouchDevice, motionNeedsPermission, startMotion, tilt } from "./motion";
import type { PlaygroundHandle } from "./Playground";
import type { SceneSpec } from "./types";

// Each scene is its own lazily-loaded chunk; a page only downloads the one it uses.
const Playground = dynamic(() => import("./Playground"), { ssr: false, loading: () => null });
const Devices = dynamic(() => import("./scenes/Devices"), { ssr: false, loading: () => null });
const Orbit = dynamic(() => import("./scenes/Orbit"), { ssr: false, loading: () => null });
const Lanyard = dynamic(() => import("./scenes/Lanyard"), { ssr: false, loading: () => null });

/** WebGL + enough horsepower + motion allowed → load the 3D scene. */
function canPlay() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if ((nav.deviceMemory ?? 8) < 3 || (navigator.hardwareConcurrency ?? 8) < 3) return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * An interactive 3D scene in its own stage, placed under the page title so
 * it never sits behind text. Every page gets a different idea (toy box,
 * devices, orbit, lanyard). Until (or unless) the scene loads, a static
 * composition is shown so the stage is never empty.
 */
export default function PlayHero({
  scene,
  children,
  className = "",
  label,
  fallbackWord,
  minWidth,
}: {
  scene: SceneSpec;
  /** Optional overlay inside the stage (rare; page titles live above it). */
  children?: React.ReactNode;
  className?: string;
  /** Accessible name for the stage region. */
  label?: string;
  /** Letters for the static fallback (defaults to the toy box's first word). */
  fallbackWord?: string;
  /** Only load the 3D scene at or above this viewport width (px). */
  minWidth?: number;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const apiRef = useRef<PlaygroundHandle | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  // Phones: start the tilt/shake sensors. iOS needs a tap first, so motion
  // access is requested quietly on the first tap inside the hero.
  useEffect(() => {
    if (isTouchDevice()) startMotion();
  }, []);

  useEffect(() => {
    if (!canPlay()) return;
    if (minWidth && !window.matchMedia(`(min-width: ${minWidth}px)`).matches) return;
    const start = () => setEnabled(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(start, 600);
    return () => clearTimeout(id);
  }, [minWidth]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function onPointerDown(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" && motionNeedsPermission() && !tilt.enabled) void enableMotion();
    if (scene.type !== "toybox") return;
    if ((event.target as HTMLElement).closest("a, button, input, textarea, select")) return;
    apiRef.current?.bounce();
    if (event.pointerType !== "mouse") haptic(10);
  }

  const word = fallbackWord ?? (scene.type === "toybox" ? scene.words[0] : "");
  const common = { eventSource: sectionRef, paused: !visible, onReady: () => setReady(true) };

  return (
    <div
      ref={sectionRef as React.RefObject<HTMLDivElement>}
      className={`play-stage ${className}`.trim()}
      data-scene={scene.type}
      data-playing={enabled && ready}
      onPointerDown={onPointerDown}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {word && (
        <div className="play-fallback" aria-hidden="true">
          {[...word].map((l, i) => (
            <span key={i} style={{ "--i": i } as React.CSSProperties}>
              {l}
            </span>
          ))}
        </div>
      )}

      {enabled && (
        <div className="play-canvas">
          {scene.type === "toybox" && <Playground {...common} scene={scene} apiRef={apiRef} />}
          {scene.type === "devices" && <Devices {...common} scene={scene} />}
          {scene.type === "orbit" && <Orbit {...common} scene={scene} />}
          {scene.type === "lanyard" && <Lanyard {...common} scene={scene} />}
        </div>
      )}

      {children}
    </div>
  );
}
