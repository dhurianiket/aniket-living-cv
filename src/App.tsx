/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense } from 'react';
import { AppStateProvider } from './AppStateContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ScrollProgressRail } from './components/ScrollProgressRail';
import { CommandPalette } from './components/CommandPalette';
import { FaWhatsapp } from 'react-icons/fa';
import { BrandProjectIcon } from './components/TechIcon';

const ScanModal = React.lazy(() => import('./components/ScanModal').then(module => ({ default: module.ScanModal })));
const BackgroundParticles = React.lazy(() => import('./components/BackgroundParticles').then(module => ({ default: module.BackgroundParticles })));
const CaseStudyModal = React.lazy(() => import('./components/CaseStudyModal').then(module => ({ default: module.CaseStudyModal })));
const SkillConstellation = React.lazy(() => import('./components/SkillConstellation').then(module => ({ default: module.SkillConstellation })));
const About = React.lazy(() => import('./components/About').then(module => ({ default: module.About })));
const FounderMilestones = React.lazy(() => import('./components/FounderMilestones').then(module => ({ default: module.FounderMilestones })));
const ExperienceTimeline = React.lazy(() => import('./components/ExperienceTimeline').then(module => ({ default: module.ExperienceTimeline })));
const Certifications = React.lazy(() => import('./components/Certifications').then(module => ({ default: module.Certifications })));
const FeaturedProjects = React.lazy(() => import('./components/FeaturedProjects').then(module => ({ default: module.FeaturedProjects })));
const SelectedWriting = React.lazy(() => import('./components/SelectedWriting').then(module => ({ default: module.SelectedWriting })));
const ObsidianMiniBrain = React.lazy(() => import('./components/ObsidianMiniBrain').then(module => ({ default: module.ObsidianMiniBrain })));
const HireMe = React.lazy(() => import('./components/HireMe').then(module => ({ default: module.HireMe })));
const ProofContact = React.lazy(() => import('./components/ProofContact').then(module => ({ default: module.ProofContact })));
const AchievementTicker = React.lazy(() => import('./components/AchievementTicker').then(module => ({ default: module.AchievementTicker })));

function AppContent() {
  return (
    <div className="min-h-screen bg-brand-black text-white relative font-sans selection:bg-brand-cyan/30 selection:text-brand-cyan">
      <ScrollProgressRail />
      <Header />
      <CommandPalette />

      <Suspense fallback={null}>
        <BackgroundParticles />
        <ScanModal />
        <CaseStudyModal />
      </Suspense>

      <main className="relative z-10 flex flex-col">
        <Hero />

        <Suspense fallback={<div className="min-h-[420px]" aria-hidden="true" />}>
          <SkillConstellation />
          <About />
          <div className="section-defer-paint">
            <FounderMilestones />
            <ExperienceTimeline />
            <Certifications />
            <FeaturedProjects />
            <SelectedWriting />
            <ObsidianMiniBrain />
            <HireMe />
          </div>
          <ProofContact />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <AchievementTicker />
      </Suspense>

      <footer className="relative z-10 py-12 pb-24 text-center border-t border-white/5 bg-brand-black flex flex-col items-center gap-6">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <a
            href="https://wa.me/919969330257?text=Hi%20Aniket%2C%20I%20visited%20your%20Living%20CV%20and%20would%20love%20to%20connect."
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-400/50 transition-colors"
            title="WhatsApp (+91 99693 30257)"
            aria-label="WhatsApp Direct (+91 99693 30257)"
          >
            {/* @ts-ignore */}
            <FaWhatsapp className="w-5 h-5" />
          </a>
          <a
            href="https://www.linkedin.com/in/aniket-dhuri-273094225"
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-[#0a66c2] hover:border-[#0a66c2]/40 transition-colors"
            title="LinkedIn"
            aria-label="LinkedIn Profile"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
            </svg>
          </a>
          <a
            href="https://github.com/dhurianiket"
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:border-white/30 transition-colors"
            title="GitHub"
            aria-label="GitHub Profile"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd"/>
            </svg>
          </a>
          <a
            href="https://www.deoyanimovies.com"
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/25 hover:bg-[#D4AF37]/20 hover:border-[#D4AF37]/50 transition-colors"
            title="Deoyani Movies OTT"
            aria-label="Deoyani Movies OTT Platform"
          >
            <BrandProjectIcon brand="deoyani" className="w-5 h-5" />
          </a>
          <a
            href="https://aegishealthai.co.in"
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 rounded-xl bg-brand-violet/10 border border-brand-violet/25 hover:bg-brand-violet/20 hover:border-brand-violet/50 transition-colors"
            title="Aegis Health AI"
            aria-label="Aegis Health AI Website"
          >
            <BrandProjectIcon brand="aegis" className="w-5 h-5" />
          </a>
          <a
            href="https://anamikatours.com"
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 hover:bg-emerald-500/20 hover:border-emerald-500/50 transition-colors"
            title="Anamika Tours"
            aria-label="Anamika Tours Website"
          >
            <BrandProjectIcon brand="anamika" className="w-5 h-5" />
          </a>
        </div>
        <p className="text-xs font-mono text-gray-400 uppercase tracking-widest">
          &copy; {new Date().getFullYear()} Aniket Dhuri. Zero-Leak Spatial Architecture.
        </p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppStateProvider>
      <AppContent />
    </AppStateProvider>
  );
}
