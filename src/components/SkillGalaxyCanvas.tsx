import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { Skill, SkillCategory } from "../types";
import { hasWebGLSupport, subscribeRenderVisibility } from "../lib/webgl";
import { Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "../utils";
import { SkillNodeIcon } from "./TechIcon";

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

const CATEGORY_BADGE_ACTIVE: Record<SkillCategory, string> = {
  "AI / Development": "border-brand-cyan/80 bg-[#051822]/95 text-white shadow-[0_0_18px_rgba(0,240,255,0.4)]",
  "Automation / Systems": "border-brand-violet/80 bg-[#140a24]/95 text-white shadow-[0_0_18px_rgba(138,43,226,0.45)]",
  "Multimedia / Design": "border-[#D4AF37]/80 bg-[#1b1505]/95 text-white shadow-[0_0_18px_rgba(212,175,55,0.4)]",
  "Marketing / Growth": "border-emerald-400/80 bg-[#041b14]/95 text-white shadow-[0_0_18px_rgba(16,185,129,0.4)]",
};

const CATEGORY_PERCENT_TEXT: Record<SkillCategory, string> = {
  "AI / Development": "text-brand-cyan",
  "Automation / Systems": "text-brand-violet",
  "Multimedia / Design": "text-[#D4AF37]",
  "Marketing / Growth": "text-emerald-400",
};

const SHORT_NODE_LABEL: Record<string, string> = {
  s1: "Spatial Web",
  s2: "Edge Cloud",
  s3: "AI Agents",
  s9: "OTT & DRM",
  s4: "AppSec",
  s5: "4K Cinema",
  s6: "Design",
  s7: "Blender 3D",
  s8: "Growth",
};

/**
 * Interactive Three.js 3D Fibonacci Constellation of skills.
 * Features live 3D-projected icon+label badges (updated via direct DOM refs with zero React
 * re-renders per frame), animated data-packet pulses along synaptic edges, dual gyro coordinate
 * rings, drag-to-orbit without hijacking page scroll, and automatic offscreen WebGL pausing.
 */
export function SkillGalaxyCanvas({
  skills,
  activeSkillId,
  activeCategory,
  onSelectSkill,
  reduceMotion,
}: SkillGalaxyCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const markerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [webglReady, setWebglReady] = useState<boolean>(() => hasWebGLSupport());
  const [autoOrbit, setAutoOrbit] = useState(true);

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

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const keyLight = new THREE.PointLight(0x00f0ff, 18, 26);
    keyLight.position.set(4.2, 3.8, 5.2);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0x8a2be2, 14, 26);
    fillLight.position.set(-4.2, -3.5, 4.5);
    scene.add(fillLight);

    const galaxyGroup = new THREE.Group();
    scene.add(galaxyGroup);

    const disposables: Array<{ dispose: () => void }> = [];

    // Outer geodesic shell + dual coordinate gyro rings
    const shellGeo = new THREE.IcosahedronGeometry(2.58, 2);
    const shellMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      wireframe: true,
      transparent: true,
      opacity: 0.055,
    });
    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    galaxyGroup.add(shellMesh);
    disposables.push(shellGeo, shellMat);

    const eqRingGeo = new THREE.TorusGeometry(2.42, 0.008, 12, 96);
    const eqRingMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.22,
    });
    const eqRing = new THREE.Mesh(eqRingGeo, eqRingMat);
    eqRing.rotation.x = Math.PI / 2;
    galaxyGroup.add(eqRing);
    disposables.push(eqRingGeo, eqRingMat);

    const meridianGeo = new THREE.TorusGeometry(2.3, 0.007, 12, 96);
    const meridianMat = new THREE.MeshBasicMaterial({
      color: 0x8a2be2,
      transparent: true,
      opacity: 0.2,
    });
    const meridianRing = new THREE.Mesh(meridianGeo, meridianMat);
    meridianRing.rotation.y = Math.PI / 3;
    meridianRing.rotation.x = Math.PI / 5;
    galaxyGroup.add(meridianRing);
    disposables.push(meridianGeo, meridianMat);

    // Central luminous core nucleus
    const coreGeo = new THREE.OctahedronGeometry(0.36, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0a1428,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.55,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    galaxyGroup.add(coreMesh);
    disposables.push(coreGeo, coreMat);

    // Subtle internal ambient star dust inside the sphere
    const starCount = 110;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 0.7 + ((i * 37) % 100) / 55;
      const theta = i * 2.39996;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0x94a3b8,
      size: 0.032,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    galaxyGroup.add(starPoints);
    disposables.push(starGeo, starMat);

    // Compute evenly distributed 3D Fibonacci coordinates for each skill
    const radius = 1.92;
    const nodePositions: THREE.Vector3[] = skills.map((_, i) => {
      const y = 1 - (i / Math.max(1, skills.length - 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const goldenAngle = Math.PI * (3 - Math.sqrt(5)) * i * 1.65;
      return new THREE.Vector3(
        Math.cos(goldenAngle) * rAtY * radius,
        y * radius * 0.82,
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

    const nodeRecords: NodeRecord[] = [];
    const pickableMeshes: THREE.Mesh[] = [];

    skills.forEach((skill, idx) => {
      const pos = nodePositions[idx];
      const hexColor = CATEGORY_HEX[skill.category];
      const nodeGroup = new THREE.Group();
      nodeGroup.position.copy(pos);

      const sphereRadius = 0.13 + ((skill.level - 80) / 100) * 0.24;
      const sphereGeo = new THREE.SphereGeometry(sphereRadius, 24, 24);
      const sphereMat = new THREE.MeshStandardMaterial({
        color: hexColor,
        emissive: hexColor,
        emissiveIntensity: 0.55,
        metalness: 0.3,
        roughness: 0.2,
      });
      const sphere = new THREE.Mesh(sphereGeo, sphereMat);
      sphere.userData.skill = skill;
      pickableMeshes.push(sphere);
      nodeGroup.add(sphere);

      const haloGeo = new THREE.TorusGeometry(sphereRadius + 0.09, 0.015, 8, 36);
      const haloMat = new THREE.MeshBasicMaterial({
        color: hexColor,
        transparent: true,
        opacity: 0.65,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      nodeGroup.add(halo);

      disposables.push(sphereGeo, sphereMat, haloGeo, haloMat);
      galaxyGroup.add(nodeGroup);
      nodeRecords.push({ skill, group: nodeGroup, sphere, sphereMat, halo, haloMat });
    });

    // Build neural synapse edges + animated data-packet pulse spheres
    interface EdgeRecord {
      aId: string;
      bId: string;
      aCat: SkillCategory;
      bCat: SkillCategory;
      start: THREE.Vector3;
      end: THREE.Vector3;
      line: THREE.Line;
      mat: THREE.LineBasicMaterial;
      pulse: THREE.Mesh;
      pulseMat: THREE.MeshBasicMaterial;
      speed: number;
      phase: number;
    }

    const pulseGeo = new THREE.SphereGeometry(0.034, 10, 10);
    disposables.push(pulseGeo);

    const edgeRecords: EdgeRecord[] = [];
    let edgeIdx = 0;
    for (let i = 0; i < skills.length; i++) {
      for (let j = i + 1; j < skills.length; j++) {
        const sA = skills[i];
        const sB = skills[j];
        const isSameCat = sA.category === sB.category;
        const isBridge =
          sA.id === "s3" || sB.id === "s3" || (sA.id === "s1" && sB.category === "Multimedia / Design");
        if (!isSameCat && !isBridge) continue;

        const edgeHex = isSameCat ? CATEGORY_HEX[sA.category] : 0x38bdf8;
        const geo = new THREE.BufferGeometry().setFromPoints([nodePositions[i], nodePositions[j]]);
        const mat = new THREE.LineBasicMaterial({
          color: edgeHex,
          transparent: true,
          opacity: isSameCat ? 0.42 : 0.18,
        });
        const line = new THREE.Line(geo, mat);
        galaxyGroup.add(line);

        const pulseMat = new THREE.MeshBasicMaterial({
          color: edgeHex,
          transparent: true,
          opacity: 0.85,
        });
        const pulse = new THREE.Mesh(pulseGeo, pulseMat);
        galaxyGroup.add(pulse);

        disposables.push(geo, mat, pulseMat);
        edgeRecords.push({
          aId: sA.id,
          bId: sB.id,
          aCat: sA.category,
          bCat: sB.category,
          start: nodePositions[i],
          end: nodePositions[j],
          line,
          mat,
          pulse,
          pulseMat,
          speed: 0.28 + (edgeIdx % 5) * 0.08,
          phase: (edgeIdx * 0.37) % 1,
        });
        edgeIdx += 1;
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
    let rotY = 0.45;
    let hoveredId: string | null = null;

    resetTriggerRef.current = () => {
      rotX = 0.22;
      rotY = 0.45;
      velX = 0;
      velY = 0;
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
      } else if (hoveredId !== null) {
        canvasEl.style.cursor = "grab";
        hoveredId = null;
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
    };

    canvasEl.addEventListener("pointerdown", onPointerDown);
    canvasEl.addEventListener("pointermove", onPointerMove);
    canvasEl.addEventListener("pointerup", onPointerUp);
    canvasEl.addEventListener("pointercancel", onPointerUp);
    canvasEl.addEventListener("pointerleave", onPointerLeave);

    let viewportW = 480;
    let viewportH = 420;
    const resize = () => {
      viewportW = container.clientWidth || 480;
      viewportH = container.clientHeight || 420;
      camera.aspect = viewportW / viewportH;
      camera.position.z = viewportW < 440 ? 7.3 : 6.1;
      camera.updateProjectionMatrix();
      renderer.setSize(viewportW, viewportH, false);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const projVec = new THREE.Vector3();
    let isVisible = true;
    let rafId = 0;
    let prevTime = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      rafId = 0;
      if (!isVisible) return;
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;
      elapsed += dt;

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
      coreMesh.rotation.y -= dt * 0.65;
      coreMesh.rotation.x += dt * 0.35;
      eqRing.rotation.z += dt * 0.12;
      meridianRing.rotation.z -= dt * 0.1;

      const curActiveId = activeIdRef.current;
      const curCategory = activeCategoryRef.current;

      galaxyGroup.updateMatrixWorld(true);

      for (let i = 0; i < nodeRecords.length; i++) {
        const node = nodeRecords[i];
        const isActive = node.skill.id === curActiveId;
        const isHovered = node.skill.id === hoveredId;
        const inCategory = curCategory === "All" || node.skill.category === curCategory;

        const targetScale = isActive ? 1.42 : isHovered ? 1.24 : inCategory ? 1.0 : 0.72;
        const currentScale = node.group.scale.x;
        const nextScale = currentScale + (targetScale - currentScale) * 0.15;
        node.group.scale.setScalar(nextScale);

        node.sphereMat.emissiveIntensity = isActive ? 1.25 : isHovered ? 0.95 : inCategory ? 0.55 : 0.14;
        node.haloMat.opacity = isActive ? 0.98 : isHovered ? 0.85 : inCategory ? 0.5 : 0.14;
        node.halo.lookAt(camera.position);

        // Project 3D world position directly into floating icon+label DOM marker (zero React re-renders)
        const markerEl = markerRefs.current[i];
        if (markerEl) {
          node.group.getWorldPosition(projVec);
          projVec.project(camera);
          const sx = (projVec.x * 0.5 + 0.5) * viewportW;
          const sy = (-projVec.y * 0.5 + 0.5) * viewportH;
          // Depth factor: front hemisphere (~0.75) -> 1.0, back hemisphere (~0.95) -> 0.6
          const depthRatio = Math.max(0, Math.min(1, (0.96 - projVec.z) / 0.34));
          const badgeScale = isActive ? 1.04 : 0.76 + depthRatio * 0.22;
          const badgeOpacity = isActive
            ? 1
            : inCategory
            ? 0.42 + depthRatio * 0.54
            : 0.18 + depthRatio * 0.18;

          const clampedX = Math.max(54, Math.min(viewportW - 54, sx));
          const clampedY = Math.max(52, Math.min(viewportH - 14, sy - 16));
          markerEl.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%) scale(${badgeScale.toFixed(3)})`;
          markerEl.style.opacity = badgeOpacity.toFixed(2);
          markerEl.style.zIndex = String(isActive ? 30 : Math.round(10 + depthRatio * 15));
        }
      }

      for (const edge of edgeRecords) {
        const touchesActive = edge.aId === curActiveId || edge.bId === curActiveId;
        const matchesCat =
          curCategory === "All" || edge.aCat === curCategory || edge.bCat === curCategory;
        edge.mat.opacity = touchesActive ? 0.78 : matchesCat ? 0.28 : 0.06;

        // Animate glowing data pulse traveling along synapse edge
        const t = (elapsed * edge.speed + edge.phase) % 1;
        edge.pulse.position.lerpVectors(edge.start, edge.end, t);
        edge.pulseMat.opacity = touchesActive ? 0.95 : matchesCat ? 0.52 : 0.08;
        edge.pulse.scale.setScalar(touchesActive ? 1.35 : 0.85);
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
    <div className="canvas-visibility-gate relative w-full h-[380px] sm:h-[440px] rounded-2xl glass-panel border border-white/10 overflow-hidden bg-gradient-to-b from-[#040814]/85 via-[#070b1e]/80 to-[#04060d]/95">
      <div
        ref={containerRef}
        aria-label="Interactive 3D Skill Constellation. Drag to orbit nodes or select a skill from the floating badges or tabs."
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      />

      {/* Live 3D-projected clickable Icon + Label markers tracking each WebGL sphere */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {skills.map((skill, idx) => {
          const isActive = skill.id === activeSkillId;
          return (
            <button
              key={skill.id}
              ref={(el) => {
                markerRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => onSelectSkill(skill)}
              style={{ opacity: 0, willChange: "transform, opacity" }}
              className={cn(
                "pointer-events-auto absolute top-0 left-0 px-2.5 py-1 rounded-full border backdrop-blur-md flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors duration-200",
                isActive
                  ? CATEGORY_BADGE_ACTIVE[skill.category]
                  : "border-white/15 bg-[#060913]/85 text-gray-200 hover:border-brand-cyan/50 hover:text-white"
              )}
            >
              <SkillNodeIcon id={skill.id} className="w-3 h-3 shrink-0" />
              <span className="text-[11px] font-mono font-medium tracking-tight">
                {SHORT_NODE_LABEL[skill.id] || skill.name}
              </span>
              {isActive && (
                <span className={cn("text-[10px] font-mono font-bold tabular-nums", CATEGORY_PERCENT_TEXT[skill.category])}>
                  {skill.level}%
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Subtle HUD Bar inside Galaxy Frame */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none z-40">
        <div className="px-2.5 py-1 rounded-full bg-brand-black/85 border border-white/10 backdrop-blur-md text-[10px] font-mono text-gray-300 tracking-wider uppercase flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan shadow-[0_0_8px_#00f0ff]" />
          <span>3D Neural Orbit · Drag or Click Any Node</span>
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => setAutoOrbit((prev) => !prev)}
            aria-label={autoOrbit ? "Pause 3D galaxy rotation" : "Resume 3D galaxy rotation"}
            className="p-2 rounded-lg bg-brand-black/85 border border-white/10 text-gray-300 hover:text-white hover:border-brand-cyan/40 transition-colors cursor-pointer"
          >
            {autoOrbit ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => resetTriggerRef.current?.()}
            aria-label="Reset 3D camera angle"
            className="p-2 rounded-lg bg-brand-black/85 border border-white/10 text-gray-300 hover:text-white hover:border-brand-cyan/40 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
