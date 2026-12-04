import { motion } from "motion/react";
import { useAppState } from "../AppStateContext";
import { certificationsData } from "../data";
import {
  Megaphone,
  Code2,
  Briefcase,
  Globe,
  ShieldAlert,
  PenTool,
  Film,
  Award,
} from "lucide-react";
import { SpotlightCard } from "./SpotlightCard";

const getIcon = (iconName?: string) => {
  switch (iconName) {
    case "marketing": return <Megaphone className="w-5 h-5" />;
    case "code": return <Code2 className="w-5 h-5" />;
    case "briefcase": return <Briefcase className="w-5 h-5" />;
    case "web": return <Globe className="w-5 h-5" />;
    case "shield": return <ShieldAlert className="w-5 h-5" />;
    case "design": return <PenTool className="w-5 h-5" />;
    case "video": return <Film className="w-5 h-5" />;
    default: return <Award className="w-5 h-5" />;
  }
};

export function Certifications() {
  const { reduceMotion } = useAppState();

  return (
    <section id="certifications" className="relative py-28 sm:py-32 px-6 sm:px-12 xl:px-24 z-10 border-t border-white/5 bg-brand-black">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14 space-y-2">
          <div className="font-mono text-xs tracking-widest text-brand-cyan uppercase">
            Verified Credentials
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Licenses &amp; <span className="text-gradient-cyan">Certifications</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {certificationsData.map((cert, index) => {
            const numericScore = cert.score ? parseInt(cert.score, 10) : 100;
            const ringStyle = {
              background: `conic-gradient(from 0deg, #00f0ff ${numericScore}%, rgba(255,255,255,0.12) 0%)`,
            };

            return (
              <motion.div
                key={cert.id}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.34, delay: reduceMotion ? 0 : (index % 4) * 0.04, ease: [0.23, 1, 0.32, 1] }}
              >
                <SpotlightCard accent="cyan" className="h-full p-6 group">
                  <div className="flex flex-col items-center text-center h-full gap-4">
                    {/* Conic score ring around verified icon (accessible score badge below) */}
                    <div className="relative w-16 h-16 rounded-full p-[2px]" style={ringStyle}>
                      <div className="w-full h-full rounded-full bg-brand-black flex items-center justify-center text-brand-cyan">
                        {getIcon(cert.icon)}
                      </div>
                    </div>

                    <div className="flex-1 w-full space-y-2">
                      <h3 className="font-bold text-lg leading-tight text-white">{cert.name}</h3>
                      <div className="text-brand-cyan text-sm font-mono">{cert.issuer}</div>

                      <div className="flex items-center justify-center gap-2 text-xs text-gray-300 font-mono tabular-nums">
                        <span className="bg-white/5 px-2 py-1 rounded border border-white/10">{cert.duration}</span>
                        {cert.score && (
                          <span className="bg-brand-violet/15 text-brand-violet border border-brand-violet/25 px-2 py-1 rounded">
                            Score: {cert.score}
                          </span>
                        )}
                      </div>

                      {cert.details && (
                        <p className="text-gray-400 text-sm mt-3 pt-3 border-t border-white/10 leading-relaxed">
                          {cert.details}
                        </p>
                      )}
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
