import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { ViewMode } from "../types";
import { hasWebGLSupport, subscribeRenderVisibility } from "../lib/webgl";
import { cn } from "../utils";

interface HeroCanvas3DProps {
  mode: ViewMode;
  variant: "hologram" | "core";
  reduceMotion: boolean;
  className?: string;
}

const MODE_PALETTE: Record<
  ViewMode,
  { primary: number; secondary: number; ring: number; emissive: number }
> = {
  default: { primary: 0x00f0ff, secondary: 0x8a2be2, ring: 0x00f0ff, emissive: 0x052838 },
  founder: { primary: 0x8a2be2, secondary: 0x10b981, ring: 0x10b981, emissive: 0x1e0b38 },
  recruiter: { primary: 0x00f0ff, secondary: 0xd4af37, ring: 0x00f0ff, emissive: 0x072434 },
  creative: { primary: 0xd4af37, secondary: 0xc026d3, ring: 0xd4af37, emissive: 0x2d1e07 },
};

function StaticCoreFallback({ variant }: { variant: "hologram" | "core" }) {
  return (
    <div className="w-full h-full flex items-center justify-center pointer-events-none select-none">
      <div
        className={cn(
          "relative flex items-center justify-center rounded-full border border-brand-cyan/30",
          variant === "core" ? "w-56 h-56" : "w-44 h-44 opacity-60"
        )}
      >
        <div className="w-40 h-40 rounded-full border border-dashed border-brand-violet/40 flex items-center justify-center">
          <div className="w-24 h-24 rounded-2xl rotate-45 border border-brand-cyan/50 bg-gradient-to-br from-brand-cyan/15 to-brand-violet/20 shadow-[0_0_40px_rgba(0,240,255,0.2)]" />
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive WebGL Three.js obsidian neural core.
 * Supports smooth pointer drag-to-orbit with inertia, mode-reactive lighting,
 * automatic offscreen rAF pausing, and clean GPU disposal.
 */
export function HeroCanvas3D({ mode, variant, reduceMotion, className }: HeroCanvas3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState<boolean>(() => hasWebGLSupport());
  const modeRef = useRef<ViewMode>(mode);
  const variantRef = useRef<"hologram" | "core">(variant);

  // Store refs for live uniform updates without re-mounting WebGL context
  const materialRefs = useRef<{
    wire?: THREE.MeshBasicMaterial;
    core?: THREE.MeshStandardMaterial;
    ring1?: THREE.MeshBasicMaterial;
    ring2?: THREE.MeshBasicMaterial;
    keyLight?: THREE.PointLight;
    rimLight?: THREE.PointLight;
  }>({});

  useEffect(() => {
    modeRef.current = mode;
    const palette = MODE_PALETTE[mode];
    const refs = materialRefs.current;
    refs.wire?.color.setHex(palette.primary);
    refs.core?.emissive.setHex(palette.emissive);
    refs.ring1?.color.setHex(palette.ring);
    refs.ring2?.color.setHex(palette.secondary);
    refs.keyLight?.color.setHex(palette.primary);
    refs.rimLight?.color.setHex(palette.secondary);
  }, [mode]);

  useEffect(() => {
    variantRef.current = variant;
  }, [variant]);

  useEffect(() => {
    if (reduceMotion || !webglReady) return;
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglReady(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const canvasEl = renderer.domElement;
    canvasEl.style.width = "100%";
    canvasEl.style.height = "100%";
    canvasEl.style.display = "block";
    container.replaceChildren(canvasEl);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 5.4);

    const initialPalette = MODE_PALETTE[modeRef.current];

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(initialPalette.primary, 18, 18);
    keyLight.position.set(3.2, 2.8, 3.6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(initialPalette.secondary, 15, 18);
    rimLight.position.set(-3.4, -2.2, 2.8);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Faceted Obsidian Core
    const coreGeo = new THREE.IcosahedronGeometry(1.12, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x090b18,
      emissive: initialPalette.emissive,
      emissiveIntensity: 0.75,
      metalness: 0.85,
      roughness: 0.22,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    // 2. Wireframe Neural Shell
    const wireGeo = new THREE.IcosahedronGeometry(1.15, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: initialPalette.primary,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    rootGroup.add(wireMesh);

    // 3. Outer Geodesic Lattice
    const cageGeo = new THREE.IcosahedronGeometry(1.58, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.11,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    rootGroup.add(cageMesh);

    // 4. Orbital Rings + Micro Satellites
    const ring1Geo = new THREE.TorusGeometry(1.88, 0.012, 12, 96);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: initialPalette.ring,
      transparent: true,
      opacity: 0.55,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.set(Math.PI / 2.6, Math.PI / 7, 0);
    rootGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(2.14, 0.01, 12, 96);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: initialPalette.secondary,
      transparent: true,
      opacity: 0.4,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.set(-Math.PI / 3.2, Math.PI / 4, 0);
    rootGroup.add(ring2);

    const satGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const satMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const sat1 = new THREE.Mesh(satGeo, satMat);
    sat1.position.set(1.88, 0, 0);
    ring1.add(sat1);

    const sat2 = new THREE.Mesh(satGeo, satMat);
    sat2.position.set(-2.14, 0, 0);
    ring2.add(sat2);

    // 5. Deep Orbital Particle Cloud
    const particleCount = 160;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / particleCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 1.9 + (i % 5) * 0.24;
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particlesMat = new THREE.PointsMaterial({
      color: 0xa5f3fc,
      size: 0.032,
      transparent: true,
      opacity: 0.65,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    rootGroup.add(particles);

    materialRefs.current = {
      wire: wireMat,
      core: coreMat,
      ring1: ring1Mat,
      ring2: ring2Mat,
      keyLight,
      rimLight,
    };

    // Drag & inertia state
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0;
    let targetRotX = 0.24;
    let targetRotY = -0.3;

    const handlePointerDown = (e: PointerEvent) => {
      if (variantRef.current !== "core") return;
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvasEl.setPointerCapture?.(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging || variantRef.current !== "core") return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.008;
      velX = dy * 0.008;
      targetRotY += velY;
      targetRotX = Math.max(-1.2, Math.min(1.2, targetRotX + velX));
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      canvasEl.releasePointerCapture?.(e.pointerId);
    };

    canvasEl.addEventListener("pointerdown", handlePointerDown);
    canvasEl.addEventListener("pointermove", handlePointerMove);
    canvasEl.addEventListener("pointerup", handlePointerUp);
    canvasEl.addEventListener("pointercancel", handlePointerUp);

    const resize = () => {
      const width = container.clientWidth || 380;
      const height = container.clientHeight || 440;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    let isActive = true;
    let rafId = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      rafId = 0;
      if (!isActive) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!isDragging) {
        targetRotY += 0.34 * dt + velY * 0.92;
        targetRotX += velX * 0.92;
        velX *= 0.9;
        velY *= 0.9;
      }

      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.14;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.14;

      cageMesh.rotation.y -= 0.18 * dt;
      cageMesh.rotation.x += 0.09 * dt;
      ring1.rotation.z += 0.45 * dt;
      ring2.rotation.z -= 0.38 * dt;
      particles.rotation.y -= 0.12 * dt;

      const scaleTarget = variantRef.current === "core" ? 1 : 0.92;
      rootGroup.scale.lerp(new THREE.Vector3(scaleTarget, scaleTarget, scaleTarget), 0.08);

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (!rafId && isActive) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const unsubscribeVisibility = subscribeRenderVisibility(container, (visible) => {
      isActive = visible;
      if (visible) startLoop();
      else stopLoop();
    });

    startLoop();

    return () => {
      stopLoop();
      unsubscribeVisibility();
      resizeObserver.disconnect();
      canvasEl.removeEventListener("pointerdown", handlePointerDown);
      canvasEl.removeEventListener("pointermove", handlePointerMove);
      canvasEl.removeEventListener("pointerup", handlePointerUp);
      canvasEl.removeEventListener("pointercancel", handlePointerUp);
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      satGeo.dispose();
      satMat.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      renderer.dispose();
    };
  }, [reduceMotion, webglReady]);

  if (reduceMotion || !webglReady) {
    return (
      <div className={cn("w-full h-full", className)}>
        <StaticCoreFallback variant={variant} />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn(
        "canvas-visibility-gate w-full h-full select-none",
        variant === "core" ? "cursor-grab active:cursor-grabbing touch-none" : "pointer-events-none",
        className
      )}
    />
  );
}
