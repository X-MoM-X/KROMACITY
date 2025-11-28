import React from 'react';
import { ColorData, Mood } from '../types';
import { Zap, Moon, Smile, Frown, X } from 'lucide-react';
import { getContrastColor } from '../utils/colorUtils';

interface MoodSelectorProps {
  baseColor: ColorData;
  onMoodSelected: (mood: Mood) => void;
  onCancel: () => void;
  isLoading: boolean;
}

const moods = [
  { type: Mood.ENERGETIC, icon: Zap, color: 'bg-yellow-400', desc: 'Vibrant & Bold' },
  { type: Mood.TIRED, icon: Moon, color: 'bg-indigo-400', desc: 'Calm & Muted' },
  { type: Mood.SILLY, icon: Smile, color: 'bg-pink-400', desc: 'Fun & Playful' },
  { type: Mood.SAD, icon: Frown, color: 'bg-blue-400', desc: 'Somber & Deep' },
];

export const MoodSelector: React.FC<MoodSelectorProps> = ({ baseColor, onMoodSelected, onCancel, isLoading }) => {
  const contrast = getContrastColor(baseColor.hex);

  return (
    <div className="flex flex-col h-full bg-zinc-900 animate-in fade-in zoom-in-95 duration-300">
      {/* Header */}
      <div 
        className="p-8 pb-10 rounded-b-[2.5rem] shadow-2xl relative transition-all duration-500"
        style={{ backgroundColor: baseColor.hex }}
      >
        <button 
          onClick={onCancel}
          disabled={isLoading}
          className={`absolute top-6 right-6 p-2 rounded-full bg-black/10 hover:bg-black/20 text-${contrast} transition`}
        >
          <X className="w-6 h-6" />
        </button>

        <div className={`text-${contrast} flex flex-col items-center text-center mt-4`}>
           <div className="text-sm font-bold opacity-60 uppercase tracking-widest mb-1">Color Locked</div>
           <h1 className="text-4xl font-mono font-black tracking-tighter mb-2">{baseColor.hex}</h1>
           <p className="text-sm opacity-80 font-medium">
             RGB({baseColor.rgb.r}, {baseColor.rgb.g}, {baseColor.rgb.b})
           </p>
        </div>
      </div>

      {/* Mood Options */}
      <div className="flex-1 flex flex-col p-6 items-center justify-center">
         <h2 className="text-2xl font-bold text-white mb-6">How does it feel?</h2>
         
         <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            {moods.map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.type}
                  onClick={() => onMoodSelected(m.type)}
                  disabled={isLoading}
                  className={`
                    relative group flex flex-col items-center justify-center p-6 rounded-2xl 
                    bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-600 
                    border border-zinc-700 hover:border-zinc-500
                    transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none
                  `}
                >
                  <div className={`
                    w-12 h-12 rounded-full mb-3 flex items-center justify-center
                    bg-gradient-to-br from-white/10 to-transparent
                    group-hover:scale-110 transition-transform duration-300
                  `}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-white font-bold text-lg">{m.type}</span>
                  <span className="text-zinc-400 text-xs mt-1">{m.desc}</span>
                </button>
              );
            })}
         </div>

         {isLoading && (
           <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
             <div className="w-12 h-12 border-4 border-white/20 border-t-brand rounded-full animate-spin mb-4" />
             <p className="text-white font-medium animate-pulse">Designing palette...</p>
           </div>
         )}
      </div>
    </div>
  );
};
