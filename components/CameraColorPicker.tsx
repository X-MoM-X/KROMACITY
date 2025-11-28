import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, Lock, RefreshCcw, AlertCircle } from 'lucide-react';
import { rgbToHex, getContrastColor, getRgbString } from '../utils/colorUtils';
import { ColorData } from '../types';

interface CameraColorPickerProps {
  onColorLocked: (color: ColorData) => void;
}

export const CameraColorPicker: React.FC<CameraColorPickerProps> = ({ onColorLocked }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentColor, setCurrentColor] = useState<ColorData>({ hex: '#000000', rgb: { r: 0, g: 0, b: 0 } });
  
  const handleStreamSuccess = (mediaStream: MediaStream) => {
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        // Ensure video plays even if autoPlay fails initially (browsers policies)
        videoRef.current.play().catch(e => console.error("Error playing video:", e));
      }
      setError(null);
  };

  // Initialize Camera
  const startCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError("Your browser does not support camera access.");
        return;
    }

    try {
      // First attempt: Ideal settings for mobile (back camera)
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      handleStreamSuccess(mediaStream);
    } catch (err) {
      console.warn("Primary camera request failed, attempting fallback...", err);
      
      try {
        // Second attempt: Minimal constraints (works better on desktops/laptops)
        const fallbackStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
        });
        handleStreamSuccess(fallbackStream);
      } catch (fallbackErr) {
          console.error("Camera access denied:", fallbackErr);
          setError("Could not access camera. Please allow camera permissions in your browser settings.");
      }
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      // Cleanup stream on unmount
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount

  // Sample Color Loop
  const sampleColor = useCallback(() => {
    if (videoRef.current && canvasRef.current && videoRef.current.readyState >= 2) { // HAVE_CURRENT_DATA or better
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });

      if (ctx) {
        // Set canvas dimensions to match video
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }

        // Draw current frame
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Get center pixel
        const centerX = Math.floor(canvas.width / 2);
        const centerY = Math.floor(canvas.height / 2);
        const pixelData = ctx.getImageData(centerX, centerY, 1, 1).data;

        const r = pixelData[0];
        const g = pixelData[1];
        const b = pixelData[2];
        
        const hex = rgbToHex(r, g, b);
        setCurrentColor({ hex, rgb: { r, g, b } });
      }
    }
    requestRef.current = requestAnimationFrame(sampleColor);
  }, []);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(sampleColor);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [sampleColor]);

  const handleLock = () => {
    onColorLocked(currentColor);
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-zinc-900 text-white">
        <AlertCircle className="w-16 h-16 text-brand mb-4" />
        <h2 className="text-xl font-bold mb-2">Camera Error</h2>
        <p className="text-gray-400 mb-6 max-w-xs">{error}</p>
        <button 
          onClick={() => { setError(null); startCamera(); }}
          className="px-6 py-3 bg-brand text-black rounded-full font-bold hover:opacity-90 transition active:scale-95"
        >
          Try Again
        </button>
      </div>
    );
  }

  const contrast = getContrastColor(currentColor.hex);

  return (
    <div className="relative w-full h-full bg-black overflow-hidden flex flex-col">
      {/* RGB Info (Top Center) */}
      <div className="absolute top-0 left-0 right-0 z-10 p-6 pt-12 pointer-events-none flex justify-center">
         <div className="bg-black/40 backdrop-blur-md border border-white/10 px-4 py-1.5 rounded-full text-white/90 font-mono text-xs sm:text-sm tracking-wide shadow-sm">
            RGB: {currentColor.rgb.r}, {currentColor.rgb.g}, {currentColor.rgb.b}
         </div>
      </div>

      {/* Video Feed */}
      <div className="flex-1 relative bg-black flex items-center justify-center">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Hidden Canvas for Sampling */}
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Center UI */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
             <div className="relative flex flex-col items-center">
                
                {/* Floating HEX Code - Above the reticle */}
                <div className="mb-8 animate-in fade-in zoom-in duration-200">
                   <div className="px-6 py-3 rounded-2xl bg-black/30 backdrop-blur-xl border border-white/20 shadow-2xl flex items-center gap-3">
                     <div className="w-4 h-4 rounded-full border border-white/50 shadow-sm" style={{ backgroundColor: currentColor.hex }} />
                     <h1 className="text-3xl sm:text-4xl font-mono font-black text-white tracking-wider drop-shadow-lg" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                       {currentColor.hex}
                     </h1>
                   </div>
                </div>

                {/* Reticle / Eye */}
                <div className={`w-16 h-16 rounded-full border-2 border-white/80 flex items-center justify-center shadow-[0_0_20px_rgba(0,0,0,0.3)] transition-all duration-100`}>
                   <div className="w-1.5 h-1.5 bg-white rounded-full shadow-sm" />
                </div>
                
             </div>
        </div>
      </div>

      {/* Footer / Lock Button Area */}
      <div className="absolute bottom-0 left-0 right-0 p-8 pb-12 bg-gradient-to-t from-black/90 via-black/50 to-transparent z-20 flex flex-col items-center">
         <p className="text-white/70 text-sm mb-6 font-medium drop-shadow-md text-center max-w-[200px]">
           Point at an object to find its color
         </p>
         
         <button
           onClick={handleLock}
           className="group relative flex items-center justify-center w-20 h-20 rounded-full bg-white transition-all active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:shadow-[0_0_40px_rgba(255,255,255,0.5)] border-4 border-transparent bg-clip-padding"
           style={{ 
             borderColor: currentColor.hex,
             backgroundColor: currentColor.hex 
           }}
         >
           <Lock className={`w-6 h-6 text-${contrast} opacity-50 group-hover:opacity-100 transition-opacity`} />
         </button>
      </div>
    </div>
  );
};