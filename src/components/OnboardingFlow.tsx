import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Verified,
} from 'lucide-react';
import { CHV_AGENTS } from '../data/chverseData';
import { triggerLightHaptic } from '../lib/capacitorBridge';
import { useDeviceProfile } from '../lib/useDeviceProfile';

interface OnboardingFlowProps {
  onGetStarted: () => void;
}

const SLIDE_INTERVAL_MS = 3800;

const ORBITING_AGENTS: Array<{
  id: string;
  posClass: string;
  animClass: string;
  delay: string;
}> = [
  { id: 'chv-scout', posClass: 'left-[7%] top-[10%]', animClass: 'chverse-agent-float-a', delay: '0s' },
  { id: 'chv-verify', posClass: 'right-[8%] top-[10%]', animClass: 'chverse-agent-float-b', delay: '0.35s' },
  { id: 'chv-pulse', posClass: 'left-[2%] top-[44%]', animClass: 'chverse-agent-float-b', delay: '0.7s' },
  { id: 'chv-shield', posClass: 'right-[2%] top-[44%]', animClass: 'chverse-agent-float-a', delay: '0.25s' },
  { id: 'chv-flow', posClass: 'left-[10%] bottom-[9%]', animClass: 'chverse-agent-float-a', delay: '0.9s' },
  { id: 'chv-track', posClass: 'right-[10%] bottom-[9%]', animClass: 'chverse-agent-float-b', delay: '0.5s' },
  { id: 'chv-guard', posClass: 'left-1/2 -translate-x-1/2 top-[2%]', animClass: 'chverse-agent-float-a', delay: '0.15s' },
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onGetStarted }) => {
  const [activeSlide, setActiveSlide] = useState<0 | 1>(0);
  const [autoPaused, setAutoPaused] = useState(false);
  const device = useDeviceProfile();
  const shortViewport = device.viewportHeight < 700;

  useEffect(() => {
    if (autoPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev === 0 ? 1 : 0));
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [autoPaused]);

  const selectSlide = (idx: 0 | 1) => {
    setAutoPaused(true);
    setActiveSlide(idx);
    void triggerLightHaptic();
  };

  const toggleSlide = () => {
    selectSlide(activeSlide === 0 ? 1 : 0);
  };

  const coreAgent = CHV_AGENTS.find((a) => a.id === 'chv-core') ?? CHV_AGENTS[0];

  return (
    <div
      className="chverse-safe-top chverse-safe-bottom chverse-safe-x relative flex min-h-dvh flex-col justify-between overflow-hidden px-4 py-5 sm:px-6 sm:py-8"
      style={{
        background:
          'radial-gradient(circle at 50% 12%, color-mix(in srgb, var(--md-sys-color-primary) 16%, transparent) 0%, transparent 56%), linear-gradient(180deg, var(--md-sys-color-surface) 0%, var(--md-sys-color-surface-container-low) 100%)',
      }}
    >
      {/* Top Minimal Brand Header */}
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <img
            src="/chverse_launcher_master.png"
            alt="CHVerse Drops"
            referrerPolicy="no-referrer"
            className="h-9 w-9 rounded-2xl object-cover shadow-xs"
          />
          <div>
            <span className="font-display block text-base font-bold tracking-tight">
              CHVerse Drops
            </span>
            <span className="block text-[11px] font-medium text-[var(--md-sys-color-on-surface-variant)]">
              Web3 Airdrop Intelligence
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            void triggerLightHaptic();
            onGetStarted();
          }}
          className="min-h-[40px] rounded-full px-3.5 text-xs font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
        >
          Lewati
        </button>
      </div>

      {/* Main Carousel Stage */}
      <div className="mx-auto my-4 flex w-full max-w-2xl flex-1 flex-col items-center justify-center">
        <div
          className={`relative w-full overflow-hidden border shadow-sm ${
            device.isCompact ? 'p-4' : 'p-5 sm:p-7'
          }`}
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: device.isCompact ? '24px' : '32px',
          }}
        >
          <AnimatePresence mode="wait">
            {activeSlide === 0 ? (
              <motion.div
                key="slide-mascot"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center text-center"
              >
                {/* Official Mascot Artwork Showcase */}
                <div
                  className={`relative flex w-full items-center justify-center ${
                    shortViewport ? 'h-48' : 'h-56 sm:h-68'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="h-44 w-44 rounded-full opacity-55 blur-2xl"
                    style={{
                      background:
                        'radial-gradient(circle, var(--md-sys-color-primary) 0%, transparent 72%)',
                    }}
                  />
                  <img
                    src="/mascot/mascot_chverse_default.png"
                    alt="Maskot Resmi CHVerse Drops"
                    draggable={false}
                    className={`chverse-mascot-float relative z-10 object-contain drop-shadow-[0_18px_28px_rgba(2,132,199,0.22)] ${
                      shortViewport ? 'h-40 w-40' : 'h-48 w-48 sm:h-60 sm:w-60'
                    }`}
                  />
                </div>

                <h1 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                  Curated Airdrops Tanpa Tebak-Tebakan
                </h1>
                <p className="mt-2 max-w-md text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)] sm:text-sm">
                  Temukan kampanye Web3 terverifikasi dengan audit pendanaan nyata dan perlindungan tautan aktif sebelum wallet kamu berinteraksi.
                </p>

                {/* 3 Highlights (Clean Unboxed Surface Cards) */}
                <div
                  className={`mt-5 grid w-full gap-2.5 text-left ${
                    device.gridColumns >= 2 && !device.isCompact ? 'grid-cols-3' : 'grid-cols-1'
                  }`}
                >
                  <div
                    className="flex items-start gap-2.5 rounded-2xl border p-3"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-low)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                    }}
                  >
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]" />
                    <div>
                      <div className="text-xs font-bold">Curated Airdrops</div>
                      <p className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                        Lolos screening 2-tahap
                      </p>
                    </div>
                  </div>
                  <div
                    className="flex items-start gap-2.5 rounded-2xl border p-3"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-low)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                    }}
                  >
                    <Verified className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <div>
                      <div className="text-xs font-bold">Verified Funding</div>
                      <p className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                        Validasi backers & TVL
                      </p>
                    </div>
                  </div>
                  <div
                    className="flex items-start gap-2.5 rounded-2xl border p-3"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-low)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                    }}
                  >
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <div>
                      <div className="text-xs font-bold">Anti-Phishing</div>
                      <p className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                        Proteksi link CHV-Guard
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="slide-agents"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center text-center"
              >
                {/* 8 Official Agent Icons Floating Orbit Around CHV-Core */}
                <div
                  className={`relative flex w-full max-w-sm items-center justify-center ${
                    shortViewport ? 'h-56' : 'h-64 sm:h-72'
                  }`}
                >
                  {/* Soft Orbital Guides */}
                  <div
                    aria-hidden="true"
                    className="absolute h-44 w-44 rounded-full border border-dashed opacity-45 sm:h-48 sm:w-48"
                    style={{ borderColor: 'var(--md-sys-color-primary)' }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute h-60 w-60 rounded-full border opacity-20 sm:h-64 sm:w-64"
                    style={{ borderColor: 'var(--md-sys-color-outline)' }}
                  />

                  {/* Surrounding 7 Specialist Agents */}
                  {ORBITING_AGENTS.map((slot) => {
                    const spec = CHV_AGENTS.find((a) => a.id === slot.id);
                    if (!spec) return null;
                    return (
                      <div
                        key={spec.id}
                        className={`absolute ${slot.posClass} ${slot.animClass} flex flex-col items-center`}
                        style={{ animationDelay: slot.delay }}
                      >
                        <div
                          className="flex h-12 w-12 items-center justify-center rounded-2xl border p-1 shadow-md sm:h-14 sm:w-14"
                          style={{
                            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                            borderColor: 'color-mix(in srgb, var(--md-sys-color-outline-variant) 90%, transparent)',
                          }}
                        >
                          <img
                            src={spec.icon}
                            alt={spec.name}
                            draggable={false}
                            className="h-full w-full rounded-xl object-cover"
                          />
                        </div>
                        <span
                          className="mt-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold shadow-xs"
                          style={{
                            backgroundColor: 'var(--md-sys-color-surface-container-low)',
                            color: 'var(--md-sys-color-on-surface)',
                          }}
                        >
                          {spec.name}
                        </span>
                      </div>
                    );
                  })}

                  {/* Central Lead Orchestrator: CHV-Core */}
                  <div className="chverse-mascot-float relative z-10 flex flex-col items-center">
                    <div
                      className="flex h-20 w-20 items-center justify-center rounded-3xl border-2 p-1.5 shadow-lg sm:h-24 sm:w-24"
                      style={{
                        backgroundColor: 'var(--md-sys-color-primary-container)',
                        borderColor: 'var(--md-sys-color-primary)',
                      }}
                    >
                      <img
                        src={coreAgent.icon}
                        alt={coreAgent.name}
                        draggable={false}
                        className="h-full w-full rounded-2xl object-cover"
                      />
                    </div>
                    <span
                      className="mt-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-xs"
                      style={{
                        backgroundColor: 'var(--md-sys-color-primary)',
                        color: 'var(--md-sys-color-on-primary)',
                      }}
                    >
                      {coreAgent.name} · Core
                    </span>
                  </div>
                </div>

                <h2 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                  8 Agen Intelijen CHVAi Otonom
                </h2>
                <p className="mt-2 max-w-md text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)] sm:text-sm">
                  Mulai dari discovery sumber resmi hingga deteksi sybil, verifikasi komunitas organik, checklist aksi, dan pengingat snapshot harian bekerja otomatis untukmu.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Manual Slide Controls: Arrows & Indicator Pills */}
          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={toggleSlide}
              aria-label="Slide sebelumnya"
              className="flex h-11 w-11 items-center justify-center rounded-full border transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-low)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2" role="tablist" aria-label="Onboarding slides">
              {([0, 1] as const).map((idx) => {
                const active = activeSlide === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => selectSlide(idx)}
                    className="h-2.5 rounded-full transition-all duration-300"
                    style={{
                      width: active ? '32px' : '10px',
                      backgroundColor: active
                        ? 'var(--md-sys-color-primary)'
                        : 'var(--md-sys-color-outline-variant)',
                    }}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggleSlide}
              aria-label="Slide berikutnya"
              className="flex h-11 w-11 items-center justify-center rounded-full border transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-low)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Single Primary Bottom CTA: Get Started */}
      <div className="mx-auto w-full max-w-2xl space-y-2.5">
        <button
          type="button"
          onClick={() => {
            void triggerLightHaptic();
            onGetStarted();
          }}
          className="flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-full px-6 text-sm font-bold shadow-md transition-transform active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--md-sys-color-primary)',
            color: 'var(--md-sys-color-on-primary)',
          }}
        >
          <span>Get Started</span>
          <ArrowRight className="h-4 w-4" />
        </button>
        <p className="text-center text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
          100% Non-Custodial · Enkripsi AES-GCM lokal di perangkatmu
        </p>
      </div>
    </div>
  );
};
