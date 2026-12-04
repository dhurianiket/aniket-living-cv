import React from "react";
import { Github, Linkedin, Mail, ExternalLink, Send, FileText, Download } from "lucide-react";

export function ProofContact() {
  return (
    <section id="contact" className="relative py-32 px-6 sm:px-12 xl:px-24 z-10 border-t border-white/5 bg-brand-black">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-16">

        {/* Proof / Trust */}
        <div className="flex-1 space-y-8">
          <h2 className="font-display text-4xl font-bold tracking-tight">
            Proof of <span className="text-gradient-violet">Execution</span>
          </h2>
          <p className="text-gray-400 font-sans max-w-lg mb-8 leading-relaxed">
            I believe in showing, not just telling. My work spans live zero-leak AI platforms, Multi-DRM OTT streaming, luxury travel engineering, and 4K theatrical post-production.
          </p>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="glass-panel p-4 sm:p-6 rounded-xl border-t-2 border-t-brand-cyan">
              <div className="text-xl sm:text-3xl font-display font-bold text-white mb-1">LIVE v2.1</div>
              <div className="text-[10px] sm:text-xs font-mono text-gray-400 uppercase tracking-wider">Aegis Health AI Production</div>
            </div>
            <div className="glass-panel p-4 sm:p-6 rounded-xl border-t-2 border-t-[#D4AF37]">
              <div className="text-xl sm:text-3xl font-display font-bold text-white mb-1">OTT DRM</div>
              <div className="text-[10px] sm:text-xs font-mono text-gray-400 uppercase tracking-wider">Deoyani Live Streaming</div>
            </div>
            <div className="glass-panel p-4 sm:p-6 rounded-xl border-t-2 border-t-emerald-400">
              <div className="text-xl sm:text-3xl font-display font-bold text-white mb-1">3x Backed</div>
              <div className="text-[10px] sm:text-xs font-mono text-gray-400 uppercase tracking-wider">NVIDIA · Google · AWS</div>
            </div>
            <div className="glass-panel p-4 sm:p-6 rounded-xl border-t-2 border-t-brand-violet">
              <div className="text-xl sm:text-3xl font-display font-bold text-white mb-1">5+ Yrs</div>
              <div className="text-[10px] sm:text-xs font-mono text-gray-400 uppercase tracking-wider">Creative &amp; Systems</div>
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="flex-1 lg:pl-16 lg:border-l border-white/5 flex flex-col justify-center">
          <h3 className="font-display text-2xl font-bold mb-2">Initiate Contact</h3>
          <p className="text-gray-400 text-sm mb-8">
            Whether it's an AI platform, zero-leak edge architecture, OTT system, or creative campaign — let's build something resilient.
          </p>

          <div className="space-y-4">
            <a
              href="/Aniket_Dhuri_Executive_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              download="Aniket_Dhuri_Executive_Resume.pdf"
              className="flex items-center gap-4 p-4 glass-panel rounded-xl hover:bg-[#D4AF37]/5 hover:border-[#D4AF37]/40 hover:shadow-[0_0_25px_rgba(212,175,55,0.25)] transition-all duration-300 group cursor-pointer border border-[#D4AF37]/30 bg-[#D4AF37]/5"
            >
              <div className="p-3 bg-[#D4AF37]/15 rounded-lg group-hover:bg-[#D4AF37]/25 group-hover:scale-110 transition-all duration-300">
                <FileText className="w-5 h-5 text-[#D4AF37]" />
              </div>
              <div>
                <div className="text-sm font-medium text-white flex items-center gap-2">
                  <span>Executive Resume (PDF)</span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-[#D4AF37]/20 text-[#D4AF37] font-bold tracking-wider uppercase border border-[#D4AF37]/30">UPDATED 2026</span>
                </div>
                <div className="text-xs font-mono text-gray-400">Download official 2-page print-ready Curriculum Vitae</div>
              </div>
              <Download className="w-4 h-4 text-[#D4AF37] ml-auto group-hover:translate-y-0.5 transition-transform" />
            </a>

            <a href="mailto:dhurianiket@gmail.com" className="flex items-center gap-4 p-4 glass-panel rounded-xl hover:bg-brand-cyan/5 hover:border-brand-cyan/30 hover:shadow-[0_0_20px_rgba(0,240,255,0.2)] transition-all duration-300 group">
              <div className="p-3 bg-brand-cyan/10 rounded-lg group-hover:bg-brand-cyan/20 group-hover:scale-110 transition-all duration-300">
                <Mail className="w-5 h-5 text-brand-cyan" />
              </div>
              <div>
                <div className="text-sm font-medium text-white">Email (Personal)</div>
                <div className="text-[10px] sm:text-xs font-mono text-gray-400 break-all">dhurianiket@gmail.com</div>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-600 ml-auto group-hover:text-brand-cyan transition-colors" />
            </a>

            <a href="mailto:aniket@aegishealthai.co.in" className="flex items-center gap-4 p-4 glass-panel rounded-xl hover:bg-brand-violet/5 hover:border-brand-violet/30 hover:shadow-[0_0_20px_rgba(157,78,221,0.2)] transition-all duration-300 group">
              <div className="p-3 bg-brand-violet/10 rounded-lg group-hover:bg-brand-violet/20 group-hover:scale-110 transition-all duration-300">
                <Mail className="w-5 h-5 text-brand-violet" />
              </div>
              <div>
                <div className="text-sm font-medium text-white">Email (Work)</div>
                <div className="text-[10px] sm:text-xs font-mono text-gray-400 break-all">aniket@aegishealthai.co.in</div>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-600 ml-auto group-hover:text-brand-violet transition-colors" />
            </a>

            <a href="https://www.linkedin.com/in/aniket-dhuri-273094225" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 glass-panel rounded-xl hover:bg-[#0a66c2]/5 hover:border-[#0a66c2]/30 hover:shadow-[0_0_20px_rgba(10,102,194,0.2)] transition-all duration-300 group cursor-pointer">
              <div className="p-3 bg-[#0a66c2]/10 rounded-lg group-hover:bg-[#0a66c2]/20 group-hover:scale-110 transition-all duration-300">
                <Linkedin className="w-5 h-5 text-[#0a66c2]" />
              </div>
              <div>
                <div className="text-sm font-medium text-white">LinkedIn</div>
                <div className="text-xs font-mono text-gray-400">Connect professionally</div>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-600 ml-auto group-hover:text-[#0a66c2] transition-colors" />
            </a>

            <a href="https://github.com/dhurianiket" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 glass-panel rounded-xl hover:bg-white/5 hover:border-white/30 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] transition-all duration-300 group cursor-pointer">
              <div className="p-3 bg-white/10 rounded-lg group-hover:bg-white/20 group-hover:scale-110 transition-all duration-300">
                <Github className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-sm font-medium text-white">GitHub</div>
                <div className="text-xs font-mono text-gray-400">View source code &amp; contributions</div>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-600 ml-auto group-hover:text-white transition-colors" />
            </a>

            <a href="https://aegishealthai.co.in" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 glass-panel rounded-xl hover:bg-brand-violet/5 hover:border-brand-violet/30 hover:shadow-[0_0_20px_rgba(138,43,226,0.2)] transition-all duration-300 group cursor-pointer">
              <div className="p-3 bg-brand-violet/10 rounded-lg group-hover:bg-brand-violet/20 group-hover:scale-110 transition-all duration-300">
                <div className="w-5 h-5 text-brand-violet flex items-center justify-center font-bold font-display text-lg">A</div>
              </div>
              <div>
                <div className="text-sm font-medium text-white">Aegis Health AI</div>
                <div className="text-xs font-mono text-gray-400">Clinical AI Startup (NVIDIA Inception &amp; Google Cloud)</div>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-600 ml-auto group-hover:text-brand-violet transition-colors" />
            </a>

            <a href="https://www.deoyanimovies.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 glass-panel rounded-xl hover:bg-[#D4AF37]/5 hover:border-[#D4AF37]/30 hover:shadow-[0_0_20px_rgba(212,175,55,0.2)] transition-all duration-300 group cursor-pointer">
              <div className="p-3 bg-[#D4AF37]/10 rounded-lg group-hover:bg-[#D4AF37]/20 group-hover:scale-110 transition-all duration-300">
                <div className="w-5 h-5 text-[#D4AF37] flex items-center justify-center font-bold font-display text-lg">D</div>
              </div>
              <div>
                <div className="text-sm font-medium text-white">Deoyani Movies OTT</div>
                <div className="text-xs font-mono text-gray-400">Direct-to-Consumer Theatrical OTT Platform</div>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-600 ml-auto group-hover:text-[#D4AF37] transition-colors" />
            </a>

            <a href="https://anamikatours.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 glass-panel rounded-xl hover:bg-emerald-500/5 hover:border-emerald-500/30 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)] transition-all duration-300 group cursor-pointer">
              <div className="p-3 bg-emerald-500/10 rounded-lg group-hover:bg-emerald-500/20 group-hover:scale-110 transition-all duration-300">
                <div className="w-5 h-5 text-emerald-400 flex items-center justify-center font-bold font-display text-lg">T</div>
              </div>
              <div>
                <div className="text-sm font-medium text-white">Anamika Tours</div>
                <div className="text-xs font-mono text-gray-400">Quiet-Luxury Multilingual AI Travel Platform</div>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-600 ml-auto group-hover:text-emerald-400 transition-colors" />
            </a>
          </div>

          <div className="mt-10 pt-8 border-t border-white/5">
            <h4 className="font-mono text-xs tracking-widest text-brand-cyan uppercase mb-4">Direct Secure Message</h4>
            <form action="https://formsubmit.co/dhurianiket@gmail.com" method="POST" className="space-y-4">
              {/* Anti-spam honeypot & canonical redirect (CAPTCHA remains enabled by default) */}
              <input type="text" name="_honey" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <input type="hidden" name="_subject" value="New Inquiry via Aniket Dhuri Living CV" />
              <input type="hidden" name="_next" value="https://aniket.aegishealthai.co.in/#contact" />
              <div>
                <input
                  type="email"
                  name="email"
                  aria-label="Email address"
                  placeholder="your@email.com"
                  maxLength={200}
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-3 sm:p-4 focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50 text-white font-sans text-sm transition-all"
                />
              </div>
              <div>
                <textarea
                  name="message"
                  aria-label="Message content"
                  placeholder="Initiate transmission..."
                  maxLength={5000}
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-3 sm:p-4 min-h-[100px] focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50 text-white font-sans text-sm transition-all resize-y"
                />
              </div>
              <button
                type="submit"
                className="flex items-center justify-center gap-2 w-full py-3 sm:py-4 bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/30 rounded-lg font-mono text-xs uppercase tracking-widest hover:bg-brand-cyan/20 transition-all cursor-pointer"
              >
                Send Message
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="mt-12 pt-8 border-t border-white/5">
            <div className="text-xs font-mono tracking-widest text-gray-400 uppercase">
              STATUS: <span className="text-brand-green">AVAILABLE FOR OPPORTUNITIES</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
