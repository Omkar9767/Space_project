import React, { useState, useEffect } from 'react';
import { LaunchItem } from '../types';
import { Bell, BellRing, MapPin, Gauge, Shield, ArrowUpRight, Flame, Layers } from 'lucide-react';
import { notificationManager } from '../services/notificationService';
import { soundEffects } from '../services/soundEffects';

interface HeroCountdownProps {
  launch: LaunchItem;
  onSelectLaunch: (launch: LaunchItem) => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
  totalSeconds: number;
}

export const HeroCountdown: React.FC<HeroCountdownProps> = ({ launch, onSelectLaunch }) => {
  const [time, setTime] = useState<TimeRemaining>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
    totalSeconds: 0,
  });
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);

  useEffect(() => {
    setIsSubscribed(notificationManager.isSubscribed(launch.id));
    const unsubscribe = notificationManager.subscribeListener(() => {
      setIsSubscribed(notificationManager.isSubscribed(launch.id));
    });
    return unsubscribe;
  }, [launch.id]);

  useEffect(() => {
    const calculateTime = () => {
      const targetTime = new Date(launch.net).getTime();
      const now = Date.now();
      const diff = targetTime - now;

      if (diff <= 0) {
        // Liftoff has passed or in flight
        const elapsed = Math.abs(diff);
        const days = Math.floor(elapsed / (1000 * 60 * 60 * 24));
        const hours = Math.floor((elapsed / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((elapsed / (1000 * 60)) % 60);
        const seconds = Math.floor((elapsed / 1000) % 60);
        setTime({ days, hours, minutes, seconds, isPast: true, totalSeconds: Math.floor(elapsed / 1000) });
      } else {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);
        const totalSeconds = Math.floor(diff / 1000);

        // Sound cues for final countdown
        if (totalSeconds <= 10 && totalSeconds >= 0) {
          soundEffects.playCountdownBeep(totalSeconds);
        }

        setTime({ days, hours, minutes, seconds, isPast: false, totalSeconds });
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [launch.net]);

  const handleToggleSub = () => {
    const newState = notificationManager.toggleSubscription(launch);
    setIsSubscribed(newState);
  };

  const statusColorMap = {
    GO: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/40',
    HOLD: 'text-amber-400 bg-amber-950/40 border-amber-500/40',
    SCRUB: 'text-red-400 bg-red-950/40 border-red-500/40',
    ACTIVE: 'text-cyan-400 bg-cyan-950/40 border-cyan-500/40',
    SUCCESS: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/40',
    TBD: 'text-slate-400 bg-slate-900 border-slate-700',
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-cyan-500/30 bg-gradient-to-b from-[#09111e] via-[#060b14] to-[#04060a] p-5 sm:p-7 shadow-[0_0_40px_rgba(6,182,212,0.1)]">
      {/* Background Graphic Watermark */}
      <div className="pointer-events-none absolute -right-16 -bottom-16 w-80 h-80 rounded-full bg-cyan-500/5 blur-3xl" />
      <div className="pointer-events-none absolute -top-12 -left-12 w-64 h-64 rounded-full bg-blue-500/5 blur-3xl" />

      {/* Top Banner: Status, Mission Badge, Weather */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-950/80 pb-4">
        <div className="flex items-center space-x-2.5">
          <span className="flex items-center justify-center w-7 h-7 rounded bg-slate-900 border border-slate-700 text-sm">
            {launch.agency.logoBadge || '🚀'}
          </span>
          <span className="font-mono-telemetry text-xs uppercase tracking-widest text-cyan-400 font-semibold">
            {launch.agency.name} • {launch.agency.countryCode}
          </span>
          <span className="text-slate-600">•</span>
          <span
            className={`px-2.5 py-0.5 rounded text-[11px] font-mono-telemetry font-bold uppercase tracking-wider border ${
              statusColorMap[launch.status.code] || 'text-cyan-400'
            }`}
          >
            {launch.status.code === 'GO' ? '● GO FOR LAUNCH' : launch.status.name}
          </span>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono-telemetry">
          {launch.probability !== undefined && launch.probability !== null && (
            <span className="flex items-center space-x-1 px-2 py-0.5 rounded border border-emerald-500/30 bg-emerald-950/30 text-emerald-300">
              <Shield className="w-3 h-3 text-emerald-400" />
              <span>WEATHER: {launch.probability}% GO</span>
            </span>
          )}
          <span className="px-2 py-0.5 rounded border border-slate-800 bg-[#090d16] text-slate-400">
            ORBIT: <strong className="text-slate-200">{launch.mission.orbit.abbrev}</strong>
          </span>
        </div>
      </div>

      {/* Main Grid: Countdown & Flight Specs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-center">
        {/* Left: Mission Identity & Rocket Info */}
        <div className="lg:col-span-6 space-y-3">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono-telemetry text-slate-400">
              <span className="uppercase tracking-wider">PRIMARY VEHICLE:</span>
              <span className="text-cyan-300 font-medium">{launch.rocket.name}</span>
              <span className="text-slate-600">|</span>
              <span>{launch.rocket.variant}</span>
            </div>
            <h1 className="font-display-telemetry text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-100 mt-1 tracking-tight">
              {launch.name}
            </h1>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed">
            {launch.mission.description}
          </p>

          <div className="flex items-center space-x-4 text-xs text-slate-400 font-mono-telemetry pt-1">
            <div className="flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="truncate max-w-[260px] sm:max-w-xs">{launch.pad.name}, {launch.pad.locationName}</span>
            </div>
          </div>

          {/* Quick Vehicle Specs Pills */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="px-2.5 py-1.5 rounded border border-slate-800/80 bg-[#080c14]">
              <div className="flex items-center text-[10px] font-mono-telemetry text-slate-500 uppercase">
                <Layers className="w-3 h-3 mr-1 text-cyan-500" />
                STACK HEIGHT
              </div>
              <div className="text-sm font-mono-telemetry font-bold text-slate-200">
                {launch.rocket.heightM}m <span className="text-[10px] text-slate-500 font-normal">({launch.rocket.diameterM}m dia)</span>
              </div>
            </div>

            <div className="px-2.5 py-1.5 rounded border border-slate-800/80 bg-[#080c14]">
              <div className="flex items-center text-[10px] font-mono-telemetry text-slate-500 uppercase">
                <Flame className="w-3 h-3 mr-1 text-amber-500" />
                TOTAL THRUST
              </div>
              <div className="text-sm font-mono-telemetry font-bold text-slate-200">
                {(launch.rocket.totalThrustKn / 1000).toFixed(1)} MN
              </div>
            </div>

            <div className="px-2.5 py-1.5 rounded border border-slate-800/80 bg-[#080c14]">
              <div className="flex items-center text-[10px] font-mono-telemetry text-slate-500 uppercase">
                <Gauge className="w-3 h-3 mr-1 text-emerald-500" />
                PAYLOAD (LEO)
              </div>
              <div className="text-sm font-mono-telemetry font-bold text-slate-200">
                {(launch.rocket.leoCapacityKg / 1000).toFixed(1)}t
              </div>
            </div>
          </div>
        </div>

        {/* Right: Immersive Countdown Display Console */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center p-4 sm:p-5 rounded-xl border border-cyan-500/20 bg-[#03060c]/80 shadow-inner">
          <div className="flex items-center justify-between w-full mb-3 px-1">
            <span className="font-mono-telemetry text-[11px] font-semibold uppercase tracking-widest text-cyan-400 flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
              <span>{time.isPast ? 'MISSION TIME ELAPSED (T+)' : 'TERMINAL COUNTDOWN (T-)'}</span>
            </span>
            <span className="text-[11px] font-mono-telemetry text-slate-400">
              NET: {new Date(launch.net).toUTCString().replace('GMT', 'UTC')}
            </span>
          </div>

          {/* Big Digital Countdown Clock */}
          <div className="grid grid-cols-4 gap-2 sm:gap-3 w-full my-1">
            <div className="flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-lg border border-slate-800 bg-[#070b14]">
              <span className="font-mono-telemetry text-2xl sm:text-4xl font-bold tracking-tight text-slate-100 glow-cyan">
                {String(time.days).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[10px] font-mono-telemetry uppercase text-slate-500 mt-1">DAYS</span>
            </div>

            <div className="flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-lg border border-slate-800 bg-[#070b14]">
              <span className="font-mono-telemetry text-2xl sm:text-4xl font-bold tracking-tight text-slate-100 glow-cyan">
                {String(time.hours).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[10px] font-mono-telemetry uppercase text-slate-500 mt-1">HOURS</span>
            </div>

            <div className="flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-lg border border-slate-800 bg-[#070b14]">
              <span className="font-mono-telemetry text-2xl sm:text-4xl font-bold tracking-tight text-slate-100 glow-cyan">
                {String(time.minutes).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[10px] font-mono-telemetry uppercase text-slate-500 mt-1">MINS</span>
            </div>

            <div className="flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-lg border border-cyan-500/40 bg-[#070f1e] shadow-[0_0_12px_rgba(6,182,212,0.15)]">
              <span className="font-mono-telemetry text-2xl sm:text-4xl font-bold tracking-tight text-cyan-400 glow-cyan animate-pulse">
                {String(time.seconds).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[10px] font-mono-telemetry uppercase text-cyan-500 mt-1 font-semibold">SECS</span>
            </div>
          </div>

          {/* Action CTAs: Arm Push Notifications & View Vehicle Dossier */}
          <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full mt-4">
            <button
              id={`arm-hero-sub-${launch.id}`}
              onClick={handleToggleSub}
              className={`w-full sm:flex-1 flex items-center justify-center space-x-2 py-2.5 px-4 rounded-lg text-xs font-mono-telemetry font-semibold tracking-wider uppercase transition-all ${
                isSubscribed
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                  : 'bg-cyan-500 text-black hover:bg-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
              }`}
            >
              {isSubscribed ? (
                <>
                  <BellRing className="w-4 h-4 text-emerald-400 animate-bounce" />
                  <span>ALERTS ARMED (ACTIVE)</span>
                </>
              ) : (
                <>
                  <Bell className="w-4 h-4" />
                  <span>ARM PUSH ALERTS</span>
                </>
              )}
            </button>

            <button
              id={`view-specs-${launch.id}`}
              onClick={() => onSelectLaunch(launch)}
              className="w-full sm:w-auto flex items-center justify-center space-x-1.5 py-2.5 px-4 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-mono-telemetry uppercase tracking-wider transition-colors"
            >
              <span>MISSION DOSSIER & SPECS</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Mission Flight Milestones Timeline Preview */}
      <div className="mt-6 pt-4 border-t border-slate-900">
        <div className="flex items-center justify-between text-[11px] font-mono-telemetry text-slate-400 mb-2">
          <span className="uppercase tracking-wider flex items-center space-x-1 text-slate-300">
            <span>PLANNED FLIGHT TRAJECTORY PROFILE</span>
          </span>
          <span className="text-[10px] text-slate-500">AUTONOMOUS RANGE TELEMETRY</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
          {launch.flightProfile.slice(0, 6).map((step, idx) => (
            <div
              key={idx}
              className="p-2 rounded border border-slate-800/80 bg-[#080c14] hover:border-cyan-500/30 transition-colors"
            >
              <div className="flex items-center justify-between text-[10px] font-mono-telemetry text-cyan-400 font-semibold">
                <span>T{step.timeSec >= 0 ? `+${step.timeSec}s` : `${step.timeSec}s`}</span>
                <span className="text-slate-500">{step.altitudeKm} km</span>
              </div>
              <div className="text-xs font-medium text-slate-200 truncate mt-0.5">
                {step.event}
              </div>
              <div className="text-[10px] font-mono-telemetry text-slate-400 mt-0.5">
                {step.speedKmh.toLocaleString()} km/h
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
