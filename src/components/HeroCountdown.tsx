import React, { useState, useEffect } from 'react';
import { LaunchItem, TimeDisplayMode, UserGeoLocation } from '../types';
import { Bell, BellRing, MapPin, Gauge, Shield, ArrowUpRight, Flame, Layers, Globe, Clock } from 'lucide-react';
import { notificationManager } from '../services/notificationService';
import { soundEffects } from '../services/soundEffects';
import { formatLaunchTimes } from '../services/geoTimezoneService';

interface HeroCountdownProps {
  launch: LaunchItem;
  onSelectLaunch: (launch: LaunchItem) => void;
  timeMode: TimeDisplayMode;
  onTimeModeChange: (mode: TimeDisplayMode) => void;
  userLocation: UserGeoLocation;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
  totalSeconds: number;
}

export const HeroCountdown: React.FC<HeroCountdownProps> = ({
  launch,
  onSelectLaunch,
  timeMode,
  onTimeModeChange,
  userLocation,
}) => {
  const [time, setTime] = useState<TimeRemaining>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
    totalSeconds: 0,
  });
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);

  const formattedTimes = formatLaunchTimes(launch.net, timeMode, userLocation);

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
          <span className="px-2 py-0.5 rounded border border-slate-800 bg-[#090d16] text-slate-400 inline-flex items-center space-x-1.5">
            <span>TARGET ORBIT:</span>
            <strong className="text-slate-200">{launch.mission.orbit.name} <span className="text-cyan-400">({launch.mission.orbit.abbrev})</span></strong>
          </span>
        </div>
      </div>

      {/* Main Grid: Countdown & Flight Specs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-center">
        {/* Left: Mission Identity & Rocket Info */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-start space-x-3.5">
            {launch.missionPatchUrl && (
              <div className="shrink-0 w-14 h-14 rounded-xl bg-slate-900 border border-cyan-500/30 p-1.5 flex items-center justify-center overflow-hidden shadow-[0_0_15px_rgba(6,182,212,0.15)] mt-1">
                <img
                  src={launch.missionPatchUrl}
                  alt={`${launch.name} patch`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full mb-3 px-1 gap-2">
            <span className="font-mono-telemetry text-[11px] font-semibold uppercase tracking-widest text-cyan-400 flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
              <span>{time.isPast ? 'MISSION TIME ELAPSED (T+)' : 'TERMINAL COUNTDOWN (T-)'}</span>
            </span>

            {/* Dual Time Info & Quick Switcher */}
            <div className="flex items-center space-x-2 text-[11px] font-mono-telemetry">
              <div className="text-right">
                <div className="text-slate-200 font-semibold flex items-center space-x-1 justify-end">
                  <Clock className="w-3 h-3 text-cyan-400" />
                  <span>NET: {formattedTimes.primaryDate}, {formattedTimes.primaryTime}</span>
                </div>
                <div className="text-[10px] text-slate-500">
                  {timeMode === 'utc' ? 'Alternative:' : 'UTC Zulu:'} {formattedTimes.secondaryDate}, {formattedTimes.secondaryTime}
                </div>
              </div>

              <button
                id="hero-toggle-time-btn"
                onClick={() => {
                  soundEffects.playTelemetryPing();
                  onTimeModeChange(timeMode === 'utc' ? 'user' : 'utc');
                }}
                title={timeMode === 'utc' ? `Switch to ${userLocation.country} local time` : 'Switch to UTC Zulu time'}
                className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 text-[10px] text-cyan-300 font-bold uppercase transition-colors shrink-0"
              >
                {timeMode === 'utc' ? `→ ${userLocation.countryCode || 'LOCAL'}` : '→ UTC'}
              </button>
            </div>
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
              className="w-full sm:w-auto flex items-center justify-center space-x-1.5 py-2.5 px-4 rounded-lg border border-cyan-500/40 bg-slate-900/90 hover:bg-slate-800 text-slate-200 text-xs font-mono-telemetry uppercase tracking-wider transition-colors shadow-[0_0_15px_rgba(6,182,212,0.15)]"
            >
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>EXPLODED BLUEPRINT & SPECS</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
