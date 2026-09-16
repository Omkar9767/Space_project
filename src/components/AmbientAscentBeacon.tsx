import React, { useState, useEffect, useRef } from 'react';
import { LaunchItem, FloatingTrackerSettings } from '../types';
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
  Radio,
  Sliders,
  ChevronUp,
} from 'lucide-react';
import { soundEffects } from '../services/soundEffects';

interface AmbientAscentBeaconProps {
  launch: LaunchItem;
  allLaunches: LaunchItem[];
  settings: FloatingTrackerSettings;
  onUpdateSettings: (newSettings: Partial<FloatingTrackerSettings>) => void;
  onSelectLaunch: (launch: LaunchItem) => void;
  onOpenSelectorModal: () => void;
}

export const AmbientAscentBeacon: React.FC<AmbientAscentBeaconProps> = ({
  launch,
  allLaunches,
  settings,
  onUpdateSettings,
  onSelectLaunch,
  onOpenSelectorModal,
}) => {
  if (!settings.enabled) {
    return null;
  }

  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(settings.playbackSpeed || 1);
  const [nowTimestamp, setNowTimestamp] = useState<number>(Date.now());
  const [isPiPActive, setIsPiPActive] = useState<boolean>(false);
  const [pipSupported, setPipSupported] = useState<boolean>(false);

  // Hidden canvas and video for native OS Picture-in-Picture stream (floats across other phone apps)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const offscreenRocketRef = useRef<SVGSVGElement | null>(null);

  // Tracked mission parameters
  const isSimulation = Boolean(settings.isSimulation);

  // Check real-time if any launch is genuinely in powered ascent right now
  const isRealLaunchInFlight = allLaunches.some((l) => {
    const netTime = new Date(l.net).getTime();
    const diffMs = nowTimestamp - netTime;
    const diffMinutes = diffMs / (60 * 1000);
    const isExplicit =
      l.status.code === 'ACTIVE' ||
      l.status.name?.toLowerCase().includes('in flight') ||
      l.status.name?.toLowerCase().includes('ongoing');
    return isExplicit || (diffMinutes >= 0 && diffMinutes <= 15 && l.status.code !== 'SCRUB' && l.status.code !== 'HOLD');
  });

  const isFlightActive = isSimulation || isRealLaunchInFlight;

  const rocketDisplayName = settings.trackedRocketName || launch.rocket.name || 'Falcon 9';
  const missionDisplayName = settings.trackedMissionName || launch.mission.name || 'Orbital Mission';
  const initialProgress = isFlightActive ? (settings.initialProgressPercent ?? 0) : 0;

  // Base mission start timestamp:
  // If user selected an ongoing launch at e.g. 50%, elapsed seconds should be 50% of 600s = 300s
  const missionStartMs = useRef<number>(
    settings.missionStartTimeMs || (Date.now() - (initialProgress / 100) * 600 * 1000)
  );

  // When settings change or another launch is picked, reset baseline
  useEffect(() => {
    const startProgress = isFlightActive ? (settings.initialProgressPercent ?? 0) : 0;
    missionStartMs.current = settings.missionStartTimeMs || (Date.now() - (startProgress / 100) * 600 * 1000);
  }, [settings.trackedLaunchId, settings.initialProgressPercent, settings.missionStartTimeMs, isFlightActive]);

  // Real-time clock ticker: updates every 1 second (or faster if playbackSpeed > 1)
  useEffect(() => {
    if (isPaused || !isFlightActive) return;

    const interval = setInterval(() => {
      setNowTimestamp((prev) => prev + (playbackSpeed > 1 ? playbackSpeed * 1000 : 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused, playbackSpeed, isFlightActive]);

  // Total standard flight time to orbit = 600 seconds (10 minutes)
  const TOTAL_FLIGHT_DURATION_SEC = 600;

  // Elapsed flight seconds in real-time
  const elapsedSec = isFlightActive ? Math.max(0, (nowTimestamp - missionStartMs.current) / 1000) : 0;

  // Progress percentage (0% to 100%)
  const rawProgressPercent = isFlightActive ? Math.min(100, (elapsedSec / TOTAL_FLIGHT_DURATION_SEC) * 100) : 0;
  const progressPercent = Math.max(0, Math.min(100, Math.round(rawProgressPercent * 10) / 10));

  // Flight telemetry calculations (altitude, velocity, phase)
  const altitudeKm =
    progressPercent <= 0
      ? 0
      : Math.round(((progressPercent / 100) ** 1.8 * 215) * 10) / 10;
  const speedKmh =
    progressPercent <= 0 ? 0 : Math.round((progressPercent / 100) * 27800);

  // Format mission elapsed time (T+MM:SS)
  const formatMET = (totalSec: number): string => {
    if (!isFlightActive) return 'T-00:00 (PAD)';
    const mins = Math.floor(totalSec / 60);
    const secs = Math.floor(totalSec % 60);
    return `T+${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Flight phase label based on progress
  const getFlightPhase = (pct: number): string => {
    if (!isFlightActive) return 'PAD STANDBY (NO ACTIVE FLIGHT)';
    if (pct <= 0) return 'READY ON PAD';
    if (pct < 20) return 'LIFTOFF & TRANSONIC ASCENT';
    if (pct < 35) return 'MAX-Q (MAX DYNAMIC PRESSURE)';
    if (pct < 55) return 'STAGE SEPARATION & STAGE 2 IGNITION';
    if (pct < 75) return 'VACUUM SECOND STAGE ACCELERATION';
    if (pct < 95) return 'TERMINAL ORBITAL INSERTION';
    return 'ORBIT ACHIEVED (SECO)';
  };

  // Check Picture-in-Picture capability
  useEffect(() => {
    if (typeof document !== 'undefined' && 'pictureInPictureEnabled' in document) {
      setPipSupported(true);
    }
  }, []);

  // Render to canvas for native Picture-in-Picture stream (floats over phone screen outside browser)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Stars
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(25, 40, 1.5, 1.5);
    ctx.fillRect(160, 90, 2, 2);
    ctx.fillRect(40, 220, 1.5, 1.5);
    ctx.fillRect(170, 310, 1.5, 1.5);

    // Ascent guide rail
    ctx.strokeStyle = 'rgba(14, 116, 144, 0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, canvas.height - 20);
    ctx.lineTo(canvas.width / 2, 20);
    ctx.stroke();
    ctx.setLineDash([]);

    // Vertical Y position
    const startY = canvas.height - 85;
    const endY = 30;
    const rocketY = startY - (progressPercent / 100) * (startY - endY);

    // Draw rocket
    if (offscreenRocketRef.current) {
      try {
        const svgXml = new XMLSerializer().serializeToString(offscreenRocketRef.current);
        const img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgXml);
        img.onload = () => {
          const rocketW = 44;
          const rocketH = 78;
          ctx.drawImage(img, (canvas.width - rocketW) / 2, rocketY, rocketW, rocketH);

          // Rocket name label underneath
          ctx.fillStyle = 'rgba(6, 182, 212, 0.95)';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(rocketDisplayName, canvas.width / 2, rocketY + rocketH + 12);
          ctx.fillText(`${progressPercent.toFixed(0)}% • ${altitudeKm.toFixed(1)} km`, canvas.width / 2, rocketY + rocketH + 24);
        };
      } catch (e) {
        ctx.fillStyle = '#22d3ee';
        ctx.fillText(rocketDisplayName, canvas.width / 2, rocketY + 20);
      }
    }
  }, [progressPercent, settings.rocketIcon, altitudeKm, rocketDisplayName]);

  // Handle native Picture-in-Picture window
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

          video.addEventListener(
            'leavepictureinpicture',
            () => {
              setIsPiPActive(false);
            },
            { once: true }
          );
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
        <div className="opacity-0 pointer-events-none">
          <svg ref={offscreenRocketRef}>
            <RocketIcon
              styleType={settings.rocketIcon}
              size={44}
              showFlame={settings.flameEffect && progressPercent > 0}
            />
          </svg>
        </div>
      </div>

      {/* Real-Time Ascent Vertical Guide Track with Milestone Indicators */}
      <div
        className={`fixed inset-y-14 z-30 pointer-events-none transition-all duration-300 hidden md:flex flex-col justify-between items-center ${
          isRightSide ? 'right-12' : 'left-12'
        }`}
      >
        <div className="h-full w-0.5 bg-gradient-to-t from-cyan-500/20 via-cyan-400/40 to-emerald-400/60 relative">
          {/* Milestone markers & labels along ascent trajectory */}
          <div className="absolute top-0 -left-1 flex items-center space-x-1.5">
            <div className="w-3 h-0.5 bg-emerald-400" />
            <span className="text-[8px] font-mono-telemetry text-emerald-400/80 uppercase font-bold tracking-wider whitespace-nowrap">
              100% ORBIT
            </span>
          </div>

          <div className="absolute top-1/2 -left-1 flex items-center space-x-1.5">
            <div className="w-3 h-0.5 bg-cyan-400" />
            <span className="text-[8px] font-mono-telemetry text-cyan-400/80 uppercase font-bold tracking-wider whitespace-nowrap">
              50% MID-ASCENT
            </span>
          </div>

          <div className="absolute bottom-0 -left-1 flex items-center space-x-1.5">
            <div className="w-3 h-0.5 bg-cyan-500" />
            <span className="text-[8px] font-mono-telemetry text-cyan-500/80 uppercase font-bold tracking-wider whitespace-nowrap">
              0% PAD
            </span>
          </div>
        </div>
      </div>

      {/* REAL-TIME ASCENT ROCKET ICON & LABELS (ASCENDS VERTICALLY PROPORTIONAL TO FLIGHT PROGRESS) */}
      <div
        id="floating-phone-rocket"
        className={`fixed z-40 transition-all duration-1000 ease-linear select-none animate-in fade-in zoom-in-75 ${
          isRightSide ? 'right-2.5 sm:right-5' : 'left-2.5 sm:left-5'
        }`}
        style={{
          // User requirement:
          // If launch progressed 50%, icon is positioned at exactly 50% of screen height
          bottom: `calc(16px + ${(progressPercent / 100)} * (100vh - 140px))`,
        }}
      >
        {/* Rocket Icon + Name Label beneath */}
        <div className="relative group flex flex-col items-center">
          {/* Real-Time Altitude & Speed HUD Pill above the rocket */}
          <div
            className={`whitespace-nowrap px-2 py-0.5 rounded text-[10px] font-mono-telemetry font-bold tracking-tight bg-[#040711]/95 border border-cyan-500/50 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.4)] pointer-events-none transition-opacity mb-1 ${
              progressPercent > 0 || isMenuOpen ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'
            }`}
          >
            {!isFlightActive ? (
              <span className="text-slate-400">PAD STANDBY • 0%</span>
            ) : progressPercent >= 100 ? (
              <span className="text-emerald-400 font-extrabold">ORBIT ACHIEVED</span>
            ) : (
              <span>{altitudeKm.toFixed(1)} km • {formatMET(elapsedSec)}</span>
            )}
          </div>

          {/* Clickable Rocket Icon */}
          <button
            id="rocket-tap-button"
            onClick={() => {
              soundEffects.playTelemetryPing();
              setIsMenuOpen(!isMenuOpen);
            }}
            title="Click to inspect real-time ascent, view status, or test ascent demo"
            className="focus:outline-none transition-transform active:scale-90 hover:scale-110 cursor-pointer p-1 relative flex items-center justify-center"
          >
            <RocketIcon
              styleType={settings.rocketIcon}
              size={46}
              showFlame={settings.flameEffect && isFlightActive && progressPercent > 0 && progressPercent < 100}
            />

            {/* Glowing ascent telemetry aura */}
            <div className="absolute inset-0 rounded-full bg-cyan-400/10 blur-sm pointer-events-none animate-pulse" />
          </button>

          {/* CRITICAL USER REQUIREMENT: "written should be the rockets name" DIRECTLY DOWN THAT ICON */}
          <div
            onClick={() => {
              soundEffects.playTelemetryPing();
              setIsMenuOpen(!isMenuOpen);
            }}
            className="mt-1 px-2.5 py-0.5 rounded-lg bg-[#040814]/95 border border-cyan-500/60 shadow-[0_0_12px_rgba(6,182,212,0.35)] flex flex-col items-center cursor-pointer hover:border-cyan-400 transition-colors"
          >
            {/* Rocket Name */}
            <span className="text-[11px] font-mono-telemetry font-bold text-white tracking-wide leading-tight">
              {rocketDisplayName}
            </span>
            {/* Progress % Pill */}
            <span className={`text-[9px] font-mono-telemetry font-semibold leading-tight ${
              !isFlightActive ? 'text-slate-400' : isSimulation ? 'text-amber-300' : 'text-cyan-300'
            }`}>
              {!isFlightActive
                ? 'STANDBY'
                : isSimulation
                ? `${progressPercent.toFixed(0)}% [DEMO]`
                : `${progressPercent.toFixed(0)}% ASCENT`}
            </span>
          </div>
        </div>

        {/* COMPACT REAL-TIME ASCENT TELEMETRY & FLIGHT CONTROLS POPOVER */}
        {isMenuOpen && (
          <div
            className={`absolute bottom-24 z-50 w-72 sm:w-80 rounded-2xl border border-cyan-500/50 bg-[#050914]/95 backdrop-blur-xl shadow-[0_0_40px_rgba(6,182,212,0.35)] p-3.5 font-mono-telemetry text-xs text-slate-200 ${
              isRightSide ? 'right-0 origin-bottom-right' : 'left-0 origin-bottom-left'
            } animate-in fade-in zoom-in-95 duration-200`}
          >
            {/* Popover Header */}
            <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-800">
              <div className="flex items-center space-x-1.5">
                <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span className="font-display-telemetry font-bold text-slate-100 uppercase tracking-wider text-[11px]">
                  {isFlightActive ? 'LIVE ASCENT TELEMETRY' : 'REAL-TIME LAUNCH STATUS'}
                </span>
              </div>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Current Flight Status Card */}
            <div className="p-2.5 rounded-xl bg-[#030610] border border-cyan-500/30 space-y-1.5 mb-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-xs">{rocketDisplayName}</span>
                <span className="text-[10px] text-cyan-300 font-bold px-1.5 py-0.2 rounded bg-cyan-950 border border-cyan-500/40">
                  {formatMET(elapsedSec)}
                </span>
              </div>
              <div className="text-[11px] text-slate-300 font-sans truncate">
                {missionDisplayName}
              </div>
              <div className={`text-[10px] font-semibold flex items-center space-x-1 ${
                isFlightActive ? 'text-emerald-400' : 'text-slate-400'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${
                  isFlightActive ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'
                }`} />
                <span>{getFlightPhase(progressPercent)}</span>
              </div>

              {/* Progress Bar */}
              <div className="pt-1">
                <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                  <span>SCREEN VERTICAL HEIGHT:</span>
                  <span className="text-cyan-300 font-bold">{progressPercent.toFixed(1)}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 via-sky-400 to-emerald-400 transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* INSPECT LAUNCH STATUS / SELECT ONGOING LAUNCH BUTTON */}
            <button
              onClick={() => {
                soundEffects.playTelemetryPing();
                setIsMenuOpen(false);
                onOpenSelectorModal();
              }}
              className="w-full mb-2.5 py-2 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs flex items-center justify-center space-x-1.5 shadow-[0_0_12px_rgba(6,182,212,0.3)] transition-colors uppercase"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{isFlightActive ? 'SWITCH ONGOING LAUNCH' : 'INSPECT REAL-TIME TELEMETRY'}</span>
            </button>

            {/* Float over other apps (Picture-in-Picture) Button */}
            {pipSupported && (
              <button
                onClick={() => {
                  handleTogglePiP();
                  setIsMenuOpen(false);
                }}
                className={`w-full mb-2.5 flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-bold transition-all ${
                  isPiPActive
                    ? 'border-cyan-400 bg-cyan-950/70 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                    : 'border-slate-800 bg-[#070c18] text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300'
                }`}
                title="Floats the rocket icon over all other phone apps so you don't have to stay on the website"
              >
                <div className="flex items-center space-x-2 text-left">
                  <ExternalLink className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <div>
                    <div className="text-[10px] font-bold">FLOAT OVER OTHER PHONE APPS</div>
                    <div className="text-[9px] text-slate-400 font-normal">
                      Leaves rocket on screen outside browser
                    </div>
                  </div>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-300">
                  {isPiPActive ? 'ACTIVE' : 'POP OUT'}
                </span>
              </button>
            )}

            {/* Playback Controls (Pause, Real-Time 1x, Fast-Forward 5x, Reset to Pad) */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => setIsPaused(!isPaused)}
                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
                  title={isPaused ? 'Resume real-time ascent' : 'Pause real-time ascent'}
                >
                  {isPaused ? <Play className="w-3 h-3 text-cyan-400" /> : <Pause className="w-3 h-3 text-amber-400" />}
                </button>

                <button
                  onClick={() => {
                    const nextSpeed = playbackSpeed === 1 ? 5 : playbackSpeed === 5 ? 10 : 1;
                    setPlaybackSpeed(nextSpeed);
                  }}
                  className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-[10px]"
                  title="Toggle playback speed"
                >
                  {playbackSpeed}x SPEED
                </button>

                <button
                  onClick={() => {
                    soundEffects.playTelemetryPing();
                    missionStartMs.current = Date.now();
                    setNowTimestamp(Date.now());
                  }}
                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
                  title="Reset ascent back to launchpad (0%)"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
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
                <span>{isRightSide ? 'RIGHT' : 'LEFT'}</span>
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
                CLOSE ROCKET
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
