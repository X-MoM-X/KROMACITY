import React, { useState } from 'react';
import { CameraColorPicker } from './components/CameraColorPicker';
import { MoodSelector } from './components/MoodSelector';
import { PaletteDisplay } from './components/PaletteDisplay';
import { SplashScreen } from './components/SplashScreen';
import { ColorData, Mood } from './types';
import { generateMoodPalette } from './services/geminiService';

type AppState = 'SPLASH' | 'CAMERA' | 'MOOD_SELECT' | 'RESULT';

const App: React.FC = () => {
  const [view, setView] = useState<AppState>('SPLASH');
  const [lockedColor, setLockedColor] = useState<ColorData | null>(null);
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [palette, setPalette] = useState<string[]>([]);
  const [reasoning, setReasoning] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  const handleColorLocked = (color: ColorData) => {
    setLockedColor(color);
    setView('MOOD_SELECT');
  };

  const handleMoodSelected = async (mood: Mood) => {
    if (!lockedColor) return;
    
    setSelectedMood(mood);
    setLoading(true);

    try {
      const result = await generateMoodPalette(lockedColor.hex, mood);
      setPalette(result.colors);
      setReasoning(result.reasoning);
      setView('RESULT');
    } catch (error) {
      console.error("Failed to generate palette", error);
      // Even on error, we might want to show something or handle alert
      // The service already handles fallback, so we should receive data
    } finally {
      setLoading(false);
    }
  };

  const resetApp = () => {
    setLockedColor(null);
    setSelectedMood(null);
    setPalette([]);
    setReasoning(undefined);
    setView('CAMERA');
  };

  const cancelLock = () => {
    setLockedColor(null);
    setView('CAMERA');
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-black text-white font-sans">
      {view === 'SPLASH' && (
        <SplashScreen onComplete={() => setView('CAMERA')} />
      )}

      {view === 'CAMERA' && (
        <CameraColorPicker onColorLocked={handleColorLocked} />
      )}

      {view === 'MOOD_SELECT' && lockedColor && (
        <MoodSelector 
          baseColor={lockedColor} 
          onMoodSelected={handleMoodSelected} 
          onCancel={cancelLock}
          isLoading={loading}
        />
      )}

      {view === 'RESULT' && lockedColor && selectedMood && (
        <PaletteDisplay 
          baseColor={lockedColor}
          mood={selectedMood}
          palette={palette}
          reasoning={reasoning}
          onReset={resetApp}
        />
      )}
    </div>
  );
};

export default App;