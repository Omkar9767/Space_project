import React, { useState, useEffect } from 'react';
import { LaunchItem } from '../types';
import {
  ExplodedSubsystem,
  getRocketVisualDossier,
} from '../data/rocketVisuals';
import {
  Layers,
  Sparkles,
  Zap,
  Shield,
  Gauge,
  Info,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  Play,
  Pause,
  Eye,
  Sliders,
  HelpCircle,
  Flame,
  Radio,
  ArrowRight,
} from 'lucide-react';
import { soundEffects } from '../services/soundEffects';

interface RocketExplodedViewProps {
  launch: LaunchItem;
}

export const RocketExplodedView: React.FC<RocketExplodedViewProps> = ({ launch }) => {
  // Get tailored visual and subsystem dossier for this launch's vehicle
  const dossier = getRocketVisualDossier(launch.rocket.name, launch.agency.name);

  // Explosion percentage: 0 = Stacked, 50 = Cutaway, 100 = Fully Exploded
  const [explosionProgress, setExplosionProgress] = useState<number>(55);
  const [selectedSubsystemId, setSelectedSubsystemId] = useState<string>('payload');
  const [isPlayingAnimation, setIsPlayingAnimation] = useState<boolean>(false);
  const [showExplainer, setShowExplainer] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'specs'>('overview');

  // Animation loop when play button is toggled
  useEffect(() => {
    if (!isPlayingAnimation) return;

    const interval = setInterval(() => {
      setExplosionProgress((prev) => {
        if (prev >= 100) return 0;
        return Math.min(100, prev + 2);
      });
    }, 45);

    return () => clearInterval(interval);
  }, [isPlayingAnimation]);

  const currentIndex = dossier.subsystems.findIndex((s) => s.id === selectedSubsystemId);
  const selectedSubsystem: ExplodedSubsystem =
    dossier.subsystems[currentIndex >= 0 ? currentIndex : 1] || dossier.subsystems[0];

  // Normalized explosion multiplier (0 to 1)
  const p = explosionProgress / 100;

  // Offsets for stages based on explosion percentage
  // Fairing splits horizontally to reveal payload inside
  const fairingXOffset = p * 65; // moves left (-65px) and right (+65px)
  const fairingYOffset = -p * 15;

  // Payload stays centered in fairing zone with slight lift
  const payloadYOffset = -p * 10;

  // Adapter ring
  const adapterYOffset = p * 12;

  // Upper stage drops down
  const upperStageYOffset = p * 42;

  // Interstage drops further
  const interstageYOffset = p * 72;

  // Booster core drops down
  const boosterYOffset = p * 105;

  // Engine cluster drops down at bottom
  const enginesYOffset = p * 130;

  const handleSelectSubsystem = (id: string) => {
    soundEffects.playTelemetryPing();
    setSelectedSubsystemId(id);
  };

  const handleNextSubsystem = () => {
    soundEffects.playTelemetryPing();
    const nextIdx = (currentIndex + 1) % dossier.subsystems.length;
    setSelectedSubsystemId(dossier.subsystems[nextIdx].id);
  };

  const handlePrevSubsystem = () => {
    soundEffects.playTelemetryPing();
    const prevIdx = (currentIndex - 1 + dossier.subsystems.length) % dossier.subsystems.length;
    setSelectedSubsystemId(dossier.subsystems[prevIdx].id);
  };

  // Helper to determine plain-English location tag
  const getLocationDescription = (id: string): string => {
    switch (id) {
      case 'fairing':
        return 'Top nosecone of rocket • Opens outward during ascent to expose payload';
      case 'payload':
        return 'Housed inside the protective fairing • Deployed into orbit';
      case 'adapter':
        return 'Between payload and second stage • Releases the satellite in orbit';
      case 'upper_stage':
        return 'Upper rocket body • Ignites in space vacuum to reach target orbit';
      case 'interstage':
        return 'Mid-body joint • Houses stage separation mechanisms and steering fins';
      case 'booster_core':
        return 'Main rocket fuselage • Holds liquid oxygen and propellant tanks';
      case 'engines':
        return 'Rocket base • Generates multi-million pound thrust at liftoff';
      default:
        return 'Rocket subsystem';
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Header & What This Is Explanation */}
      <div className="p-4 rounded-xl border border-cyan-500/30 bg-[#040813] shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-mono-telemetry uppercase tracking-wider mb-1">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>ROCKET ANATOMY & CUTAWAY</span>
            </div>
            <h3 className="font-display-telemetry text-lg sm:text-xl font-bold text-slate-100 flex items-center space-x-2">
              <span>{launch.rocket.name}</span>
              <span className="text-cyan-400 font-normal">/</span>
              <span className="text-slate-300 font-mono-telemetry text-sm sm:text-base">INTERACTIVE EXPLODED VIEW</span>
            </h3>
          </div>

          <button
            onClick={() => setShowExplainer(!showExplainer)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono-telemetry transition-colors self-start md:self-auto ${
              showExplainer
                ? 'border-cyan-500/50 bg-cyan-950/40 text-cyan-300'
                : 'border-slate-800 bg-[#070c18] text-slate-400 hover:text-slate-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{showExplainer ? 'HIDE GUIDE' : 'HOW TO USE'}</span>
          </button>
        </div>

        {/* Intuitive "How to Understand What You Are Seeing" Banner */}
        {showExplainer && (
          <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-2.5 rounded-lg bg-[#060b18] border border-slate-800/90 flex items-start space-x-2">
              <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                1
              </span>
              <div>
                <strong className="text-slate-200 block text-[11px] font-mono-telemetry">Look Inside The Rocket</strong>
                <p className="text-[11px] text-slate-400 leading-snug mt-0.5">
                  The nosecone fairing splits apart left and right, revealing the satellite payload resting inside.
                </p>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-[#060b18] border border-slate-800/90 flex items-start space-x-2">
              <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                2
              </span>
              <div>
                <strong className="text-slate-200 block text-[11px] font-mono-telemetry">Pull Stages Apart</strong>
                <p className="text-[11px] text-slate-400 leading-snug mt-0.5">
                  Use the 3 presets below (Stacked, Cutaway, Exploded) to watch stages separate in flight order.
                </p>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-[#060b18] border border-slate-800/90 flex items-start space-x-2">
              <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                3
              </span>
              <div>
                <strong className="text-slate-200 block text-[11px] font-mono-telemetry">Click Any Part</strong>
                <p className="text-[11px] text-slate-400 leading-snug mt-0.5">
                  Click any stage on the diagram or side buttons to read its exact purpose, mass, and separation event.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Interactive Control Bar: 3 Clear Presets + Smooth Separation Slider */}
      <div className="p-3.5 rounded-xl border border-slate-800 bg-[#060a14] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono-telemetry font-bold text-slate-200 uppercase tracking-wider">
              INTERACTIVE VIEW MODE:
            </span>
          </div>

          {/* 3 Clear, Plain-English State Presets */}
          <div className="flex items-center space-x-1.5 flex-wrap">
            <button
              onClick={() => {
                soundEffects.playTelemetryPing();
                setExplosionProgress(0);
                setIsPlayingAnimation(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono-telemetry transition-all border ${
                explosionProgress === 0
                  ? 'bg-cyan-500 text-black font-bold border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                  : 'bg-[#0a0f1d] text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              🚀 1. STACKED (0%)
            </button>

            <button
              onClick={() => {
                soundEffects.playTelemetryPing();
                setExplosionProgress(50);
                setIsPlayingAnimation(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono-telemetry transition-all border ${
                explosionProgress > 20 && explosionProgress < 85
                  ? 'bg-cyan-500 text-black font-bold border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                  : 'bg-[#0a0f1d] text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              🛰️ 2. CUTAWAY (50%)
            </button>

            <button
              onClick={() => {
                soundEffects.playTelemetryPing();
                setExplosionProgress(100);
                setIsPlayingAnimation(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono-telemetry transition-all border ${
                explosionProgress >= 85
                  ? 'bg-cyan-500 text-black font-bold border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                  : 'bg-[#0a0f1d] text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              💥 3. EXPLODED (100%)
            </button>

            {/* Continuous Animation Toggle */}
            <button
              onClick={() => {
                soundEffects.playTelemetryPing();
                setIsPlayingAnimation(!isPlayingAnimation);
              }}
              title="Automatically expand and contract stages in a continuous loop"
              className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-mono-telemetry transition-all border ${
                isPlayingAnimation
                  ? 'bg-amber-500 text-black font-bold border-amber-400'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {isPlayingAnimation ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>PAUSE</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>AUTO-CYCLE</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Separation Distance Slider */}
        <div className="flex items-center space-x-3 text-xs font-mono-telemetry pt-1 border-t border-slate-800/60">
          <span className="text-slate-400 shrink-0 text-[11px]">DISPERSION / SEPARATION:</span>
          <input
            type="range"
            min={0}
            max={100}
            value={explosionProgress}
            onChange={(e) => {
              setExplosionProgress(Number(e.target.value));
              if (isPlayingAnimation) setIsPlayingAnimation(false);
            }}
            className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
          />
          <span className="font-bold text-cyan-300 w-10 text-right text-[11px]">{explosionProgress}%</span>
        </div>
      </div>

      {/* 3. Main Display: Interactive Rocket Diagram (Left) & Focused Subsystem Dossier (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive Diagram Stage (7 cols on lg) */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center p-4 sm:p-6 rounded-2xl border border-cyan-500/30 bg-[#02050c] relative overflow-hidden shadow-2xl min-h-[580px]">
          {/* Subtle Clean Technical Grid Background */}
          <div
            className="absolute inset-0 pointer-events-none opacity-15"
            style={{
              backgroundImage: 'linear-gradient(#06b6d4 1px, transparent 1px), linear-gradient(90deg, #06b6d4 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />

          {/* Central Vertical Alignment Guide */}
          <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-px border-l border-dashed border-cyan-500/20 pointer-events-none" />

          {/* Top Status Badges */}
          <div className="w-full flex items-center justify-between text-[11px] font-mono-telemetry z-10 mb-2">
            <div className="px-2.5 py-1 rounded bg-[#040814]/90 border border-cyan-500/30 text-cyan-300">
              HEIGHT: {launch.rocket.heightM}m • DIA: {launch.rocket.diameterM}m
            </div>

            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded bg-[#040814]/90 border border-slate-800 text-slate-300">
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              <span>CLICK ANY SECTION TO INSPECT</span>
            </div>
          </div>

          {/* SVG Vector Exploded Rocket Stack */}
          <svg
            viewBox="0 0 460 700"
            className="w-full h-full max-h-[560px] select-none z-10 overflow-visible"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="fairingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#132b45" />
                <stop offset="50%" stopColor="#1e3a5f" />
                <stop offset="100%" stopColor="#0d1f35" />
              </linearGradient>

              <linearGradient id="payloadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="50%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>

              <linearGradient id="solarPanelGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e40af" />
                <stop offset="50%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </linearGradient>

              <linearGradient id="boosterGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0a1829" />
                <stop offset="50%" stopColor="#152e4d" />
                <stop offset="100%" stopColor="#081321" />
              </linearGradient>

              <linearGradient id="engineGlowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
              </linearGradient>

              <filter id="cyanGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#22d3ee" floodOpacity="0.8" />
              </filter>
            </defs>

            {/* 1. Fairing Separation Dashed Guides when exploded */}
            {p > 0.15 && (
              <g stroke="#06b6d4" strokeWidth="1" strokeDasharray="3 3" opacity={p}>
                <line x1={230 - fairingXOffset} y1={90 + fairingYOffset} x2={230} y2={90 + fairingYOffset} />
                <line x1={230 + fairingXOffset} y1={90 + fairingYOffset} x2={230} y2={90 + fairingYOffset} />
                <text x={230} y={75 + fairingYOffset} fill="#22d3ee" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                  FAIRING JETTISON (OPENS OUTWARD)
                </text>
              </g>
            )}

            {/* ----------------- SECTION 1: PAYLOAD FAIRING (LEFT HALF) ----------------- */}
            <g
              id="fairing-left"
              transform={`translate(${-fairingXOffset}, ${fairingYOffset})`}
              onClick={() => handleSelectSubsystem('fairing')}
              className="cursor-pointer transition-all duration-200 hover:brightness-125"
            >
              <path
                d="M 230 30 C 198 50 192 95 192 145 L 230 145 Z"
                fill="url(#fairingGrad)"
                stroke={selectedSubsystemId === 'fairing' ? '#22d3ee' : '#0284c7'}
                strokeWidth={selectedSubsystemId === 'fairing' ? '2.5' : '1.2'}
                filter={selectedSubsystemId === 'fairing' ? 'url(#cyanGlow)' : undefined}
              />
              <line x1="202" y1="75" x2="225" y2="75" stroke="#38bdf8" strokeWidth="0.6" opacity="0.6" />
              <line x1="197" y1="105" x2="225" y2="105" stroke="#38bdf8" strokeWidth="0.6" opacity="0.6" />
              <line x1="195" y1="130" x2="225" y2="130" stroke="#38bdf8" strokeWidth="0.6" opacity="0.6" />
            </g>

            {/* ----------------- SECTION 1: PAYLOAD FAIRING (RIGHT HALF) ----------------- */}
            <g
              id="fairing-right"
              transform={`translate(${fairingXOffset}, ${fairingYOffset})`}
              onClick={() => handleSelectSubsystem('fairing')}
              className="cursor-pointer transition-all duration-200 hover:brightness-125"
            >
              <path
                d="M 230 30 C 262 50 268 95 268 145 L 230 145 Z"
                fill="url(#fairingGrad)"
                stroke={selectedSubsystemId === 'fairing' ? '#22d3ee' : '#0284c7'}
                strokeWidth={selectedSubsystemId === 'fairing' ? '2.5' : '1.2'}
                filter={selectedSubsystemId === 'fairing' ? 'url(#cyanGlow)' : undefined}
              />
              <line x1="235" y1="75" x2="258" y2="75" stroke="#38bdf8" strokeWidth="0.6" opacity="0.6" />
              <line x1="235" y1="105" x2="263" y2="105" stroke="#38bdf8" strokeWidth="0.6" opacity="0.6" />
              <line x1="235" y1="130" x2="265" y2="130" stroke="#38bdf8" strokeWidth="0.6" opacity="0.6" />
            </g>

            {/* ----------------- SECTION 2: PRIMARY SATELLITE PAYLOAD (INSIDE!) ----------------- */}
            <g
              id="payload-spacecraft"
              transform={`translate(0, ${payloadYOffset})`}
              onClick={() => handleSelectSubsystem('payload')}
              className="cursor-pointer transition-all duration-200 hover:brightness-125"
            >
              {/* Satellite Bus Chassis */}
              <rect
                x="215"
                y="75"
                width="30"
                height="48"
                rx="3"
                fill="url(#payloadGrad)"
                stroke={selectedSubsystemId === 'payload' ? '#34d399' : '#059669'}
                strokeWidth={selectedSubsystemId === 'payload' ? '2.5' : '1.2'}
                filter={selectedSubsystemId === 'payload' ? 'url(#cyanGlow)' : undefined}
              />

              {/* Antenna Dish & Optics */}
              <path d="M 230 75 L 230 60 M 222 55 A 8 8 0 0 1 238 55" stroke="#38bdf8" strokeWidth="1.5" fill="none" />
              <circle cx="230" cy="50" r="2" fill="#34d399" />
              <circle cx="224" cy="85" r="2.5" fill="#e0f2fe" />
              <circle cx="236" cy="85" r="2.5" fill="#e0f2fe" />

              {/* Solar Array Left Wing (expands when exploded) */}
              <g transform={`translate(${-p * 20}, 0)`}>
                <line x1="215" y1="98" x2="175" y2="98" stroke="#94a3b8" strokeWidth="1.5" />
                <rect x="130" y="82" width="45" height="32" rx="2" fill="url(#solarPanelGrad)" stroke="#38bdf8" strokeWidth="1" />
                <line x1="145" y1="82" x2="145" y2="114" stroke="#60a5fa" strokeWidth="0.6" />
                <line x1="160" y1="82" x2="160" y2="114" stroke="#60a5fa" strokeWidth="0.6" />
              </g>

              {/* Solar Array Right Wing */}
              <g transform={`translate(${p * 20}, 0)`}>
                <line x1="245" y1="98" x2="285" y2="98" stroke="#94a3b8" strokeWidth="1.5" />
                <rect x="285" y="82" width="45" height="32" rx="2" fill="url(#solarPanelGrad)" stroke="#38bdf8" strokeWidth="1" />
                <line x1="300" y1="82" x2="300" y2="114" stroke="#60a5fa" strokeWidth="0.6" />
                <line x1="315" y1="82" x2="315" y2="114" stroke="#60a5fa" strokeWidth="0.6" />
              </g>
            </g>

            {/* ----------------- SECTION 3: PAYLOAD ADAPTER FITTING (PAF) ----------------- */}
            <g
              id="adapter-ring"
              transform={`translate(0, ${adapterYOffset})`}
              onClick={() => handleSelectSubsystem('adapter')}
              className="cursor-pointer transition-all duration-200 hover:brightness-125"
            >
              <polygon
                points="218,138 242,138 249,152 211,152"
                fill="#1e293b"
                stroke={selectedSubsystemId === 'adapter' ? '#22d3ee' : '#64748b'}
                strokeWidth={selectedSubsystemId === 'adapter' ? '2' : '1'}
                filter={selectedSubsystemId === 'adapter' ? 'url(#cyanGlow)' : undefined}
              />
              <line x1="215" y1="145" x2="245" y2="145" stroke="#0ea5e9" strokeWidth="0.8" />
            </g>

            {/* ----------------- SECTION 4: UPPER STAGE / SECOND STAGE ----------------- */}
            <g
              id="upper-stage"
              transform={`translate(0, ${upperStageYOffset})`}
              onClick={() => handleSelectSubsystem('upper_stage')}
              className="cursor-pointer transition-all duration-200 hover:brightness-125"
            >
              {/* Fuselage Cylinder */}
              <rect
                x="203"
                y="160"
                width="54"
                height="86"
                rx="2"
                fill="url(#boosterGrad)"
                stroke={selectedSubsystemId === 'upper_stage' ? '#22d3ee' : '#0284c7'}
                strokeWidth={selectedSubsystemId === 'upper_stage' ? '2.5' : '1.2'}
                filter={selectedSubsystemId === 'upper_stage' ? 'url(#cyanGlow)' : undefined}
              />
              {/* Internal Tank Cutaways (revealed during cutaway mode) */}
              <ellipse cx="230" cy="185" rx="22" ry="12" fill="#0284c7" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="0.7" strokeDasharray="2 2" />
              <text x="230" y="188" fill="#7dd3fc" fontSize="7" fontFamily="monospace" textAnchor="middle">LOX TANK</text>

              <ellipse cx="230" cy="220" rx="22" ry="12" fill="#0369a1" fillOpacity="0.2" stroke="#0284c7" strokeWidth="0.7" strokeDasharray="2 2" />
              <text x="230" y="223" fill="#7dd3fc" fontSize="7" fontFamily="monospace" textAnchor="middle">FUEL TANK</text>

              {/* Vacuum Engine Nozzle Bell */}
              <path d="M 224 246 L 217 270 L 243 270 L 236 246 Z" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
              <ellipse cx="230" cy="270" rx="13" ry="3" fill="#0ea5e9" fillOpacity="0.7" />
            </g>

            {/* ----------------- SECTION 5: INTERSTAGE & GRID FINS ----------------- */}
            <g
              id="interstage"
              transform={`translate(0, ${interstageYOffset})`}
              onClick={() => handleSelectSubsystem('interstage')}
              className="cursor-pointer transition-all duration-200 hover:brightness-125"
            >
              {/* Interstage Ring */}
              <rect
                x="200"
                y="276"
                width="60"
                height="34"
                fill="#0f172a"
                stroke={selectedSubsystemId === 'interstage' ? '#22d3ee' : '#475569'}
                strokeWidth={selectedSubsystemId === 'interstage' ? '2.5' : '1.2'}
                filter={selectedSubsystemId === 'interstage' ? 'url(#cyanGlow)' : undefined}
              />
              <line x1="200" y1="293" x2="260" y2="293" stroke="#64748b" strokeWidth="0.8" strokeDasharray="2 2" />

              {/* Titanium Grid Fins (deployed left/right) */}
              <g transform={`translate(${-p * 14}, 0)`}>
                <rect x="180" y="280" width="18" height="14" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
                <line x1="186" y1="280" x2="186" y2="294" stroke="#64748b" strokeWidth="0.5" />
                <line x1="192" y1="280" x2="192" y2="294" stroke="#64748b" strokeWidth="0.5" />
              </g>

              <g transform={`translate(${p * 14}, 0)`}>
                <rect x="262" y="280" width="18" height="14" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
                <line x1="268" y1="280" x2="268" y2="294" stroke="#64748b" strokeWidth="0.5" />
                <line x1="274" y1="280" x2="274" y2="294" stroke="#64748b" strokeWidth="0.5" />
              </g>
            </g>

            {/* ----------------- SECTION 6: FIRST STAGE BOOSTER CORE ----------------- */}
            <g
              id="booster-core"
              transform={`translate(0, ${boosterYOffset})`}
              onClick={() => handleSelectSubsystem('booster_core')}
              className="cursor-pointer transition-all duration-200 hover:brightness-125"
            >
              {/* Booster Main Cylinder Body */}
              <rect
                x="200"
                y="316"
                width="60"
                height="215"
                rx="2"
                fill="url(#boosterGrad)"
                stroke={selectedSubsystemId === 'booster_core' ? '#22d3ee' : '#0284c7'}
                strokeWidth={selectedSubsystemId === 'booster_core' ? '2.5' : '1.2'}
                filter={selectedSubsystemId === 'booster_core' ? 'url(#cyanGlow)' : undefined}
              />

              {/* Internal Tank Weld Lines */}
              <line x1="200" y1="360" x2="260" y2="360" stroke="#0284c7" strokeWidth="0.8" opacity="0.6" />
              <line x1="200" y1="430" x2="260" y2="430" stroke="#0284c7" strokeWidth="0.8" opacity="0.6" />

              {/* COPV Pressurization Bottles */}
              <circle cx="214" cy="410" r="5" fill="#38bdf8" fillOpacity="0.4" stroke="#38bdf8" strokeWidth="0.8" />
              <circle cx="246" cy="410" r="5" fill="#38bdf8" fillOpacity="0.4" stroke="#38bdf8" strokeWidth="0.8" />

              {/* Foldable Landing Legs (deploy outward when exploded) */}
              <path
                d={p > 0.35 ? 'M 200 440 L 158 532 L 200 526 Z' : 'M 200 450 L 194 526 L 200 526 Z'}
                fill="#0f172a"
                stroke="#64748b"
                strokeWidth="1"
              />
              <path
                d={p > 0.35 ? 'M 260 440 L 302 532 L 260 526 Z' : 'M 260 450 L 266 526 L 260 526 Z'}
                fill="#0f172a"
                stroke="#64748b"
                strokeWidth="1"
              />
            </g>

            {/* ----------------- SECTION 7: ENGINES & PROPULSION BASE ----------------- */}
            <g
              id="engine-cluster"
              transform={`translate(0, ${enginesYOffset})`}
              onClick={() => handleSelectSubsystem('engines')}
              className="cursor-pointer transition-all duration-200 hover:brightness-125"
            >
              {/* Thrust Plate */}
              <polygon
                points="200,533 260,533 264,544 196,544"
                fill="#0f172a"
                stroke={selectedSubsystemId === 'engines' ? '#22d3ee' : '#475569'}
                strokeWidth={selectedSubsystemId === 'engines' ? '2.5' : '1'}
                filter={selectedSubsystemId === 'engines' ? 'url(#cyanGlow)' : undefined}
              />

              {/* Engine Bells Cluster (5 visible nozzles) */}
              {[-18, -9, 0, 9, 18].map((xOffset, idx) => (
                <g key={idx} transform={`translate(${230 + xOffset}, 544)`}>
                  <path d="M -3 0 L -6 18 L 6 18 L 3 0 Z" fill="#1e293b" stroke="#64748b" strokeWidth="0.8" />
                  <ellipse cx="0" cy="18" rx="6" ry="1.5" fill="#0284c7" />
                </g>
              ))}

              {/* Flame plume when stacked */}
              {p < 0.2 && (
                <polygon points="208,564 252,564 270,640 190,640" fill="url(#engineGlowGrad)" />
              )}
            </g>
          </svg>

          {/* Quick Subsystem Direct Click Bar Below Diagram */}
          <div className="w-full mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono-telemetry text-slate-400">
            <span>SELECTED: <strong className="text-cyan-300 font-bold">{selectedSubsystem.name}</strong></span>
            <span className="text-slate-500">[{currentIndex + 1} of {dossier.subsystems.length}]</span>
          </div>
        </div>

        {/* Right: Focused Subsystem Dossier Card & Plain-English Explainer (5 cols on lg) */}
        <div className="lg:col-span-5 space-y-3">
          {/* Subsystem Stepper & Active Card */}
          <div className="p-4 sm:p-5 rounded-2xl border-2 border-cyan-500/40 bg-gradient-to-br from-[#060b18] to-[#040710] shadow-xl space-y-3.5">
            {/* Navigation Header: Previous / Next Component Controls */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center space-x-1.5">
                <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-300 text-[11px] font-mono-telemetry font-bold uppercase">
                  {selectedSubsystem.category}
                </span>
                <span className="text-[10px] font-mono-telemetry text-slate-400">
                  STAGE {currentIndex + 1}/{dossier.subsystems.length}
                </span>
              </div>

              {/* Prev / Next buttons to step through rocket without getting lost */}
              <div className="flex items-center space-x-1">
                <button
                  onClick={handlePrevSubsystem}
                  title="Previous subsystem"
                  className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleNextSubsystem}
                  title="Next subsystem"
                  className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Subsystem Title & Location in plain English */}
            <div>
              <h4 className="font-display-telemetry text-lg sm:text-xl font-bold text-slate-100 leading-tight">
                {selectedSubsystem.name}
              </h4>
              <div className="mt-1 flex items-start space-x-1.5 text-xs text-cyan-400 font-mono-telemetry bg-cyan-950/40 p-2 rounded-lg border border-cyan-500/20">
                <ArrowRight className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{getLocationDescription(selectedSubsystem.id)}</span>
              </div>
            </div>

            {/* Toggle between Overview (What it is & does) and Technical Specs */}
            <div className="flex items-center space-x-1 p-0.5 rounded-lg bg-[#02050c] border border-slate-800 text-xs font-mono-telemetry">
              <button
                onClick={() => setActiveTab('overview')}
                className={`flex-1 py-1 rounded text-center transition-colors ${
                  activeTab === 'overview'
                    ? 'bg-cyan-500 text-black font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                WHAT IT DOES
              </button>
              <button
                onClick={() => setActiveTab('specs')}
                className={`flex-1 py-1 rounded text-center transition-colors ${
                  activeTab === 'specs'
                    ? 'bg-cyan-500 text-black font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                SPECS & METRICS
              </button>
            </div>

            {/* Tab 1: Plain-English Operational Function */}
            {activeTab === 'overview' && (
              <div className="space-y-3 pt-1 animate-in fade-in duration-150">
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
                  {selectedSubsystem.fullDesc}
                </p>

                {/* Quick Key Metrics Snapshot */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono-telemetry pt-1">
                  <div className="p-2.5 rounded-lg bg-[#03060d] border border-slate-800">
                    <span className="text-[10px] text-slate-500 block uppercase">TOTAL MASS</span>
                    <span className="font-bold text-slate-100">
                      {selectedSubsystem.dryMassKg.toLocaleString()} kg dry
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-[#03060d] border border-slate-800">
                    <span className="text-[10px] text-slate-500 block uppercase">DIMENSIONS</span>
                    <span className="font-bold text-slate-100">
                      {selectedSubsystem.heightM}m × {selectedSubsystem.diameterM}m Ø
                    </span>
                  </div>
                </div>

                {/* Separation Event (if applicable) */}
                {selectedSubsystem.separationEvent && (
                  <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-xs font-mono-telemetry space-y-1">
                    <div className="flex items-center justify-between text-emerald-300 font-bold">
                      <span>FLIGHT SEPARATION: {selectedSubsystem.separationEvent.missionTime}</span>
                      <span>ALT: {selectedSubsystem.separationEvent.altitudeKm} km</span>
                    </div>
                    <div className="text-[11px] text-slate-300">
                      {selectedSubsystem.separationEvent.mechanism} at {selectedSubsystem.separationEvent.velocityKmS} km/s
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Detailed Technical Specifications */}
            {activeTab === 'specs' && (
              <div className="space-y-2.5 pt-1 animate-in fade-in duration-150">
                <div className="p-2.5 rounded-lg bg-[#03060d] border border-slate-800 text-xs font-mono-telemetry">
                  <span className="text-[10px] text-slate-500 block uppercase mb-0.5">COMPOSITE / METALLURGY</span>
                  <span className="text-slate-200 font-semibold">{selectedSubsystem.material}</span>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono-telemetry uppercase text-cyan-400 tracking-wider block">
                    ENGINEERING PARAMETERS:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {selectedSubsystem.keySpecs.map((spec, idx) => (
                      <div key={idx} className="p-2 rounded bg-[#02050c] border border-slate-800 text-[11px] font-mono-telemetry">
                        <span className="text-slate-500 block text-[10px]">{spec.label}:</span>
                        <span className="font-semibold text-slate-200">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Subsystem Nav Selector Buttons (Clearly listed top-to-bottom) */}
          <div className="p-3.5 rounded-xl border border-slate-800 bg-[#040711] space-y-2">
            <span className="text-[10px] font-mono-telemetry text-slate-400 uppercase tracking-wider block font-semibold">
              SELECT ROCKET COMPONENT (TOP TO BOTTOM):
            </span>
            <div className="grid grid-cols-1 gap-1.5">
              {dossier.subsystems.map((sub, idx) => (
                <button
                  key={sub.id}
                  onClick={() => handleSelectSubsystem(sub.id)}
                  className={`px-3 py-2 rounded-lg text-left transition-all border flex items-center justify-between ${
                    selectedSubsystemId === sub.id
                      ? 'bg-cyan-500 text-black border-cyan-400 font-bold shadow-[0_0_8px_rgba(6,182,212,0.3)]'
                      : 'bg-[#060a14] text-slate-300 border-slate-800 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <span className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold ${
                      selectedSubsystemId === sub.id ? 'bg-black text-cyan-400' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {idx + 1}
                    </span>
                    <span className="text-xs font-mono-telemetry truncate">{sub.name}</span>
                  </div>
                  <span className={`text-[10px] font-mono-telemetry uppercase shrink-0 ${
                    selectedSubsystemId === sub.id ? 'text-black font-extrabold' : 'text-slate-500'
                  }`}>
                    {sub.category}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
