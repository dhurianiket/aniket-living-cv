import React from "react";
import {
  SiReact,
  SiTypescript,
  SiCloudflare,
  SiFirebase,
  SiGooglecloud,
  SiNvidia,
  SiBlender,
  SiDavinciresolve,
  SiTailwindcss,
  SiVite,
  SiYoutube,
  SiRazorpay,
  SiSqlite,
  SiElectron,
} from "react-icons/si";
import { FaAws, FaWhatsapp } from "react-icons/fa";
import {
  Cpu,
  ShieldCheck,
  Film,
  Sparkles,
  Globe,
  Layers,
  Terminal,
  Compass,
  HeartPulse,
  Clapperboard,
  Palette,
  TrendingUp,
} from "lucide-react";

/**
 * Maps stack/tool/skill names to crisp brand or domain icons.
 */
export function TechIcon({ name, className = "w-3.5 h-3.5" }: { name: string; className?: string }) {
  const lower = name.toLowerCase();

  if (lower.includes("react")) {
    // @ts-ignore - React 19 icon typing
    return <SiReact className={`${className} text-brand-cyan shrink-0`} />;
  }
  if (lower.includes("typescript")) {
    // @ts-ignore
    return <SiTypescript className={`${className} text-blue-400 shrink-0`} />;
  }
  if (lower.includes("cloudflare")) {
    // @ts-ignore
    return <SiCloudflare className={`${className} text-orange-400 shrink-0`} />;
  }
  if (lower.includes("firebase") || lower.includes("firestore")) {
    // @ts-ignore
    return <SiFirebase className={`${className} text-amber-400 shrink-0`} />;
  }
  if (lower.includes("google") || lower.includes("vertex") || lower.includes("gemini") || lower.includes("discovery")) {
    // @ts-ignore
    return <SiGooglecloud className={`${className} text-sky-400 shrink-0`} />;
  }
  if (lower.includes("nvidia") || lower.includes("nim")) {
    // @ts-ignore
    return <SiNvidia className={`${className} text-emerald-400 shrink-0`} />;
  }
  if (lower.includes("aws") || lower.includes("bedrock") || lower.includes("claude")) {
    // @ts-ignore
    return <FaAws className={`${className} text-orange-300 shrink-0`} />;
  }
  if (lower.includes("blender") || lower.includes("3d") || lower.includes("cinema 4d")) {
    // @ts-ignore
    return <SiBlender className={`${className} text-orange-400 shrink-0`} />;
  }
  if (lower.includes("davinci") || lower.includes("4k")) {
    // @ts-ignore
    return <SiDavinciresolve className={`${className} text-[#D4AF37] shrink-0`} />;
  }
  if (lower.includes("tailwind")) {
    // @ts-ignore
    return <SiTailwindcss className={`${className} text-cyan-400 shrink-0`} />;
  }
  if (lower.includes("vite")) {
    // @ts-ignore
    return <SiVite className={`${className} text-violet-400 shrink-0`} />;
  }
  if (lower.includes("youtube")) {
    // @ts-ignore
    return <SiYoutube className={`${className} text-rose-500 shrink-0`} />;
  }
  if (lower.includes("razorpay") || lower.includes("tvod")) {
    // @ts-ignore
    return <SiRazorpay className={`${className} text-blue-400 shrink-0`} />;
  }
  if (lower.includes("sqlite")) {
    // @ts-ignore
    return <SiSqlite className={`${className} text-sky-300 shrink-0`} />;
  }
  if (lower.includes("electron")) {
    // @ts-ignore
    return <SiElectron className={`${className} text-cyan-300 shrink-0`} />;
  }
  if (lower.includes("whatsapp")) {
    // @ts-ignore
    return <FaWhatsapp className={`${className} text-emerald-400 shrink-0`} />;
  }
  if (lower.includes("drm") || lower.includes("security") || lower.includes("owasp") || lower.includes("dpdp") || lower.includes("hmac") || lower.includes("jwt")) {
    return <ShieldCheck className={`${className} text-brand-violet shrink-0`} />;
  }
  if (lower.includes("bunny") || lower.includes("hls") || lower.includes("premiere") || lower.includes("cbfc")) {
    return <Film className={`${className} text-[#D4AF37] shrink-0`} />;
  }
  if (lower.includes("maplibre")) {
    return <Globe className={`${className} text-emerald-400 shrink-0`} />;
  }
  if (lower.includes("motion") || lower.includes("after effects") || lower.includes("illustrator") || lower.includes("photoshop")) {
    return <Layers className={`${className} text-pink-400 shrink-0`} />;
  }
  if (lower.includes("seo") || lower.includes("analytics") || lower.includes("marketing")) {
    return <TrendingUp className={`${className} text-emerald-400 shrink-0`} />;
  }
  if (lower.includes("agent") || lower.includes("ai") || lower.includes("vibe")) {
    return <Cpu className={`${className} text-brand-cyan shrink-0`} />;
  }
  return <Sparkles className={`${className} text-brand-cyan/80 shrink-0`} />;
}

export function SkillNodeIcon({ id, className = "w-3.5 h-3.5" }: { id: string; className?: string }) {
  switch (id) {
    case "s1":
      // @ts-ignore
      return <SiReact className={`${className} text-brand-cyan`} />;
    case "s2":
      // @ts-ignore
      return <SiCloudflare className={`${className} text-orange-400`} />;
    case "s3":
      return <Cpu className={`${className} text-brand-cyan`} />;
    case "s9":
      return <Clapperboard className={`${className} text-[#D4AF37]`} />;
    case "s4":
      return <ShieldCheck className={`${className} text-brand-violet`} />;
    case "s5":
      // @ts-ignore
      return <SiDavinciresolve className={`${className} text-[#D4AF37]`} />;
    case "s6":
      return <Palette className={`${className} text-amber-300`} />;
    case "s7":
      // @ts-ignore
      return <SiBlender className={`${className} text-orange-400`} />;
    case "s8":
      return <TrendingUp className={`${className} text-emerald-400`} />;
    default:
      return <Terminal className={`${className} text-brand-cyan`} />;
  }
}

export function BrandProjectIcon({ brand, className = "w-5 h-5" }: { brand: "aegis" | "deoyani" | "anamika"; className?: string }) {
  if (brand === "aegis") return <HeartPulse className={`${className} text-brand-violet`} />;
  if (brand === "deoyani") return <Clapperboard className={`${className} text-[#D4AF37]`} />;
  return <Compass className={`${className} text-emerald-400`} />;
}
