import React from 'react';

interface DynamicMascotProps {
  className?: string;
  alt?: string;
  animated?: boolean;
  hoodColor?: string;
  trimColor?: string;
}

const maskLayerStyle = (src: string, color: string): React.CSSProperties => ({
  backgroundColor: color,
  WebkitMaskImage: `url(${src})`,
  maskImage: `url(${src})`,
  WebkitMaskSize: 'contain',
  maskSize: 'contain',
  WebkitMaskRepeat: 'no-repeat',
  maskRepeat: 'no-repeat',
  WebkitMaskPosition: 'center',
  maskPosition: 'center',
  transition: 'background-color 350ms cubic-bezier(0.16, 1, 0.3, 1)',
});

/**
 * Theme-reactive 4-layer CHVerse Drops mascot compositing the official
 * hood mask, inner trim mask, glowing eyes, and hexagon emblem.
 * Automatically adapts to Material You dynamic seed & Light/Dark mode.
 */
export const DynamicMascot: React.FC<DynamicMascotProps> = ({
  className = 'h-16 w-16',
  alt = 'CHVerse Drops dynamic mascot',
  animated = false,
  hoodColor,
  trimColor,
}) => {
  const activeHood = hoodColor ?? 'var(--md-mascot-hood)';
  const activeTrim = trimColor ?? 'var(--md-mascot-trim)';

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative select-none ${animated ? 'chverse-mascot-float' : ''} ${className}`}
    >
      {/* Layer 1: Hood & Cloak Silhouette (Theme-Reactive) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={maskLayerStyle('/mascot/mascot_layer_hood_mask.png', activeHood)}
      />

      {/* Layer 2: Inner Hood Trim (Theme-Reactive Accent) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={maskLayerStyle('/mascot/mascot_layer_trim_mask.png', activeTrim)}
      />

      {/* Layer 3: Glowing Eyes */}
      <img
        src="/mascot/mascot_layer_eyes.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        referrerPolicy="no-referrer"
        className={`pointer-events-none absolute inset-0 h-full w-full object-contain ${
          animated ? 'chverse-mascot-blink' : ''
        }`}
        style={{
          filter: 'drop-shadow(0 0 5px color-mix(in srgb, var(--md-mascot-trim) 65%, transparent))',
        }}
      />

      {/* Layer 4: Official CHVerse Hexagon Emblem */}
      <img
        src="/mascot/mascot_layer_emblem.png"
        alt=""
        aria-hidden="true"
        draggable={false}
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-contain"
      />
    </div>
  );
};
