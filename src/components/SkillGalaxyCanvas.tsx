import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { Skill, SkillCategory } from "../types";
import { hasWebGLSupport, subscribeRenderVisibility } from "../lib/webgl";
import { Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "../utils";

interface SkillGalaxyCanvasProps {
  skills: Skill[];
  activeSkillId: string;
  activeCategory: "All" | SkillCategory;
  onSelectSkill: (skill: Skill) => void;
  reduceMotion: boolean;
}

const CATEGORY_HEX: Record<SkillCategory, number> = {
  "AI / Development": 0x00f0ff,
  "Automation / Systems": 0x8a2be2,
  "Multimedia / Design": 0xd4af37,
  "Marketing / Growth": 0x10b981,
};

const CATEGORY_TEXT: Record<SkillCategory, string> = {
  "AI / Development": "text-brand-cyan",
  "Automation / Systems": "text-brand-violet",
  "Multimedia / Design": "text-[#D4AF37]",
  "Marketing / Growth": "text-emerald-400",
};

interface HoveredHint {
  skill: Skill;
  x: number;
  y: number;
}

/**
 * Interactive Three.js 3D Fibonacci Constellation of skills.
 * Features raycast hover/click node selection, category synapse highlighting,
 * smooth drag-to-orbit without hijacking page wheel scrolling, accessible pause/reset
 * controls, and automatic offscreen WebGL pausing.
 */
export function SkillGalaxyCanvas({
  skills,
  activeSkillId,
  activeCategory,
  onSelectSkill,
  reduceMotion,
}: SkillGalaxyCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState<boolean>(() => hasWebGLSupport());
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [hoveredHint, setHoveredHint] = useState<HoveredHint | null>(null);

  const activeIdRef = useRef(activeSkillId);
  const activeCategoryRef = useRef(activeCategory);
  const autoOrbitRef = useRef(autoOrbit);
  const onSelectRef = useRef(onSelectSkill);
  const resetTriggerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeIdRef.current = activeSkillId;
  }, [activeSkillId]);

  useEffect(() => {
    activeCategoryRef.current = activeCategory;
  }, [activeCategory]);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
  }, [autoOrbit]);

  useEffect(() => {
    onSelectRef.current = onSelectSkill;
  }, [onSelectSkill]);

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
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const keyLight = new THREE.PointLight(0x00f0ff, 14, 24);
    keyLight.position.set(4, 3.5, 5);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0x8a2be2, 10, 24);
    fillLight.position.set(-4, -3.5, 4);
    scene.add(fillLight);

    const galaxyGroup = new THREE.Group();
    scene.add(galaxyGroup);

    // Subtle outer latitude wireframe globe
    const shellGeo = new THREE.IcosahedronGeometry(2.55, 2);
    const shellMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.04,
    });
    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    galaxyGroup.add(shellMesh);

    // Compute evenly distributed 3D Fibonacci coordinates for each skill
    const radius = 1.95;
    const nodePositions: THREE.Vector3[] = skills.map((_, i) => {
      const y = 1 - (i / Math.max(1, skills.length - 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const goldenAngle = Math.PI * (3 - Math.sqrt(5)) * i * 1.65;
      return new THREE.Vector3(
        Math.cos(goldenAngle) * rAtY * radius,
        y * radius * 0.85,
        Math.sin(goldenAngle) * rAtY * radius
      );
    });

    interface NodeRecord {
      skill: Skill;
      group: THREE.Group;
      sphere: THREE.Mesh;
      sphereMat: THREE.MeshStandardMaterial;
      halo: THREE.Mesh;
      haloMat: THREE.MeshBasicMaterial;
    }

    const disposables: Array<{ dispose: () => void }> = [shellGeo, shellMat];
    const nodeRecords: NodeRecord[] = [];
    const pickableMeshes: THREE.Mesh[] = [];

    skills.forEach((skill, idx) => {
      const pos = nodePositions[idx];
      const hexColor = CATEGORY_HEX[skill.category];
      const nodeGroup = new THREE.Group();
      nodeGroup.position.copy(pos);

      const sphereRadius = 0.14 + ((skill.level - 80) / 100) * 0.28;
      const sphereGeo = new THREE.SphereGeometry(sphereRadius, 24, 24);
      const sphereMat = new THREE.MeshStandardMaterial({
        color: hexColor,
        emissive: hexColor,
        emissiveIntensity: 0.45,
        metalness: 0.25,
        roughness: 0.25,
      });
      const sphere = new THREE.Mesh(sphereGeo, sphereMat);
      sphere.userData.skill = skill;
      pickableMeshes.push(sphere);
      nodeGroup.add(sphere);

      const haloGeo = new THREE.TorusGeometry(sphereRadius + 0.09, 0.014, 8, 36);
      const haloMat = new THREE.MeshBasicMaterial({
        color: hexColor,
        transparent: true,
        opacity: 0.55,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      nodeGroup.add(halo);

      disposables.push(sphereGeo, sphereMat, haloGeo, haloMat);
      galaxyGroup.add(nodeGroup);
      nodeRecords.push({ skill, group: nodeGroup, sphere, sphereMat, halo, haloMat });
    });

    // Build neural synapse edges (same-category links + cross-hub links to s3/s1)
    interface EdgeRecord {
      aId: string;
      bId: string;
      aCat: SkillCategory;
      bCat: SkillCategory;
      line: THREE.Line;
      mat: THREE.LineBasicMaterial;
    }
    const edgeRecords: EdgeRecord[] = [];
    for (let i = 0; i < skills.length; i++) {
      for (let j = i + 1; j < skills.length; j++) {
        const sA = skills[i];
        const sB = skills[j];
        const isSameCat = sA.category === sB.category;
        const isBridge =
          sA.id === "s3" || sB.id === "s3" || (sA.id === "s1" && sB.category === "Multimedia / Design");
        if (!isSameCat && !isBridge) continue;

        const geo = new THREE.BufferGeometry().setFromPoints([nodePositions[i], nodePositions[j]]);
        const mat = new THREE.LineBasicMaterial({
          color: isSameCat ? CATEGORY_HEX[sA.category] : 0x64748b,
          transparent: true,
          opacity: isSameCat ? 0.35 : 0.14,
        });
        const line = new THREE.Line(geo, mat);
        galaxyGroup.add(line);
        disposables.push(geo, mat);
        edgeRecords.push({
          aId: sA.id,
          bId: sB.id,
          aCat: sA.category,
          bCat: sB.category,
          line,
          mat,
        });
      }
    }

    // Orbit, drag, and raycast state
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let isDragging = false;
    let movedDistance = 0;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0;
    let rotX = 0.22;
    let rotY = 0.4;
    let hoveredId: string | null = null;

    resetTriggerRef.current = () => {
      rotX = 0.22;
      rotY = 0.4;
      velX = 0;
      velY = 0;
    };

    const projectScreenPos = (obj: THREE.Object3D): { x: number; y: number } => {
      const worldPos = new THREE.Vector3();
      obj.getWorldPosition(worldPos);
      worldPos.project(camera);
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      return {
        x: (worldPos.x * 0.5 + 0.5) * w,
        y: (-worldPos.y * 0.5 + 0.5) * h,
      };
    };

    const pickNode = (clientX: number, clientY: number): THREE.Mesh | null => {
      const rect = canvasEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(pickableMeshes, false);
      return hits.length > 0 ? (hits[0].object as THREE.Mesh) : null;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      movedDistance = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      canvasEl.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        movedDistance += Math.abs(dx) + Math.abs(dy);
        lastX = e.clientX;
        lastY = e.clientY;
        velY = dx * 0.008;
        velX = dy * 0.008;
        rotY += velY;
        rotX = Math.max(-1.1, Math.min(1.1, rotX + velX));
        return;
      }

      const hit = pickNode(e.clientX, e.clientY);
      const skill = hit?.userData.skill as Skill | undefined;
      if (skill) {
        canvasEl.style.cursor = "pointer";
        hoveredId = skill.id;
        const pt = projectScreenPos(hit!);
        setHoveredHint({ skill, x: pt.x, y: pt.y });
      } else if (hoveredId !== null) {
        canvasEl.style.cursor = "grab";
        hoveredId = null;
        setHoveredHint(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      canvasEl.releasePointerCapture?.(e.pointerId);
      if (movedDistance <= 6) {
        const hit = pickNode(e.clientX, e.clientY);
        const skill = hit?.userData.skill as Skill | undefined;
        if (skill) {
          onSelectRef.current(skill);
        }
      }
    };

    const onPointerLeave = () => {
      hoveredId = null;
      setHoveredHint(null);
    };

    canvasEl.addEventListener("pointerdown", onPointerDown);
    canvasEl.addEventListener("pointermove", onPointerMove);
    canvasEl.addEventListener("pointerup", onPointerUp);
    canvasEl.addEventListener("pointercancel", onPointerUp);
    canvasEl.addEventListener("pointerleave", onPointerLeave);

    const resize = () => {
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.position.z = w < 440 ? 7.2 : 6.0;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    let isVisible = true;
    let rafId = 0;
    let prevTime = performance.now();

    const animate = (now: number) => {
      rafId = 0;
      if (!isVisible) return;
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      if (!isDragging) {
        if (autoOrbitRef.current) {
          rotY += 0.22 * dt;
        }
        rotY += velY * 0.92;
        rotX = Math.max(-1.1, Math.min(1.1, rotX + velX * 0.92));
        velX *= 0.9;
        velY *= 0.9;
      }

      galaxyGroup.rotation.y += (rotY - galaxyGroup.rotation.y) * 0.14;
      galaxyGroup.rotation.x += (rotX - galaxyGroup.rotation.x) * 0.14;

      const curActiveId = activeIdRef.current;
      const curCategory = activeCategoryRef.current;

      for (const node of nodeRecords) {
        const isActive = node.skill.id === curActiveId;
        const isHovered = node.skill.id === hoveredId;
        const inCategory = curCategory === "All" || node.skill.category === curCategory;

        const targetScale = isActive ? 1.38 : isHovered ? 1.24 : inCategory ? 1.0 : 0.72;
        const currentScale = node.group.scale.x;
        const nextScale = currentScale + (targetScale - currentScale) * 0.15;
        node.group.scale.setScalar(nextScale);

        node.sphereMat.emissiveIntensity = isActive ? 1.1 : isHovered ? 0.85 : inCategory ? 0.45 : 0.12;
        node.haloMat.opacity = isActive ? 0.95 : isHovered ? 0.8 : inCategory ? 0.42 : 0.12;
        node.halo.lookAt(camera.position);
      }

      for (const edge of edgeRecords) {
        const touchesActive = edge.aId === curActiveId || edge.bId === curActiveId;
        const matchesCat =
          curCategory === "All" || edge.aCat === curCategory || edge.bCat === curCategory;
        edge.mat.opacity = touchesActive ? 0.72 : matchesCat ? 0.24 : 0.06;
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (!rafId && isVisible) {
        prevTime = performance.now();
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const unsubscribeVis = subscribeRenderVisibility(container, (active) => {
      isVisible = active;
      if (active) startLoop();
      else stopLoop();
    });

    startLoop();

    return () => {
      stopLoop();
      unsubscribeVis();
      resizeObserver.disconnect();
      canvasEl.removeEventListener("pointerdown", onPointerDown);
      canvasEl.removeEventListener("pointermove", onPointerMove);
      canvasEl.removeEventListener("pointerup", onPointerUp);
      canvasEl.removeEventListener("pointercancel", onPointerUp);
      canvasEl.removeEventListener("pointerleave", onPointerLeave);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [skills, reduceMotion, webglReady]);

  if (reduceMotion || !webglReady) {
    return null;
  }

  return (
    <div className="canvas-visibility-gate relative w-full h-[360px] sm:h-[430px] rounded-2xl glass-panel border border-white/10 overflow-hidden bg-gradient-to-b from-black/50 via-[#070a1b]/70 to-black/70">
      <div
        ref={containerRef}
        aria-label="Interactive 3D Skill Constellation. Drag to orbit nodes or select a skill from the tabs or list."
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      />

      {/* Screen-projected tooltip pill for hovered 3D node */}
      {hoveredHint && (
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${Math.round(hoveredHint.x)}px, ${Math.round(hoveredHint.y - 34)}px, 0) translateX(-50%)`,
          }}
          className="pointer-events-none absolute top-0 left-0 px-3 py-1.5 rounded-lg bg-brand-black/95 border border-white/15 shadow-xl backdrop-blur-md flex items-center gap-2 whitespace-nowrap z-20"
        >
          <span className={cn("text-xs font-medium", CATEGORY_TEXT[hoveredHint.skill.category])}>
            {hoveredHint.skill.name}
          </span>
          <span className="font-mono text-[11px] tabular-nums text-white bg-white/10 px-1.5 py-0.5 rounded">
            {hoveredHint.skill.level}%
          </span>
        </div>
      )}

      {/* Subtle HUD Bar inside Galaxy Frame */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none z-10">
        <div className="px-2.5 py-1 rounded-full bg-brand-black/80 border border-white/10 backdrop-blur-md text-[10px] font-mono text-gray-300 tracking-wider uppercase flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan" />
          <span>3D Neural Orbit · Drag to rotate · Click node</span>
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => setAutoOrbit((prev) => !prev)}
            aria-label={autoOrbit ? "Pause 3D galaxy rotation" : "Resume 3D galaxy rotation"}
            className="p-2 rounded-lg bg-brand-black/80 border border-white/10 text-gray-300 hover:text-white hover:border-brand-cyan/40 transition-colors cursor-pointer"
          >
            {autoOrbit ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => resetTriggerRef.current?.()}
            aria-label="Reset 3D camera angle"
            className="p-2 rounded-lg bg-brand-black/80 border border-white/10 text-gray-300 hover:text-white hover:border-brand-cyan/40 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
