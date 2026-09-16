import React, { useState, useEffect, useRef } from 'react';
import { LaunchItem } from '../types';
import { Play, Pause, RotateCcw, FastForward, Activity, Gauge, Flame, Compass, Radio } from 'lucide-react';
import { soundEffects } from '../services/soundEffects';

interface FlightSimViewerProps {
  launches: LaunchItem[];
  selectedLaunch: LaunchItem;
  onSelectLaunch: (launch: LaunchItem) => void;
}

export const FlightSimViewer: React.FC<FlightSimViewerProps> = ({
  launches,
  selectedLaunch,
  onSelectLaunch,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [simTimeSec, setSimTimeSec] = useState<number>(0);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(2);
  const maxTimeSec = 600; // 10 minutes nominal ascent

  // Animation frame loop
  useEffect(() => {
    let animationId: number;
    let lastStamp = performance.now();

    const loop = (currentStamp: number) => {
      const deltaSec = (currentStamp - lastStamp) / 1000;
      lastStamp = currentStamp;

      if (isPlaying) {
        setSimTimeSec((prev) => {
          const next = prev + deltaSec * speedMultiplier;
          if (next >= maxTimeSec) {
            setIsPlaying(false);
            soundEffects.playAlert('success');
            return maxTimeSec;
          }
          return next;
        });
      }

      animationId = requestAnimationFrame(loop);
    };

    animationId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationId);
  }, [isPlaying, speedMultiplier]);

  // Compute realistic telemetry interpolation based on vehicle profile
  // Starship / Falcon 9 nominal ascent physics curves
  const computeTelemetry = (t: number) => {
    // Altitude curve: quadratic slow start, exponential climb, leveling into orbit at ~200km
    let altitudeKm = 0;
    if (t <= 160) {
      altitudeKm = (t / 160) ** 2.2 * 75; // Stage 1 burns out at ~75km
    } else {
      altitudeKm = 75 + ((t - 160) / (maxTimeSec - 160)) * 135; // Second stage brings to 210km
    }

    // Velocity curve: 0 to 27,500 km/h (orbital insertion)
    let speedKmh = 0;
    if (t <= 160) {
      speedKmh = (t / 160) * 8000;
    } else {
      speedKmh = 8000 + ((t - 160) / (maxTimeSec - 160)) * 19500;
    }

    // Mach number (approx speed / 1225 km/h at standard atmosphere)
    const mach = (speedKmh / 1225).toFixed(1);

    // Dynamic pressure Q (peaks around 65-80 seconds = Max-Q)
    let dynamicPressureKpa = 0;
    if (t <= 75) {
      dynamicPressureKpa = Math.sin((t / 75) * (Math.PI / 2)) * 34; // Peak ~34 kPa
    } else if (t <= 140) {
      dynamicPressureKpa = 34 * Math.cos(((t - 75) / 65) * (Math.PI / 2));
    }

    // Downrange distance km
    const downrangeKm = (t / maxTimeSec) ** 1.8 * 1400;

    // Acceleration (G-force)
    const gForce = 1.0 + (t % 160) / 45 + (t > 160 ? 1.2 : 0);

    // Current event tag
    let currentEvent = 'Liftoff & Pitch Maneuver';
    if (t >= 60 && t <= 85) currentEvent = 'Passing Max-Q (Maximum Dynamic Pressure)';
    else if (t > 85 && t < 155) currentEvent = 'First Stage Supersonic Ascent';
    else if (t >= 155 && t <= 168) currentEvent = 'MECO & Stage Separation';
    else if (t > 168 && t < 210) currentEvent = 'Second Stage Ignition (SES-1)';
    else if (t >= 210 && t < 240) currentEvent = 'Fairing Jettison';
    else if (t >= 520 && t <= 550) currentEvent = 'SECO-1 (Terminal Orbital Insertion)';
    else if (t > 550) currentEvent = 'Coast in Nominal Parking Orbit';

    return {
      altitudeKm: Math.min(215, Math.round(altitudeKm * 10) / 10),
      speedKmh: Math.min(27500, Math.round(speedKmh)),
      mach,
      dynamicPressureKpa: Math.max(0, Math.round(dynamicPressureKpa * 10) / 10),
      downrangeKm: Math.round(downrangeKm),
      gForce: Math.min(4.8, Math.round(gForce * 10) / 10),
      currentEvent,
      stage1Active: t < 160,
      stage2Active: t >= 165 && t <= 540,
    };
  };

  const currentTele = computeTelemetry(simTimeSec);

  const handlePlayPause = () => {
    soundEffects.playQuindar(isPlaying);
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    soundEffects.playTelemetryPing();
    setIsPlaying(false);
    setSimTimeSec(0);
  };

  return (
    <div className="space-y-6">
      {/* Header telemetry info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-800 bg-[#080c14]">
        <div>
          <h2 className="font-display-telemetry text-lg font-bold text-slate-100 flex items-center space-x-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            <span>ORBITAL ASCENT TRAJECTORY TELEMETRY SIMULATOR</span>
          </h2>
          <p className="text-xs font-mono-telemetry text-slate-400 mt-0.5">
            Aerodynamic pressure, staging velocity, orbital insertion acceleration, and flight dynamics.
          </p>
        </div>

        {/* Mission Vehicle Selector */}
        <div className="flex items-center space-x-2">
          <span className="text-xs font-mono-telemetry text-slate-400">VEHICLE:</span>
          <select
            value={selectedLaunch.id}
            onChange={(e) => {
              const found = launches.find((l) => l.id === e.target.value);
              if (found) {
                onSelectLaunch(found);
                handleReset();
              }
            }}
            className="bg-[#04060a] border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-mono-telemetry text-cyan-300 focus:outline-none focus:border-cyan-500"
          >
            {launches.map((l) => (
              <option key={l.id} value={l.id} className="bg-[#090d16] text-slate-200">
                {l.rocket.name} • {l.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Telemetry Cockpit Display */}
      <div className="p-5 rounded-2xl border border-cyan-500/30 bg-[#050912] shadow-[0_0_40px_rgba(6,182,212,0.08)] space-y-6">
        {/* Top Control Bar: Scrub slider & Play/Pause/Speed controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-3.5 rounded-xl border border-slate-800 bg-[#080d18]">
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePlayPause}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-500 text-black hover:bg-cyan-400 text-xs font-mono-telemetry font-bold uppercase transition-colors"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlaying ? 'HOLD SIM' : 'IGNITE & LAUNCH'}</span>
            </button>

            <button
              onClick={handleReset}
              className="p-1.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-100 transition-colors"
              title="Reset flight to T-0"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Speed toggle */}
            <button
              onClick={() => {
                const next = speedMultiplier === 1 ? 2 : speedMultiplier === 2 ? 5 : 1;
                setSpeedMultiplier(next);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-800 bg-slate-900 text-cyan-400 text-xs font-mono-telemetry font-bold"
              title="Simulation speed multiplier"
            >
              {speedMultiplier}x WARP
            </button>
          </div>

          {/* Time scrubber slider */}
          <div className="flex items-center space-x-3 w-full sm:w-80">
            <span className="text-xs font-mono-telemetry text-cyan-400 font-bold shrink-0">
              T+{Math.floor(simTimeSec)}s
            </span>
            <input
              type="range"
              min="0"
              max={maxTimeSec}
              step="1"
              value={simTimeSec}
              onChange={(e) => setSimTimeSec(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
            <span className="text-xs font-mono-telemetry text-slate-500 shrink-0">
              T+{maxTimeSec}s
            </span>
          </div>
        </div>

        {/* Current Flight Phase Announcement Banner */}
        <div className="flex items-center justify-between p-3 rounded-lg border border-cyan-500/30 bg-cyan-950/20 text-xs font-mono-telemetry">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
            <span className="text-slate-400">MISSION STATUS:</span>
            <span className="text-cyan-300 font-bold uppercase">{currentTele.currentEvent}</span>
          </div>
          <div className="text-slate-400 hidden sm:block">
            {selectedLaunch.rocket.name} • {selectedLaunch.pad.name}
          </div>
        </div>

        {/* Big Telemetry Gauges Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {/* Velocity */}
          <div className="p-4 rounded-xl border border-slate-800 bg-[#070c16] relative overflow-hidden">
            <div className="text-[10px] font-mono-telemetry text-slate-500 uppercase flex items-center justify-between">
              <span>VELOCITY (SPEED)</span>
              <span className="text-cyan-400 font-bold">Mach {currentTele.mach}</span>
            </div>
            <div className="text-2xl sm:text-3xl font-mono-telemetry font-bold text-slate-100 glow-cyan mt-1">
              {currentTele.speedKmh.toLocaleString()}
            </div>
            <div className="text-[10px] font-mono-telemetry text-slate-400 mt-0.5">KM / HOUR</div>
            <div className="w-full bg-slate-800 h-1 rounded mt-3">
              <div
                className="bg-cyan-400 h-1 rounded transition-all duration-100"
                style={{ width: `${(currentTele.speedKmh / 27500) * 100}%` }}
              />
            </div>
          </div>

          {/* Altitude */}
          <div className="p-4 rounded-xl border border-slate-800 bg-[#070c16]">
            <div className="text-[10px] font-mono-telemetry text-slate-500 uppercase">
              ORBITAL ALTITUDE
            </div>
            <div className="text-2xl sm:text-3xl font-mono-telemetry font-bold text-emerald-400 glow-green mt-1">
              {currentTele.altitudeKm.toFixed(1)}
            </div>
            <div className="text-[10px] font-mono-telemetry text-slate-400 mt-0.5">KILOMETERS (KM)</div>
            <div className="w-full bg-slate-800 h-1 rounded mt-3">
              <div
                className="bg-emerald-400 h-1 rounded transition-all duration-100"
                style={{ width: `${(currentTele.altitudeKm / 210) * 100}%` }}
              />
            </div>
          </div>

          {/* Dynamic Pressure (Max-Q) */}
          <div className="p-4 rounded-xl border border-slate-800 bg-[#070c16]">
            <div className="text-[10px] font-mono-telemetry text-slate-500 uppercase flex items-center justify-between">
              <span>DYNAMIC PRESSURE (Q)</span>
              {currentTele.dynamicPressureKpa > 25 && (
                <span className="text-amber-400 font-bold animate-pulse text-[9px]">MAX-Q ZONE</span>
              )}
            </div>
            <div className="text-2xl sm:text-3xl font-mono-telemetry font-bold text-amber-400 glow-amber mt-1">
              {currentTele.dynamicPressureKpa.toFixed(1)}
            </div>
            <div className="text-[10px] font-mono-telemetry text-slate-400 mt-0.5">KILOPASCALS (kPa)</div>
            <div className="w-full bg-slate-800 h-1 rounded mt-3">
              <div
                className="bg-amber-400 h-1 rounded transition-all duration-100"
                style={{ width: `${(currentTele.dynamicPressureKpa / 35) * 100}%` }}
              />
            </div>
          </div>

          {/* Downrange & G-Force */}
          <div className="p-4 rounded-xl border border-slate-800 bg-[#070c16]">
            <div className="text-[10px] font-mono-telemetry text-slate-500 uppercase flex items-center justify-between">
              <span>DOWNRANGE DISTANCE</span>
              <span className="text-cyan-400">{currentTele.gForce.toFixed(1)} Gs</span>
            </div>
            <div className="text-2xl sm:text-3xl font-mono-telemetry font-bold text-slate-100 mt-1">
              {currentTele.downrangeKm.toLocaleString()}
            </div>
            <div className="text-[10px] font-mono-telemetry text-slate-400 mt-0.5">KM FROM PAD</div>
            <div className="w-full bg-slate-800 h-1 rounded mt-3">
              <div
                className="bg-purple-400 h-1 rounded transition-all duration-100"
                style={{ width: `${(currentTele.downrangeKm / 1400) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Trajectory Graphic Visualizer Canvas */}
        <div className="relative w-full h-52 sm:h-64 rounded-xl border border-slate-800 bg-[#03060c] overflow-hidden p-4">
          <div className="absolute top-3 left-4 text-xs font-mono-telemetry text-slate-400 flex items-center space-x-2">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span>ALTITUDE VS DOWNRANGE FLIGHT PROFILE</span>
          </div>

          {/* SVG Trajectory Curve Graphic */}
          <svg viewBox="0 0 800 240" className="w-full h-full" preserveAspectRatio="none">
            {/* Grid Lines */}
            <line x1="40" y1="200" x2="760" y2="200" stroke="#1e293b" strokeWidth="1" />
            <line x1="40" y1="120" x2="760" y2="120" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="40" y1="40" x2="760" y2="40" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />

            {/* Labels */}
            <text x="45" y="35" fill="#64748b" fontSize="10" fontFamily="monospace">200 KM (ORBIT)</text>
            <text x="45" y="115" fill="#64748b" fontSize="10" fontFamily="monospace">100 KM (KÁRMÁN LINE)</text>
            <text x="45" y="195" fill="#64748b" fontSize="10" fontFamily="monospace">PAD (0 KM)</text>

            {/* Full Trajectory Path */}
            <path
              d="M 60 200 C 140 190, 240 140, 360 80 C 480 50, 620 42, 740 40"
              fill="none"
              stroke="#0e7490"
              strokeWidth="2"
              strokeDasharray="4 4"
            />

            {/* Active Flown Path */}
            {simTimeSec > 0 && (
              <path
                d={`M 60 200 Q ${60 + (simTimeSec / maxTimeSec) * 350} ${
                  200 - (currentTele.altitudeKm / 215) * 160
                }, ${60 + (simTimeSec / maxTimeSec) * 680} ${200 - (currentTele.altitudeKm / 215) * 160}`}
                fill="none"
                stroke="#06b6d4"
                strokeWidth="3.5"
              />
            )}

            {/* Rocket Vehicle Marker */}
            <circle
              cx={60 + (simTimeSec / maxTimeSec) * 680}
              cy={200 - (currentTele.altitudeKm / 215) * 160}
              r="6"
              fill="#22d3ee"
              stroke="#ffffff"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Propulsion Stages Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono-telemetry text-xs">
          <div
            className={`p-3 rounded-lg border transition-colors ${
              currentTele.stage1Active
                ? 'border-cyan-500/50 bg-cyan-950/20 text-cyan-300'
                : 'border-slate-800 bg-[#060a12] text-slate-500'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold">STAGE 1 BOOSTER CLUSTER</span>
              <span>{currentTele.stage1Active ? 'PROPULSION NOMINAL (100%)' : 'SHUTDOWN / SEPARATED'}</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              {selectedLaunch.rocket.stages[0]?.name || 'First Stage Propulsion'}
            </div>
          </div>

          <div
            className={`p-3 rounded-lg border transition-colors ${
              currentTele.stage2Active
                ? 'border-cyan-500/50 bg-cyan-950/20 text-cyan-300'
                : 'border-slate-800 bg-[#060a12] text-slate-500'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold">STAGE 2 VACUUM ENGINE</span>
              <span>{currentTele.stage2Active ? 'FIRING (SES-1 ACTIVE)' : 'STANDBY / BURNOUT'}</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              {selectedLaunch.rocket.stages[1]?.name || 'Upper Stage Propulsion'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
