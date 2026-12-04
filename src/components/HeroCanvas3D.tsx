import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { ViewMode } from "../types";
import { hasWebGLSupport, subscribeRenderVisibility } from "../lib/webgl";
import { cn } from "../utils";

interface HeroCanvas3DProps {
  mode: ViewMode;
  reduceMotion: boolean;
  className?: string;
}

const MODE_PALETTE: Record<
  ViewMode,
  { primary: number; secondary: number; accent: number; emissive: number }
> = {
  default: { primary: 0x00f0ff, secondary: 0x8a2be2, accent: 0xd4af37, emissive: 0x06384d },
  founder: { primary: 0x8a2be2, secondary: 0x10b981, accent: 0x00f0ff, emissive: 0x260c47 },
  recruiter: { primary: 0x00f0ff, secondary: 0xd4af37, accent: 0x38bdf8, emissive: 0x063046 },
  creative: { primary: 0xd4af37, secondary: 0xc026d3, accent: 0x00f0ff, emissive: 0x3b2406 },
};

/**
 * Interactive WebGL Three.js Obsidian Quantum Core shown when the user selects
 * the "3D Core" view (never overlaid across the executive portrait face).
 * Features a crystalline faceted torus-knot heart, glassmorphic obsidian shell,
 * counter-rotating precision gyro rings, orbiting satellite nodes, and smooth drag inertia.
 */
export function HeroCanvas3D({ mode, reduceMotion, className }: HeroCanvas3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState<boolean>(() => hasWebGLSupport());
  const modeRef = useRef<ViewMode>(mode);

  const materialRefs = useRef<{
    knot?: THREE.MeshStandardMaterial;
    shellWire?: THREE.MeshBasicMaterial;
    ring1?: THREE.MeshStandardMaterial;
    ring2?: THREE.MeshStandardMaterial;
    keyLight?: THREE.PointLight;
    rimLight?: THREE.PointLight;
  }>({});

  useEffect(() => {
    modeRef.current = mode;
    const p = MODE_PALETTE[mode];
    const refs = materialRefs.current;
    refs.knot?.color.setHex(p.primary);
    refs.knot?.emissive.setHex(p.emissive);
    refs.shellWire?.color.setHex(p.primary);
    refs.ring1?.color.setHex(p.primary);
    refs.ring1?.emissive.setHex(p.primary);
    refs.ring2?.color.setHex(p.secondary);
    refs.ring2?.emissive.setHex(p.secondary);
    refs.keyLight?.color.setHex(p.primary);
    refs.rimLight?.color.setHex(p.secondary);
  }, [mode]);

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
    camera.position.set(0, 0.15, 5.5);

    const p = MODE_PALETTE[modeRef.current];

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const keyLight = new THREE.PointLight(p.primary, 26, 22);
    keyLight.position.set(3.4, 3.0, 4.0);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(p.secondary, 22, 22);
    rimLight.position.set(-3.6, -2.5, 3.2);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(p.accent, 14, 18);
    accentLight.position.set(0, 3.8, -2.5);
    scene.add(accentLight);

    const rootGroup = new THREE.Group();
    rootGroup.position.y = 0.25;
    scene.add(rootGroup);

    // 1. Sculpted Glowing Quantum Torus-Knot Core
    const knotGeo = new THREE.TorusKnotGeometry(0.68, 0.18, 128, 24, 2, 3);
    const knotMat = new THREE.MeshStandardMaterial({
      color: p.primary,
      emissive: p.emissive,
      emissiveIntensity: 1.15,
      metalness: 0.78,
      roughness: 0.18,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    rootGroup.add(knotMesh);

    // 2. Faceted Translucent Obsidian Crystal Shell
    const shellGeo = new THREE.OctahedronGeometry(1.36, 1);
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1026,
      metalness: 0.4,
      roughness: 0.12,
      transmission: 0.5,
      transparent: true,
      opacity: 0.42,
      flatShading: true,
    });
    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    rootGroup.add(shellMesh);

    const shellWireGeo = new THREE.OctahedronGeometry(1.39, 1);
    const shellWireMat = new THREE.MeshBasicMaterial({
      color: p.primary,
      wireframe: true,
      transparent: true,
      opacity: 0.36,
    });
    const shellWireMesh = new THREE.Mesh(shellWireGeo, shellWireMat);
    rootGroup.add(shellWireMesh);

    // 3. Precision Metallic Gyroscope Rings + Glowing Satellites
    const ring1Geo = new THREE.TorusGeometry(1.78, 0.022, 16, 100);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: p.primary,
      emissive: p.primary,
      emissiveIntensity: 0.65,
      metalness: 0.85,
      roughness: 0.2,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.set(Math.PI / 2.7, Math.PI / 8, 0);
    rootGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(2.05, 0.018, 16, 100);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: p.secondary,
      emissive: p.secondary,
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.25,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.set(-Math.PI / 3.1, Math.PI / 4, 0);
    rootGroup.add(ring2);

    const satGeo = new THREE.SphereGeometry(0.07, 16, 16);
    const satMat1 = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const satMat2 = new THREE.MeshBasicMaterial({ color: 0xd4af37 });
    const sat1 = new THREE.Mesh(satGeo, satMat1);
    sat1.position.set(1.78, 0, 0);
    ring1.add(sat1);
    const sat2 = new THREE.Mesh(satGeo, satMat2);
    sat2.position.set(-2.05, 0, 0);
    ring2.add(sat2);

    // 4. Orbital Micro-Particle Halo
    const pCount = 220;
    const pos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / pCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const rad = 1.65 + (i % 6) * 0.22;
      pos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = rad * Math.cos(phi);
      pos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
    }
    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const ptsMat = new THREE.PointsMaterial({
      color: 0xcffafe,
      size: 0.036,
      transparent: true,
      opacity: 0.78,
    });
    const pts = new THREE.Points(ptsGeo, ptsMat);
    rootGroup.add(pts);

    materialRefs.current = {
      knot: knotMat,
      shellWire: shellWireMat,
      ring1: ring1Mat,
      ring2: ring2Mat,
      keyLight,
      rimLight,
    };

    // Drag & inertia controls
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0;
    let targetRotX = 0.2;
    let targetRotY = -0.25;

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvasEl.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.009;
      velX = dy * 0.009;
      targetRotY += velY;
      targetRotX = Math.max(-1.2, Math.min(1.2, targetRotX + velX));
    };
    const onUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      canvasEl.releasePointerCapture?.(e.pointerId);
    };

    canvasEl.addEventListener("pointerdown", onDown);
    canvasEl.addEventListener("pointermove", onMove);
    canvasEl.addEventListener("pointerup", onUp);
    canvasEl.addEventListener("pointercancel", onUp);

    const resize = () => {
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let isActive = true;
    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      rafId = 0;
      if (!isActive) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!isDragging) {
        targetRotY += 0.38 * dt + velY * 0.92;
        targetRotX += velX * 0.92;
        velX *= 0.9;
        velY *= 0.9;
      }

      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.14;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.14;

      knotMesh.rotation.x += 0.55 * dt;
      knotMesh.rotation.y -= 0.42 * dt;
      shellMesh.rotation.y -= 0.18 * dt;
      shellWireMesh.rotation.y = shellMesh.rotation.y;
      ring1.rotation.z += 0.55 * dt;
      ring2.rotation.z -= 0.42 * dt;
      pts.rotation.y -= 0.14 * dt;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(frame);
    };

    const start = () => {
      if (!rafId && isActive) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(frame);
      }
    };
    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const unsubVis = subscribeRenderVisibility(container, (vis) => {
      isActive = vis;
      if (vis) start();
      else stop();
    });
    start();

    return () => {
      stop();
      unsubVis();
      ro.disconnect();
      canvasEl.removeEventListener("pointerdown", onDown);
      canvasEl.removeEventListener("pointermove", onMove);
      canvasEl.removeEventListener("pointerup", onUp);
      canvasEl.removeEventListener("pointercancel", onUp);
      knotGeo.dispose();
      knotMat.dispose();
      shellGeo.dispose();
      shellMat.dispose();
      shellWireGeo.dispose();
      shellWireMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      satGeo.dispose();
      satMat1.dispose();
      satMat2.dispose();
      ptsGeo.dispose();
      ptsMat.dispose();
      renderer.dispose();
    };
  }, [reduceMotion, webglReady]);

  if (reduceMotion || !webglReady) {
    return (
      <div className={cn("w-full h-full flex items-center justify-center", className)}>
        <div className="w-44 h-44 rounded-full border border-brand-cyan/35 flex items-center justify-center bg-brand-cyan/5 shadow-[0_0_50px_rgba(0,240,255,0.2)]">
          <div className="w-28 h-28 rounded-2xl rotate-45 border border-brand-violet/50 bg-gradient-to-br from-brand-cyan/20 to-brand-violet/25" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D Obsidian Quantum Core. Drag to spin."
      className={cn(
        "canvas-visibility-gate w-full h-full select-none cursor-grab active:cursor-grabbing touch-none",
        className
      )}
    />
  );
}
