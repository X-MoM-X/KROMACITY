import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    // Start fade out after 2 seconds
    const timer = setTimeout(() => {
      setIsFading(true);
    }, 2000);

    // Complete after fade animation (2s + 500ms)
    const completeTimer = setTimeout(() => {
      onComplete();
    }, 2500);

    return () => {
      clearTimeout(timer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div 
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-brand transition-opacity duration-500 ${isFading ? 'opacity-0' : 'opacity-100'}`}
    >
      <div className="flex flex-col items-center animate-in zoom-in-50 duration-700 fade-in">
        {/* CSS approximation of the Color Wheel Logo */}
        <div className="relative w-40 h-40 mb-6 rounded-full overflow-hidden shadow-2xl border-4 border-black">
          <div className="absolute inset-0 bg-[conic-gradient(#ff0000_0deg_30deg,#ffa500_30deg_60deg,#ffff00_60deg_90deg,#008000_90deg_120deg,#0000ff_120deg_150deg,#4b0082_150deg_180deg,#ee82ee_180deg_210deg,#ff0000_210deg_360deg)] opacity-90" />
          {/* Inner circles to create the wheel effect */}
          <div className="absolute inset-4 rounded-full border-2 border-white/30" />
          <div className="absolute inset-10 rounded-full border-2 border-white/30" />
          <div className="absolute inset-[3.5rem] bg-white rounded-full flex items-center justify-center shadow-inner">
             <div className="w-2 h-2 bg-black rounded-full" />
          </div>
          
          {/* Grid lines */}
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="w-full h-0.5 bg-white/20 rotate-0" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="w-full h-0.5 bg-white/20 rotate-45" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="w-full h-0.5 bg-white/20 rotate-90" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="w-full h-0.5 bg-white/20 rotate-[135deg]" />
          </div>
        </div>

        {/* Title Text */}
        <h1 className="text-5xl font-black tracking-tighter text-black uppercase drop-shadow-sm" style={{ fontFamily: 'serif' }}>
          Kromaticity
        </h1>
      </div>
    </div>
  );
};