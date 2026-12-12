import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { CHV_AGENTS } from '../data/chverseData';
import { ThemeMode } from '../theme/materialYou';
import { AppearanceVisualPicker } from './AppearanceVisualPicker';
import { DynamicMascot } from './DynamicMascot';

interface OnboardingFlowProps {
  themeMode: ThemeMode;
  onChangeThemeMode: (mode: ThemeMode) => void;
  onComplete: () => void;
}

const StageOneSplashArtwork: React.FC = () => (
  <div className="flex flex-col items-center py-3">
    <div className="relative flex items-center justify-center">
      <div
        className="absolute h-40 w-40 rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(circle, color-mix(in srgb, var(--md-mascot-trim) 42%, transparent), color-mix(in srgb, var(--md-mascot-hood) 26%, transparent))',
        }}
      />
      <div
        className="relative flex h-36 w-36 items-center justify-center rounded-[32px] border p-3 shadow-[0_20px_45px_-14px_rgba(2,132,199,0.32)]"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-low)',
          borderColor: 'var(--md-sys-color-outline-variant)',
        }}
      >
        <DynamicMascot
          animated
          className="h-full w-full"
          alt="CHVerse Drops official theme-reactive mascot"
        />
      </div>
    </div>
    <div className="mt-6 flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-full bg-[#00B8D9]" />
      <span className="h-2 w-2 rounded-full bg-[#2563EB]/60" />
      <span className="h-2 w-2 rounded-full bg-[#4F46E5]/30" />
    </div>
  </div>
);

const StageTwoParachuteArtwork: React.FC = () => (
  <svg viewBox="0 0 260 190" className="h-44 w-full max-w-[260px]" aria-hidden="true">
    <defs>
      <linearGradient id="paraCanopy" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </linearGradient>
      <linearGradient id="cubeTop" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#BAE6FD" />
        <stop offset="100%" stopColor="#38BDF8" />
      </linearGradient>
      <linearGradient id="coinGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0EA5E9" />
        <stop offset="100%" stopColor="#2563EB" />
      </linearGradient>
    </defs>
    {/* Soft glow */}
    <ellipse cx="130" cy="155" rx="95" ry="18" fill="#0EA5E9" fillOpacity="0.12" />
    {/* Floating Isometric Cubes on left */}
    <rect x="44" y="102" width="44" height="44" rx="11" fill="url(#cubeTop)" opacity="0.88" />
    <rect x="64" y="74" width="32" height="32" rx="9" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="1.5" />
    <rect x="94" y="122" width="34" height="34" rx="9" fill="#7DD3FC" opacity="0.7" />
    {/* Sparkles */}
    <circle cx="48" cy="54" r="4" fill="#38BDF8" opacity="0.6" />
    <circle cx="212" cy="84" r="5" fill="#2563EB" opacity="0.4" />
    {/* Parachute Canopy */}
    <path d="M124 44 C124 14, 210 14, 210 44 Z" fill="url(#paraCanopy)" />
    <path d="M150 44 C150 18, 184 18, 184 44 Z" fill="#60A5FA" opacity="0.65" />
    {/* Ropes */}
    <line x1="132" y1="44" x2="156" y2="86" stroke="#64748B" strokeWidth="1.6" />
    <line x1="167" y1="44" x2="167" y2="86" stroke="#64748B" strokeWidth="1.6" />
    <line x1="202" y1="44" x2="178" y2="86" stroke="#64748B" strokeWidth="1.6" />
    {/* Floating Coin Badge */}
    <circle cx="167" cy="106" r="24" fill="url(#coinGrad)" />
    <polygon
      points="167,92 179,99 179,113 167,120 155,113 155,99"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.8"
    />
    <circle cx="167" cy="106" r="4" fill="#22D3EE" />
  </svg>
);

const StageFourTasksArtwork: React.FC = () => (
  <svg viewBox="0 0 260 190" className="h-44 w-full max-w-[260px]" aria-hidden="true">
    <defs>
      <linearGradient id="boardGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#6366F1" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </linearGradient>
    </defs>
    <ellipse cx="130" cy="162" rx="88" ry="15" fill="#4F46E5" fillOpacity="0.12" />
    {/* Clipboard Body */}
    <rect x="74" y="34" width="96" height="124" rx="18" fill="url(#boardGrad)" />
    <rect x="103" y="24" width="38" height="18" rx="7" fill="#A5B4FC" />
    <rect x="86" y="52" width="72" height="94" rx="12" fill="#FFFFFF" fillOpacity="0.95" />
    {/* Task Check Rows */}
    <circle cx="101" cy="72" r="7" fill="#3B82F6" />
    <path d="M98 72 l2 2 l4 -4" stroke="#FFF" strokeWidth="2" fill="none" strokeLinecap="round" />
    <rect x="115" y="68" width="34" height="7" rx="3.5" fill="#CBD5E1" />
    <circle cx="101" cy="96" r="7" fill="#10B981" />
    <path d="M98 96 l2 2 l4 -4" stroke="#FFF" strokeWidth="2" fill="none" strokeLinecap="round" />
    <rect x="115" y="92" width="30" height="7" rx="3.5" fill="#CBD5E1" />
    <circle cx="101" cy="120" r="7" fill="#3B82F6" />
    <path d="M98 120 l2 2 l4 -4" stroke="#FFF" strokeWidth="2" fill="none" strokeLinecap="round" />
    <rect x="115" y="116" width="26" height="7" rx="3.5" fill="#CBD5E1" />
    {/* Floating Clock */}
    <circle cx="170" cy="124" r="30" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="5" />
    <circle cx="170" cy="124" r="4" fill="#1D4ED8" />
    <line x1="170" y1="124" x2="170" y2="108" stroke="#1D4ED8" strokeWidth="3" strokeLinecap="round" />
    <line x1="170" y1="124" x2="183" y2="124" stroke="#0EA5E9" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const StageFiveRewardsArtwork: React.FC = () => (
  <svg viewBox="0 0 260 190" className="h-44 w-full max-w-[260px]" aria-hidden="true">
    <defs>
      <linearGradient id="trophyGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#F59E0B" />
      </linearGradient>
      <linearGradient id="crystalBlue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#6366F1" />
      </linearGradient>
    </defs>
    <ellipse cx="130" cy="162" rx="85" ry="14" fill="#F59E0B" fillOpacity="0.16" />
    {/* Floating Crystals */}
    <polygon points="56,74 70,58 80,78 64,90" fill="url(#crystalBlue)" opacity="0.88" />
    <polygon points="196,62 212,72 204,92 188,82" fill="url(#crystalBlue)" opacity="0.82" />
    <polygon points="62,126 76,116 84,134 68,142" fill="#818CF8" opacity="0.78" />
    <polygon points="184,122 200,114 206,132 190,140" fill="#38BDF8" opacity="0.8" />
    {/* Trophy Handles */}
    <path d="M96 52 C74 52, 74 90, 98 92" fill="none" stroke="#FBBF24" strokeWidth="7" strokeLinecap="round" />
    <path d="M164 52 C186 52, 186 90, 162 92" fill="none" stroke="#FBBF24" strokeWidth="7" strokeLinecap="round" />
    {/* Trophy Cup */}
    <path d="M94 42 L166 42 L156 102 C152 118, 108 118, 104 102 Z" fill="url(#trophyGold)" />
    {/* Star Emblem */}
    <polygon
      points="130,58 135,71 149,71 138,79 142,92 130,84 118,92 122,79 111,71 125,71"
      fill="#FFFFFF"
    />
    {/* Pedestal */}
    <rect x="122" y="112" width="16" height="22" fill="#D97706" />
    <rect x="98" y="132" width="64" height="20" rx="8" fill="#1E293B" />
  </svg>
);

const StageSixCheckArtwork: React.FC = () => (
  <div className="relative flex h-40 w-40 items-center justify-center">
    {/* Celebratory radial strokes */}
    <span className="absolute top-2 left-1/2 h-3 w-1 -translate-x-1/2 rounded-full bg-[#38BDF8]" />
    <span className="absolute bottom-2 left-1/2 h-3 w-1 -translate-x-1/2 rounded-full bg-[#10B981]" />
    <span className="absolute left-2 top-1/2 h-1 w-3 -translate-y-1/2 rounded-full bg-[#6366F1]" />
    <span className="absolute right-2 top-1/2 h-1 w-3 -translate-y-1/2 rounded-full bg-[#F59E0B]" />
    <span className="absolute left-6 top-6 h-2.5 w-2.5 rotate-45 rounded-xs bg-[#F472B6]" />
    <span className="absolute right-6 top-6 h-2.5 w-2.5 rotate-45 rounded-xs bg-[#38BDF8]" />
    <span className="absolute bottom-6 left-6 h-2.5 w-2.5 rotate-45 rounded-xs bg-[#10B981]" />
    <span className="absolute bottom-6 right-6 h-2.5 w-2.5 rotate-45 rounded-xs bg-[#818CF8]" />

    <div
      className="flex h-24 w-24 items-center justify-center rounded-full shadow-[0_18px_40px_-10px_rgba(16,185,129,0.45)]"
      style={{ background: 'linear-gradient(135deg, #00D2FF 0%, #10B981 100%)' }}
    >
      <Check className="h-12 w-12 stroke-[3.5] text-white" />
    </div>
  </div>
);

interface OnboardingStageDef {
  id: number;
  title: string;
  subtitle: string;
  footnote: string;
  cta: string;
  dotIndex: number | null;
}

const STAGES: OnboardingStageDef[] = [
  {
    id: 1,
    title: 'CHVerse Drops',
    subtitle: 'Your Multi-Agent Airdrop Intelligence Companion.',
    footnote: 'Material You Adaptive Engine · Walletless Research Architecture',
    cta: 'Continue',
    dotIndex: null,
  },
  {
    id: 2,
    title: 'Discover The Best Airdrops',
    subtitle: 'Find the most legit and promising airdrop opportunities in Web3 world.',
    footnote: '5 explicit provenance labels: VERIFIED · ESTIMATED · DEMO · UNVERIFIED · STALE',
    cta: 'Next',
    dotIndex: 0,
  },
  {
    id: 3,
    title: 'Powered by 8 CHVAi Agents',
    subtitle:
      'CHV-Scout, Verify, Pulse, Shield, Flow, Track, Guard & CHV-Core collaborate transparently.',
    footnote: 'Separates Observed Facts, Model Estimates & Missing Data clearly',
    cta: 'Next',
    dotIndex: 1,
  },
  {
    id: 4,
    title: 'Track & Manage Your Tasks',
    subtitle: 'Stay organized with smart tasks and activity tracker.',
    footnote: 'Editable manual checklists with zero fake auto-farming promises',
    cta: 'Next',
    dotIndex: 2,
  },
  {
    id: 5,
    title: 'Earn Rewards & Grow Together',
    subtitle: 'Complete tasks, join community, and get amazing rewards.',
    footnote: 'Local research XP ledger — no seed phrase or wallet custody required',
    cta: 'Get Started',
    dotIndex: 3,
  },
  {
    id: 6,
    title: 'Welcome to CHVerse Drops!',
    subtitle: "Let's explore the Web3 world together.",
    footnote: 'Choose your preferred Material You Appearance below',
    cta: 'Start Exploring',
    dotIndex: null,
  },
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  themeMode,
  onChangeThemeMode,
  onComplete,
}) => {
  const [stageIdx, setStageIdx] = useState(0);
  const stage = STAGES[stageIdx];
  const isFirst = stageIdx === 0;
  const isLast = stageIdx === STAGES.length - 1;

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 text-[var(--md-sys-color-on-surface)]"
      style={{
        paddingTop: 'calc(2rem + env(safe-area-inset-top, 0px))',
        paddingBottom: 'calc(2rem + env(safe-area-inset-bottom, 0px))',
        background:
          'radial-gradient(circle at top right, color-mix(in srgb, var(--md-sys-color-primary) 14%, transparent), transparent 45%), linear-gradient(180deg, var(--md-sys-color-surface) 0%, var(--md-sys-color-surface-container-low) 100%)',
      }}
    >
      <div
        className="relative flex w-full max-w-md flex-col justify-between overflow-hidden border p-6 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.18)] sm:p-8"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '32px',
          minHeight: '610px',
        }}
      >
        {/* Top Row: Back & Skip */}
        <div className="flex items-center justify-between">
          {stageIdx > 0 ? (
            <button
              type="button"
              onClick={() => setStageIdx((s) => Math.max(0, s - 1))}
              aria-label="Previous onboarding screen"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : (
            <span className="font-mono text-xs font-semibold text-[var(--md-sys-color-primary)]">
              1 / 6
            </span>
          )}

          {!isLast ? (
            <button
              type="button"
              onClick={onComplete}
              className="min-h-[40px] rounded-full px-3.5 text-xs font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            >
              Skip
            </button>
          ) : (
            <span className="font-mono text-xs font-semibold text-[var(--md-sys-color-secondary)]">
              6 / 6
            </span>
          )}
        </div>

        {/* Center Illustration & Copy */}
        <div className="my-4 flex flex-1 flex-col items-center justify-center text-center">
          {stage.id === 1 && <StageOneSplashArtwork />}
          {stage.id === 2 && <StageTwoParachuteArtwork />}
          {stage.id === 3 && (
            <div className="flex flex-col items-center gap-3.5 py-2">
              <div className="grid grid-cols-4 gap-2.5">
                {CHV_AGENTS.map((agent) => (
                  <div
                    key={agent.id}
                    className="flex flex-col items-center gap-1 rounded-2xl border p-2 shadow-xs"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-low)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                    }}
                  >
                    <img
                      src={agent.icon}
                      alt={agent.name}
                      title={agent.name}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-full object-cover shadow-xs"
                    />
                    <span className="text-[9px] font-bold tracking-tight text-[var(--md-sys-color-on-surface)]">
                      {agent.name.replace('CHV-', '')}
                    </span>
                  </div>
                ))}
              </div>
              <div
                className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-semibold text-[var(--md-sys-color-primary)]"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              >
                <DynamicMascot className="h-5 w-5" alt="CHVerse mascot badge" />
                <span>8-Agent CHVAi Orchestration Mesh</span>
              </div>
            </div>
          )}
          {stage.id === 4 && <StageFourTasksArtwork />}
          {stage.id === 5 && <StageFiveRewardsArtwork />}
          {stage.id === 6 && <StageSixCheckArtwork />}

          <h1 className="font-display mt-5 text-2xl font-bold tracking-tight sm:text-[26px]">
            {stage.title}
          </h1>
          <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
            {stage.subtitle}
          </p>
          <p className="mt-3 text-[11px] font-medium text-[var(--md-sys-color-primary)]">
            {stage.footnote}
          </p>

          {isLast && (
            <div className="mt-5 w-full text-left">
              <AppearanceVisualPicker
                themeMode={themeMode}
                onChangeThemeMode={onChangeThemeMode}
              />
            </div>
          )}
        </div>

        {/* Bottom Progress Dots + Gradient Pill CTA */}
        <div className="space-y-4">
          {stage.dotIndex !== null ? (
            <div className="flex items-center justify-center gap-2" aria-label={`Step ${stage.id} of 6`}>
              {[0, 1, 2, 3].map((dot) => {
                const active = stage.dotIndex === dot;
                return (
                  <span
                    key={dot}
                    className={`h-2 rounded-full transition-all duration-200 ${
                      active ? 'w-6 bg-[#2563EB]' : 'w-2 bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                );
              })}
            </div>
          ) : isFirst ? (
            <div className="text-center text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
              Loading Experience...
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => {
              if (isLast) {
                onComplete();
              } else {
                setStageIdx((s) => Math.min(STAGES.length - 1, s + 1));
              }
            }}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white shadow-md transition-transform active:scale-[0.98]"
            style={{
              background: isLast
                ? 'linear-gradient(90deg, #00B4D8 0%, #0284C7 100%)'
                : 'linear-gradient(90deg, #00B8D9 0%, #2563EB 100%)',
            }}
          >
            <span>{stage.cta}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
