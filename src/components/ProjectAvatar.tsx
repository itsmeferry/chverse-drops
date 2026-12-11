import React from 'react';
import { Atom, Cpu, Layers, Leaf, Sparkles } from 'lucide-react';

interface ProjectAvatarProps {
  projectId: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

const AVATAR_THEMES: Record<string, { bg: string; icon: 'N' | 'atom' | 'leaf' | 'layers' | 'cpu' }> = {
  'nova-network': { bg: 'linear-gradient(135deg, #0B3B8C 0%, #0284C7 100%)', icon: 'N' },
  'orbit-layer': { bg: 'linear-gradient(135deg, #6D28D9 0%, #A855F7 100%)', icon: 'atom' },
  'mintforge-rwa': { bg: 'linear-gradient(135deg, #059669 0%, #10B981 100%)', icon: 'leaf' },
  'zenith-mesh': { bg: 'linear-gradient(135deg, #1D4ED8 0%, #3B82F6 100%)', icon: 'layers' },
  'aether-depin': { bg: 'linear-gradient(135deg, #0F766E 0%, #14B8A6 100%)', icon: 'cpu' },
};

export const ProjectAvatar: React.FC<ProjectAvatarProps> = ({ projectId, name, size = 'md' }) => {
  const theme = AVATAR_THEMES[projectId] ?? {
    bg: 'linear-gradient(135deg, #0284C7 0%, #2563EB 100%)',
    icon: 'cpu',
  };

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
