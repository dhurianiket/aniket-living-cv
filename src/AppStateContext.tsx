import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import type { CaseStudyTopic, ViewMode } from "./types";

export type { ViewMode, CaseStudyTopic };

interface AppStateContextType {
  mode: ViewMode;
  setMode: (mode: ViewMode) => void;
  isScanModalOpen: boolean;
  setScanModalOpen: (open: boolean) => void;
  isCaseStudyOpen: boolean;
  setCaseStudyOpen: (open: boolean) => void;
  caseStudyTopic: CaseStudyTopic;
  setCaseStudyTopic: (topic: CaseStudyTopic) => void;
  isMiniBrainOpen: boolean;
  setMiniBrainOpen: (open: boolean) => void;
  isCommandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  reduceMotion: boolean;
  setReduceMotion: (reduce: boolean) => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ViewMode>("default");
  const [isScanModalOpen, setScanModalOpen] = useState(false);
  const [isCaseStudyOpen, setCaseStudyOpen] = useState(false);
  const [caseStudyTopic, setCaseStudyTopic] = useState<CaseStudyTopic>("deoyani");
  const [isMiniBrainOpen, setMiniBrainOpen] = useState(false);
  const [isCommandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        mode,
        setMode,
        isScanModalOpen,
        setScanModalOpen,
        isCaseStudyOpen,
        setCaseStudyOpen,
        caseStudyTopic,
        setCaseStudyTopic,
        isMiniBrainOpen,
        setMiniBrainOpen,
        isCommandPaletteOpen,
        setCommandPaletteOpen,
        reduceMotion,
        setReduceMotion,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) throw new Error("useAppState must be used within AppStateProvider");
  return context;
}
