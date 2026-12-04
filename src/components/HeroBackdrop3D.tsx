import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { ViewMode } from "../types";
import { hasWebGLSupport, subscribeRenderVisibility } from "../lib/webgl";

interface HeroBackdrop3DProps {
  mode: ViewMode;
  reduceMotion: boolean;
}

const BACKDROP_PALETTE: Record<ViewMode, { wave: number; nodes: number; beam: number }> = {
  default: { wave: 0x00f0ff, nodes: 0x8a2be2, beam: 0x00f0ff },
  founder: { wave: 0x8a2be2, nodes: 0x10b981, beam: 0x10b981 },
  recruiter: { wave: 0x00f0ff, nodes: 0xd4af37, beam: 0x00f0ff },
  creative: { wave: 0xd4af37, nodes: 0xc026d3, beam: 0xd4af37 },
};

/**
 * Full-bleed WebGL Three.js interactive Hero Backdrop:
 * - Animated undulating 3D neural wave mesh (cyan/violet/gold horizon)
 * - Floating depth-parallax particle stars & synaptic light beams
 * - Smooth cursor camera parallax without React re-renders
 * - Automatically pauses offscreen and respects reduced-motion.
 */
export function HeroBackdrop3D({ mode, reduceMotion }: HeroBackdrop3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState<boolean>(() => hasWebGLSupport());
  const modeRef = useRef<ViewMode>(mode);
  const matRefs = useRef<{
    wave?: THREE.MeshBasicMaterial;
    points?: THREE.PointsMaterial;
    lines?: THREE.LineBasicMaterial;
  }>({});

  useEffect(() => {
    modeRef.current = mode;
    const p = BACKDROP_PALETTE[mode];
    matRefs.current.wave?.color.setHex(p.wave);
    matRefs.current.points?.color.setHex(p.nodes);
    matRefs.current.lines?.color.setHex(p.beam);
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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const canvasEl = renderer.domElement;
    canvasEl.style.width = "100%";
    canvasEl.style.height = "100%";
    canvasEl.style.display = "block";
    container.replaceChildren(canvasEl);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050510, 0.045);

    const camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.1, 80);
    camera.position.set(0, 3.4, 11.5);
    camera.lookAt(0, -0.5, 0);

    const pal = BACKDROP_PALETTE[modeRef.current];

    // 1. Undulating 3D Wireframe Spatial Terrain / Cyber Wave Floor
    const waveCols = 42;
    const waveRows = 26;
    const waveGeo = new THREE.PlaneGeometry(36, 22, waveCols, waveRows);
    waveGeo.rotateX(-Math.PI / 2.25);

    const basePositions = new Float32Array(waveGeo.attributes.position.array);
    const waveMat = new THREE.MeshBasicMaterial({
      color: pal.wave,
      wireframe: true,
      transparent: true,
      opacity: 0.19,
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.position.set(0, -2.5, -4);
    scene.add(waveMesh);

    // 2. Floating 3D Neural Constellation Particles + Connecting Synapses
    const nodeCount = 58;
    const nodeCoords: THREE.Vector3[] = [];
    const ptArr = new Float32Array(nodeCount * 3);
    for (let i = 0; i < nodeCount; i++) {
      const x = (((i * 73.13) % 100) / 100 - 0.5) * 26;
      const y = (((i * 39.71) % 100) / 100 - 0.35) * 11;
      const z = -(((i * 53.37) % 100) / 100) * 14 + 2;
      ptArr[i * 3] = x;
      ptArr[i * 3 + 1] = y;
      ptArr[i * 3 + 2] = z;
      nodeCoords.push(new THREE.Vector3(x, y, z));
    }

    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute("position", new THREE.BufferAttribute(ptArr, 3));
    const pointsMat = new THREE.PointsMaterial({
      color: pal.nodes,
      size: 0.14,
      transparent: true,
      opacity: 0.72,
    });
    const points = new THREE.Points(pointsGeo, pointsMat);
    scene.add(points);

    const linePositions: number[] = [];
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        if (nodeCoords[i].distanceTo(nodeCoords[j]) < 4.6) {
          linePositions.push(
            nodeCoords[i].x,
            nodeCoords[i].y,
            nodeCoords[i].z,
            nodeCoords[j].x,
            nodeCoords[j].y,
            nodeCoords[j].z
          );
        }
      }
    }
    const linesGeo = new THREE.BufferGeometry();
    linesGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
    const linesMat = new THREE.LineBasicMaterial({
      color: pal.beam,
      transparent: true,
      opacity: 0.14,
    });
    const lines = new THREE.LineSegments(linesGeo, linesMat);
    scene.add(lines);

    matRefs.current = { wave: waveMat, points: pointsMat, lines: linesMat };

    // Mouse parallax target
    let mouseX = 0;
    let mouseY = 0;
    const onPointerMove = (e: PointerEvent) => {
      mouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      mouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const resize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let active = true;
    let rafId = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      rafId = 0;
      if (!active) return;

      const t = (now - startTime) * 0.00085;
      const posAttr = waveGeo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = basePositions[i];
        const by = basePositions[i + 1];
        const bz = basePositions[i + 2];
        arr[i + 1] =
          by +
          Math.sin(bx * 0.35 + t * 1.4) * 0.55 +
          Math.cos(bz * 0.38 + t * 1.1) * 0.45;
      }
      posAttr.needsUpdate = true;

      // Subtle floating drift on constellation layer
      points.rotation.y = Math.sin(t * 0.3) * 0.14;
      lines.rotation.y = points.rotation.y;

      // Smooth pointer camera parallax
      camera.position.x += (mouseX * 1.35 - camera.position.x) * 0.04;
      camera.position.y += (3.4 - mouseY * 0.65 - camera.position.y) * 0.04;
      camera.lookAt(0, -0.5, -2);

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    const start = () => {
      if (!rafId && active) rafId = window.requestAnimationFrame(animate);
    };
    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const unsubVis = subscribeRenderVisibility(container, (vis) => {
      active = vis;
      if (vis) start();
      else stop();
    });
    start();

    return () => {
      stop();
      unsubVis();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      waveGeo.dispose();
      waveMat.dispose();
      pointsGeo.dispose();
      pointsMat.dispose();
      linesGeo.dispose();
      linesMat.dispose();
      renderer.dispose();
    };
  }, [reduceMotion, webglReady]);

  if (reduceMotion || !webglReady) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none -z-10 bg-[radial-gradient(ellipse_at_25%_20%,rgba(0,240,255,0.14),transparent_55%),radial-gradient(ellipse_at_80%_75%,rgba(138,43,226,0.16),transparent_55%)]"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="canvas-visibility-gate absolute inset-0 pointer-events-none -z-10 opacity-90"
    />
  );
}
