import React from 'react';

export const NoiseOverlay = () => {
  return (
    <>
      <svg className="hidden">
        <defs>
          <filter id="fractal-noise">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="4"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>
      <div 
        className="pointer-events-none fixed inset-0 z-50 opacity-[0.15] mix-blend-overlay"
        style={{ filter: 'url(#fractal-noise)' }}
      />
    </>
  );
};
