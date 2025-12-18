import React from 'react';

interface OpinionHistogramProps {
  histogram: number[];
}

export const OpinionHistogram: React.FC<OpinionHistogramProps> = ({ histogram }) => {
  const maxVal = Math.max(...histogram, 1);
  
  return (
    <div className="fixed bottom-12 right-12 z-40 hidden md:flex flex-col gap-2 pointer-events-none">
      <div className="
        w-64 h-32 
        bg-white/5 backdrop-blur-[20px] 
        border border-white/10 
        rounded-2xl 
        shadow-2xl 
        p-4
        flex items-end justify-between gap-1
      ">
        {histogram.map((count, i) => {
          const height = (count / maxVal) * 100;
          const ratio = i / (histogram.length - 1); // 0.0 to 1.0
          
          // Color Logic: 
          // Left (0.0 - 0.3) -> Cyan
          // Middle (0.3 - 0.7) -> Desaturated / White
          // Right (0.7 - 1.0) -> Magenta
          
          let hue = 190;
          let sat = 90;
          let light = 60;
          
          if (ratio < 0.4) {
             hue = 190; // Cyan
             sat = 100;
          } else if (ratio > 0.6) {
             hue = 320; // Magenta
             sat = 100;
          } else {
             hue = 260; // Purple/Grey transition
             sat = 0; // Grey/White for centrists
             light = 80;
          }

          // Smooth transition calculation for gradient feel if desired, 
          // but strict zones are requested for clarity.
          // Let's do a smooth saturation dip in the middle.
          const distFromCenter = Math.abs(ratio - 0.5) * 2; // 0 at center, 1 at edges
          sat = Math.max(0, (distFromCenter - 0.2) * 120); // Saturation 0 in middle 20%
          sat = Math.min(100, sat);
          
          const finalHue = ratio < 0.5 ? 190 : 330;

          return (
            <div 
              key={i}
              className="w-full rounded-t-sm transition-all duration-300 ease-out"
              style={{
                height: `${Math.max(height, 2)}%`,
                backgroundColor: `hsl(${finalHue}, ${sat}%, ${light}%)`,
                opacity: 0.9
              }}
            />
          );
        })}
      </div>
      <div className="flex justify-between text-[9px] uppercase tracking-widest text-white/50 px-2 font-mono">
        <span>Tribe A</span>
        <span>Centrists</span>
        <span>Tribe B</span>
      </div>
    </div>
  );
};
