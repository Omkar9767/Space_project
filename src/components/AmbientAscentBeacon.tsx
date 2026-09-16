import React, { useState, useEffect, useRef } from 'react';
import { LaunchItem, RocketIconStyle, FloatingTrackerSettings } from '../types';
import { RocketIcon, ROCKET_STYLES_METADATA } from './RocketIcons';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  ExternalLink,
  MoveHorizontal,
  Flame,
} from 'lucide-react';
import { soundEffects } from '../services/soundEffects';

interface AmbientAscentBeaconProps {
  launch: LaunchItem;
  allLaunches: LaunchItem[];
  settings: FloatingTrackerSettings;
  onUpdateSettings: (newSettings: Partial<FloatingTrackerSettings>) => void;
  onSelectLaunch: (launch: LaunchItem) => void;
}

export const AmbientAscentBeacon: React.FC<AmbientAscentBeaconProps> = ({
  launch,
  allLaunches,
  settings,
  onUpdateSettings,
  onSelectLaunch,
}) => {
  // If user turned the floating rocket OFF, render nothing
  if (!settings.enabled) {
    return null;
  }

  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [simElapsedSec, setSimElapsedSec] = useState<number>(0);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [isPiPActive, setIsPiPActive] = useState<boolean>(false);
  const [pipSupported, setPipSupported] = useState<boolean>(false);

  // Hidden canvas and video for native OS Picture-in-Picture stream
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const offscreenRocketRef = useRef<SVGSVGElement | null>(null);

  // Determine ascent progress across the whole phone screen (0% at bottom pad to 100% at top orbit)
  const calculateProgress = () => {
    if (isSimulating) {
      // 0 to 600s simulated flight
      return Math.min(100, Math.max(0, (simElapsedSec / 600) * 100));
    }

    const now = Date.now();
    const netTime = new Date(launch.net).getTime();
    const diffSec = (now - netTime) / 1000;

    if (diffSec > 0 && diffSec <= 900) {
      // Mission is currently in real flight!
      return Math.min(100, (diffSec / 600) * 100);
    }

    if (diffSec > 900) {
      // Mission has completed orbital insertion
      return 100;
    }

    // Counting down on the pad
    return 0;
  };

  const progressPercent = calculateProgress();

  // Metrics (altitude & speed)
  const altitudeKm = progressPercent <= 0 ? 0 : Math.round(((progressPercent / 100) ** 1.8 * 215) * 10) / 10;
  const speedKmh = progressPercent <= 0 ? 0 : Math.round((progressPercent / 100) * 27500);

  // Simulation timer loop
  useEffect(() => {
    let timer: number;
    if (isSimulating) {
      timer = window.setInterval(() => {
        setSimElapsedSec((prev) => {
          if (prev >= 600) {
            setIsSimulating(false);
            soundEffects.playAlert('success');
            return 600;
          }
          return prev + 3; // Smooth progression
        });
      }, 100);
    }
    return () => clearInterval(timer);
  }, [isSimulating]);

  // Check Picture-in-Picture capability
  useEffect(() => {
    if (typeof document !== 'undefined' && 'pictureInPictureEnabled' in document) {
      setPipSupported(true);
    }
  }, []);

  // Render to canvas for native Picture-in-Picture stream (floats over other phone apps)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Deep space background with subtle starry depth
    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Star specks
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(25, 40, 1.5, 1.5);
    ctx.fillRect(160, 90, 2, 2);
    ctx.fillRect(40, 220, 1.5, 1.5);
    ctx.fillRect(170, 310, 1.5, 1.5);
    ctx.fillRect(90, 150, 1, 1);

    // Faint vertical altitude guide rail
    ctx.strokeStyle = 'rgba(14, 116, 144, 0.4)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, canvas.height - 20);
    ctx.lineTo(canvas.width / 2, 20);
    ctx.stroke();
    ctx.setLineDash([]);

    // Calculate vertical Y position: from canvas.height - 70 up to 30
    const startY = canvas.height - 80;
    const endY = 25;
    const rocketY = startY - (progressPercent / 100) * (startY - endY);

    // Render pure rocket icon from SVG to canvas
    if (offscreenRocketRef.current) {
      try {
        const svgXml = new XMLSerializer().serializeToString(offscreenRocketRef.current);
        const img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgXml);
        img.onload = () => {
          // Draw rocket centered on track
          const rocketW = 44;
          const rocketH = 78;
          ctx.drawImage(img, (canvas.width - rocketW) / 2, rocketY, rocketW, rocketH);

          // Altitude readout pill
          ctx.fillStyle = 'rgba(6, 182, 212, 0.9)';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${altitudeKm.toFixed(1)} km`, canvas.width / 2, Math.max(16, rocketY - 6));
        };
      } catch (e) {
        // Fallback simple draw
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, rocketY);
        ctx.lineTo(canvas.width / 2 + 10, rocketY + 28);
        ctx.lineTo(canvas.width / 2 - 10, rocketY + 28);
        ctx.closePath();
        ctx.fill();
      }
    }
  }, [progressPercent, settings.rocketIcon, altitudeKm]);

  // Handle native Picture-in-Picture window (floats outside browser over all phone apps)
  const handleTogglePiP = async () => {
    soundEffects.playQuindar(true);
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setIsPiPActive(false);
      } else {
        const canvas = canvasRef.current;
        const video = videoRef.current;
        if (canvas && video) {
          if (!video.srcObject) {
            const stream = (canvas as any).captureStream(30);
            video.srcObject = stream;
            await video.play();
          }
          await video.requestPictureInPicture();
          setIsPiPActive(true);

          video.addEventListener('leavepictureinpicture', () => {
            setIsPiPActive(false);
          }, { once: true });
        }
      }
    } catch (err) {
      console.warn('Picture-in-Picture could not be started:', err);
    }
  };

  const isRightSide = settings.horizontalSide !== 'left';

  return (
    <>
      {/* Hidden offscreen canvas & video for Picture-in-Picture stream (floats across other apps) */}
      <div className="hidden" aria-hidden="true">
        <canvas ref={canvasRef} width={200} height={360} />
        <video ref={videoRef} muted playsInline autoPlay width={200} height={360} />
        {/* Hidden reference SVG to serialize exact rocket style for PiP */}
        <div className="opacity-0 pointer-events-none">
          <svg ref={offscreenRocketRef}>
            <RocketIcon
              styleType={settings.rocketIcon}
              size={44}
              showFlame={settings.flameEffect && (progressPercent > 0 || isSimulating)}
            />
          </svg>
        </div>
      </div>

      {/* Faint vertical ascent line across the full phone screen */}
      <div
        className={`fixed inset-y-8 z-30 pointer-events-none transition-all duration-300 ${
          isRightSide ? 'right-6 sm:right-8' : 'left-6 sm:left-8'
        }`}
      >
        <div className="h-full w-px bg-gradient-to-t from-cyan-500/20 via-cyan-400/40 to-cyan-300/60" />
      </div>

      {/* STANDALONE FLOATING ROCKET ICON (ASCENDS THE WHOLE PHONE SCREEN) */}
      <div
        id="floating-phone-rocket"
        className={`fixed z-40 transition-all duration-500 ease-out select-none ${
          isRightSide ? 'right-3 sm:right-5' : 'left-3 sm:left-5'
        }`}
        style={{
          // Physical vertical position across the whole phone screen (from bottom 16px to top 100vh - 100px)
          bottom: `calc(16px + ${(progressPercent / 100)} * (100vh - 120px))`,
        }}
      >
        {/* The Rocket Icon: Standalone, zero cards, tap to open options */}
        <div className="relative group flex flex-col items-center">
          {/* Subtle altitude badge on hover or tap */}
          <div
            className={`absolute -top-6 whitespace-nowrap px-1.5 py-0.5 rounded text-[10px] font-mono-telemetry font-bold tracking-tight bg-[#040711]/90 border border-cyan-500/50 text-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.4)] pointer-events-none transition-opacity ${
              progressPercent > 0 || isMenuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            {altitudeKm.toFixed(1)} km
          </div>

          {/* Clickable Rocket Icon */}
          <button
            id="rocket-tap-button"
            onClick={() => {
              soundEffects.playTelemetryPing();
              setIsMenuOpen(!isMenuOpen);
            }}
            title="Tap rocket icon to choose styles, float over other phone apps, or simulate ascent"
            className="focus:outline-none transition-transform active:scale-90 hover:scale-110 cursor-pointer p-1"
          >
            <RocketIcon
              styleType={settings.rocketIcon}
              size={42}
              showFlame={settings.flameEffect && (progressPercent > 0 || isSimulating)}
            />
          </button>

          {/* Quick status dot */}
          <span
            className={`w-1.5 h-1.5 rounded-full mt-1 ${
              progressPercent >= 100
                ? 'bg-cyan-400 shadow-[0_0_6px_#22d3ee]'
                : progressPercent > 0
                ? 'bg-emerald-400 animate-ping'
                : 'bg-amber-400'
            }`}
          />
        </div>

        {/* COMPACT FLOATING CONTROLS POPOVER (OPENS ON TAP) */}
        {isMenuOpen && (
          <div
            className={`absolute bottom-16 z-50 w-72 sm:w-80 rounded-2xl border border-cyan-500/50 bg-[#050914]/95 backdrop-blur-xl shadow-[0_0_35px_rgba(6,182,212,0.3)] p-3 font-mono-telemetry text-xs text-slate-200 ${
              isRightSide ? 'right-0 origin-bottom-right' : 'left-0 origin-bottom-left'
            } animate-in fade-in zoom-in-95 duration-200`}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
              <div className="flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-display-telemetry font-bold text-slate-100 uppercase tracking-wider text-[11px]">
                  ROCKET ICON SETTINGS
                </span>
              </div>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Float over other apps (Picture-in-Picture) Button */}
            {pipSupported && (
              <button
                onClick={() => {
                  handleTogglePiP();
                  setIsMenuOpen(false);
                }}
                className={`w-full mb-3 flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-bold transition-all ${
                  isPiPActive
                    ? 'border-cyan-400 bg-cyan-950/70 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                    : 'border-cyan-500/40 bg-gradient-to-r from-cyan-950/60 to-slate-900 text-cyan-300 hover:border-cyan-400'
                }`}
                title="Floats the rocket icon over all other phone apps (WhatsApp, Home screen, etc.)"
              >
                <div className="flex items-center space-x-2 text-left">
                  <ExternalLink className="w-4 h-4 text-cyan-400 shrink-0" />
                  <div>
                    <div className="text-[11px] font-bold">FLOAT OVER OTHER PHONE APPS</div>
                    <div className="text-[9px] text-slate-400 font-normal">
                      Picture-in-Picture keeps rocket on screen everywhere
                    </div>
                  </div>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-900/60 text-cyan-200">
                  {isPiPActive ? 'ACTIVE' : 'ENABLE'}
                </span>
              </button>
            )}

            {/* Creative Rocket Styles Selection */}
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">
                  CHOOSE ROCKET STYLE ({ROCKET_STYLES_METADATA.length})
                </span>
                <span className="text-[9px] text-slate-400">TAP TO SWITCH</span>
              </div>

              <div className="grid grid-cols-5 gap-1 max-h-44 overflow-y-auto pr-1">
                {ROCKET_STYLES_METADATA.map((style) => {
                  const isSelected = settings.rocketIcon === style.id;
                  return (
                    <button
                      key={style.id}
                      onClick={() => {
                        soundEffects.playTelemetryPing();
                        onUpdateSettings({ rocketIcon: style.id });
                      }}
                      className={`p-1 rounded-xl border flex flex-col items-center justify-center transition-all ${
                        isSelected
                          ? 'border-cyan-400 bg-cyan-950/60 shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                          : 'border-slate-800/80 bg-[#040711] hover:border-slate-700'
                      }`}
                      title={`${style.name} (${style.category})`}
                    >
                      <RocketIcon styleType={style.id} size={22} showFlame={true} />
                      <span className="text-[8px] text-slate-300 truncate w-full text-center mt-1">
                        {style.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Simulate Ascent Action */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <button
                  onClick={() => {
                    soundEffects.playQuindar(!isSimulating);
                    setIsSimulating(!isSimulating);
                  }}
                  className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-cyan-500 text-black hover:bg-cyan-400 font-bold text-[10px] uppercase transition-colors"
                >
                  {isSimulating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{isSimulating ? 'PAUSE' : 'SIMULATE ASCENT'}</span>
                </button>

                {simElapsedSec > 0 && (
                  <button
                    onClick={() => {
                      soundEffects.playTelemetryPing();
                      setIsSimulating(false);
                      setSimElapsedSec(0);
                    }}
                    className="p-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
                    title="Reset to pad"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Move Side (Left / Right) */}
              <button
                onClick={() => {
                  soundEffects.playTelemetryPing();
                  onUpdateSettings({ horizontalSide: isRightSide ? 'left' : 'right' });
                }}
                className="flex items-center space-x-1 px-2 py-1 rounded-lg border border-slate-800 bg-[#040711] text-slate-400 hover:text-slate-200 text-[10px]"
                title="Switch rocket between left or right side of phone screen"
              >
                <MoveHorizontal className="w-3 h-3 text-cyan-400" />
                <span>{isRightSide ? 'SIDE: RIGHT' : 'SIDE: LEFT'}</span>
              </button>
            </div>

            {/* Turn Off Option */}
            <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
              <span>{Math.round(progressPercent)}% ASCENDED</span>
              <button
                onClick={() => {
                  soundEffects.playTelemetryPing();
                  onUpdateSettings({ enabled: false });
                }}
                className="text-red-400 hover:underline"
              >
                TURN OFF ROCKET
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
