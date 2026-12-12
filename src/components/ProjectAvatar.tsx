import React from 'react';
import { Atom, Cpu, Layers, Leaf, Sparkles } from 'lucide-react';

interface ProjectAvatarProps {
  projectId: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

const AVATAR_THEMES: Record<string, { bg: string; icon: 'N' | 'atom' | 'leaf' | 'layers' | 'cpu' | 'sparkles' }> = {
  'monad-testnet': { bg: 'linear-gradient(135deg, #4338CA 0%, #6366F1 100%)', icon: 'atom' },
  'hyperliquid-s2': { bg: 'linear-gradient(135deg, #065F46 0%, #10B981 100%)', icon: 'layers' },
  'kaito-yap': { bg: 'linear-gradient(135deg, #0369A1 0%, #06B6D4 100%)', icon: 'sparkles' },
  'grass-s2': { bg: 'linear-gradient(135deg, #15803D 0%, #22C55E 100%)', icon: 'leaf' },
  'eclipse-modular-lab': { bg: 'linear-gradient(135deg, #6D28D9 0%, #9333EA 100%)', icon: 'cpu' },
  'ton-open-quest-hub': { bg: 'linear-gradient(135deg, #0284C7 0%, #2563EB 100%)', icon: 'sparkles' },
};

const FALLBACK_THEMES: Array<{ bg: string; icon: 'atom' | 'leaf' | 'layers' | 'cpu' | 'sparkles' }> = [
  { bg: 'linear-gradient(135deg, #0284C7 0%, #2563EB 100%)', icon: 'cpu' },
  { bg: 'linear-gradient(135deg, #6D28D9 0%, #A855F7 100%)', icon: 'atom' },
  { bg: 'linear-gradient(135deg, #059669 0%, #10B981 100%)', icon: 'leaf' },
  { bg: 'linear-gradient(135deg, #0F766E 0%, #14B8A6 100%)', icon: 'layers' },
  { bg: 'linear-gradient(135deg, #0369A1 0%, #06B6D4 100%)', icon: 'sparkles' },
];

export const ProjectAvatar: React.FC<ProjectAvatarProps> = ({ projectId, name, size = 'md' }) => {
  let hash = 0;
  for (let i = 0; i < projectId.length; i += 1) {
    hash = (hash * 31 + projectId.charCodeAt(i)) >>> 0;
  }
  const theme = AVATAR_THEMES[projectId] ?? FALLBACK_THEMES[hash % FALLBACK_THEMES.length];

  const sizeClass =
    size === 'lg'
      ? 'h-20 w-20 text-3xl shadow-xl'
      : size === 'sm'
      ? 'h-10 w-10 text-sm'
      : 'h-11 w-11 text-base';

  const iconSize = size === 'lg' ? 'h-9 w-9' : size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full font-display font-bold text-white shadow-sm ${sizeClass}`}
      style={{ background: theme.bg }}
      aria-hidden="true"
    >
      {theme.icon === 'N' ? (
        <span className="tracking-tighter">N</span>
      ) : theme.icon === 'atom' ? (
        <Atom className={iconSize} />
      ) : theme.icon === 'leaf' ? (
        <Leaf className={iconSize} />
      ) : theme.icon === 'layers' ? (
        <Layers className={iconSize} />
      ) : theme.icon === 'cpu' ? (
        <Cpu className={iconSize} />
      ) : (
        <Sparkles className={iconSize} />
      )}
      <span className="sr-only">{name}</span>
    </div>
  );
};
