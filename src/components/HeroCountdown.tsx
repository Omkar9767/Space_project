import React, { useState, useEffect } from 'react';
import { LaunchItem, TimeDisplayMode, UserGeoLocation, DailyThemeData } from '../types';
import { Bell, BellRing, MapPin, Gauge, Shield, ArrowUpRight, Flame, Layers, Globe, Clock, Sparkles, Wrench, Eye, Video, ExternalLink } from 'lucide-react';
import { notificationManager } from '../services/notificationService';
import { soundEffects } from '../services/soundEffects';
import { formatLaunchTimes } from '../services/geoTimezoneService';

interface HeroCountdownProps {
  launch: LaunchItem;
  onSelectLaunch: (launch: LaunchItem) => void;
  timeMode: TimeDisplayMode;
  onTimeModeChange: (mode: TimeDisplayMode) => void;
  userLocation: UserGeoLocation;
  themeData?: DailyThemeData;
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
  themeData,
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

  const livestreamUrl =
    launch.webcastUrl ||
    (launch.videoUrls && launch.videoUrls.length > 0 ? launch.videoUrls[0].url : null) ||
    `https://www.youtube.com/results?search_query=${encodeURIComponent(`${launch.agency.shortCode || launch.agency.name} ${launch.name} launch livestream`)}`;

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

  const activeThemeId = themeData?.id || 'default';

  // Dynamic layout theme containers and glows
  const themeCardStyles = {
    default: {
      outer: 'border-cyan-500/30 bg-gradient-to-b from-[#09111e] via-[#060b14] to-[#04060a] shadow-[0_0_40px_rgba(6,182,212,0.1)]',
      glow1: 'bg-cyan-500/5',
      glow2: 'bg-blue-500/5',
      accentText: 'text-cyan-400',
      taglineBadge: 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300',
      countdownBorder: 'border-cyan-500/20 bg-[#03060c]/80',
      countdownGlow: 'glow-cyan text-slate-100',
      secBox: 'border-cyan-500/40 bg-[#070f1e] text-cyan-400 glow-cyan',
      secLabel: 'text-cyan-500',
      btnPrimary: 'bg-cyan-500 text-black hover:bg-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]',
      btnSecondary: 'border-cyan-500/40 bg-slate-900/90 hover:bg-slate-800 text-slate-200 shadow-[0_0_15px_rgba(6,182,212,0.15)]',
      borderLine: 'border-cyan-950/80',
      patchBorder: 'border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]',
    },
    deep_cosmos: {
      outer: 'border-indigo-500/50 bg-gradient-to-b from-[#0c0924] via-[#07051a] to-[#04020e] shadow-[0_0_50px_rgba(129,140,248,0.18)]',
      glow1: 'bg-indigo-500/10',
      glow2: 'bg-purple-500/10',
      accentText: 'text-indigo-400',
      taglineBadge: 'bg-indigo-950/80 border-indigo-500/50 text-indigo-300',
      countdownBorder: 'border-indigo-500/30 bg-[#050314]/90',
      countdownGlow: 'glow-indigo text-indigo-100',
      secBox: 'border-indigo-500/50 bg-[#140b30] text-indigo-300 glow-indigo',
      secLabel: 'text-indigo-400',
      btnPrimary: 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-[0_0_20px_rgba(129,140,248,0.4)]',
      btnSecondary: 'border-indigo-500/50 bg-slate-900/90 hover:bg-indigo-950/60 text-indigo-200 shadow-[0_0_15px_rgba(129,140,248,0.2)]',
      borderLine: 'border-indigo-950/80',
      patchBorder: 'border-indigo-500/40 shadow-[0_0_15px_rgba(129,140,248,0.25)]',
    },
    rocket_tech: {
      outer: 'border-amber-500/50 bg-gradient-to-b from-[#14100b] via-[#0c0d12] to-[#06080d] shadow-[0_0_50px_rgba(245,158,11,0.15)]',
      glow1: 'bg-amber-500/10',
      glow2: 'bg-orange-500/8',
      accentText: 'text-amber-400',
      taglineBadge: 'bg-amber-950/80 border-amber-500/50 text-amber-300',
      countdownBorder: 'border-amber-500/30 bg-[#080a10]/95',
      countdownGlow: 'glow-amber text-amber-100',
      secBox: 'border-amber-500/50 bg-[#221206] text-amber-400 glow-amber',
      secLabel: 'text-amber-500',
      btnPrimary: 'bg-amber-500 text-black hover:bg-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.4)]',
      btnSecondary: 'border-amber-500/50 bg-slate-900/90 hover:bg-amber-950/60 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.2)]',
      borderLine: 'border-amber-950/80',
      patchBorder: 'border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.25)]',
    },
    telescope_imagery: {
      outer: 'border-amber-400/50 bg-gradient-to-b from-[#160b18] via-[#0d0614] to-[#050208] shadow-[0_0_50px_rgba(251,191,36,0.18)]',
      glow1: 'bg-amber-400/10',
      glow2: 'bg-rose-500/10',
      accentText: 'text-amber-300',
      taglineBadge: 'bg-amber-950/80 border-amber-400/50 text-amber-200',
      countdownBorder: 'border-amber-400/30 bg-[#08040f]/95',
      countdownGlow: 'glow-amber text-amber-100',
      secBox: 'border-amber-400/50 bg-[#280f12] text-amber-300 glow-amber',
      secLabel: 'text-amber-400',
      btnPrimary: 'bg-gradient-to-r from-amber-400 to-rose-500 text-black font-bold hover:from-amber-300 hover:to-rose-400 shadow-[0_0_20px_rgba(251,191,36,0.4)]',
      btnSecondary: 'border-amber-400/50 bg-slate-900/90 hover:bg-rose-950/60 text-amber-200 shadow-[0_0_15px_rgba(251,191,36,0.2)]',
      borderLine: 'border-amber-950/80',
      patchBorder: 'border-amber-400/40 shadow-[0_0_15px_rgba(251,191,36,0.25)]',
    },
  }[activeThemeId] || {
    outer: 'border-cyan-500/30 bg-gradient-to-b from-[#09111e] via-[#060b14] to-[#04060a]',
    glow1: 'bg-cyan-500/5',
    glow2: 'bg-blue-500/5',
    accentText: 'text-cyan-400',
    taglineBadge: 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300',
    countdownBorder: 'border-cyan-500/20 bg-[#03060c]/80',
    countdownGlow: 'glow-cyan text-slate-100',
    secBox: 'border-cyan-500/40 bg-[#070f1e] text-cyan-400 glow-cyan',
    secLabel: 'text-cyan-500',
    btnPrimary: 'bg-cyan-500 text-black hover:bg-cyan-400',
    btnSecondary: 'border-cyan-500/40 bg-slate-900/90 text-slate-200',
    borderLine: 'border-cyan-950/80',
    patchBorder: 'border-cyan-500/30',
  };

  return (
    <div className={`relative overflow-hidden rounded-2xl border ${themeCardStyles.outer} p-5 sm:p-7 transition-all duration-500`}>
      {/* Background Graphic Watermark */}
      <div className={`pointer-events-none absolute -right-16 -bottom-16 w-80 h-80 rounded-full ${themeCardStyles.glow1} blur-3xl`} />
      <div className={`pointer-events-none absolute -top-12 -left-12 w-64 h-64 rounded-full ${themeCardStyles.glow2} blur-3xl`} />

      {/* Thematic Reticle / Corner CAD accents */}
      {activeThemeId === 'rocket_tech' && (
        <div className="absolute top-2.5 right-3 text-[9px] font-mono-telemetry text-amber-500/50 select-none">
          [CAD-DWG: VEHICLE_MAIN_STAGE]
        </div>
      )}
      {activeThemeId === 'deep_cosmos' && (
        <div className="absolute top-2.5 right-3 text-[9px] font-mono-telemetry text-indigo-400/60 select-none flex items-center space-x-1">
          <Sparkles className="w-2.5 h-2.5" />
          <span>CELESTIAL TRACKING: ACTIVE</span>
        </div>
      )}
      {activeThemeId === 'telescope_imagery' && (
        <div className="absolute top-2.5 right-3 text-[9px] font-mono-telemetry text-amber-400/60 select-none flex items-center space-x-1">
          <Eye className="w-2.5 h-2.5" />
          <span>DEEP FIELD OPTIC SENSOR LOCK</span>
        </div>
      )}

      {/* Top Banner: Status, Mission Badge, Weather */}
      <div className={`flex flex-wrap items-center justify-between gap-3 border-b ${themeCardStyles.borderLine} pb-4`}>
        <div className="flex items-center space-x-2.5">
          <span className="flex items-center justify-center w-7 h-7 rounded bg-slate-900 border border-slate-700 text-sm">
            {launch.agency.logoBadge || '🚀'}
          </span>
          <span className={`font-mono-telemetry text-xs uppercase tracking-widest ${themeCardStyles.accentText} font-semibold`}>
            {launch.agency.name} • {launch.agency.countryCode}
          </span>
          <span className="text-slate-600">•</span>
          <span
            className={`px-2.5 py-0.5 rounded text-[11px] font-mono-telemetry font-bold uppercase tracking-wider border ${
              statusColorMap[launch.status.code] || themeCardStyles.accentText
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
            <strong className="text-slate-200">
              {launch.mission.orbit.name} <span className={themeCardStyles.accentText}>({launch.mission.orbit.abbrev})</span>
            </strong>
          </span>
        </div>
      </div>

      {/* Main Grid: Countdown & Flight Specs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-center">
        {/* Left: Mission Identity & Rocket Info */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-start space-x-3.5">
            {launch.missionPatchUrl && (
              <div className={`shrink-0 w-14 h-14 rounded-xl bg-slate-900 border ${themeCardStyles.patchBorder} p-1.5 flex items-center justify-center overflow-hidden mt-1`}>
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
                <span className={`${themeCardStyles.accentText} font-medium`}>{launch.rocket.name}</span>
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
              <MapPin className={`w-3.5 h-3.5 ${themeCardStyles.accentText} shrink-0`} />
              <span className="truncate max-w-[260px] sm:max-w-xs">{launch.pad.name}, {launch.pad.locationName}</span>
            </div>
          </div>

          {/* Quick Vehicle Specs Pills */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="px-2.5 py-1.5 rounded-lg border border-slate-800/80 bg-[#080c14]">
              <div className="flex items-center text-[10px] font-mono-telemetry text-slate-500 uppercase">
                <Layers className={`w-3 h-3 mr-1 ${themeCardStyles.accentText}`} />
                STACK HEIGHT
              </div>
              <div className="text-sm font-mono-telemetry font-bold text-slate-200">
                {launch.rocket.heightM}m <span className="text-[10px] text-slate-500 font-normal">({launch.rocket.diameterM}m dia)</span>
              </div>
            </div>

            <div className="px-2.5 py-1.5 rounded-lg border border-slate-800/80 bg-[#080c14]">
              <div className="flex items-center text-[10px] font-mono-telemetry text-slate-500 uppercase">
                <Flame className="w-3 h-3 mr-1 text-amber-500" />
                TOTAL THRUST
              </div>
              <div className="text-sm font-mono-telemetry font-bold text-slate-200">
                {(launch.rocket.totalThrustKn / 1000).toFixed(1)} MN
              </div>
            </div>

            <div className="px-2.5 py-1.5 rounded-lg border border-slate-800/80 bg-[#080c14]">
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
        <div className={`lg:col-span-6 flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl border ${themeCardStyles.countdownBorder} shadow-inner`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full mb-3 px-1 gap-2">
            <span className={`font-mono-telemetry text-[11px] font-semibold uppercase tracking-widest ${themeCardStyles.accentText} flex items-center space-x-1.5`}>
              <span className={`w-2 h-2 rounded-full ${activeThemeId === 'rocket_tech' ? 'bg-amber-400' : activeThemeId === 'deep_cosmos' ? 'bg-indigo-400' : activeThemeId === 'telescope_imagery' ? 'bg-amber-300' : 'bg-cyan-400'} animate-ping`}></span>
              <span>{time.isPast ? 'MISSION TIME ELAPSED (T+)' : 'TERMINAL COUNTDOWN (T-)'}</span>
            </span>

            {/* Dual Time Info & Quick Switcher */}
            <div className="flex items-center space-x-2 text-[11px] font-mono-telemetry">
              <div className="text-right">
                <div className="text-slate-200 font-semibold flex items-center space-x-1 justify-end">
                  <Clock className={`w-3 h-3 ${themeCardStyles.accentText}`} />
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
                className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] text-slate-200 font-bold uppercase transition-colors shrink-0"
              >
                {timeMode === 'utc' ? `→ ${userLocation.countryCode || 'LOCAL'}` : '→ UTC'}
              </button>
            </div>
          </div>

          {/* Big Digital Countdown Clock */}
          <div className="grid grid-cols-4 gap-2 sm:gap-3 w-full my-1">
            <div className="flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl border border-slate-800 bg-[#070b14]">
              <span className={`font-mono-telemetry text-2xl sm:text-4xl font-bold tracking-tight ${themeCardStyles.countdownGlow}`}>
                {String(time.days).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[10px] font-mono-telemetry uppercase text-slate-500 mt-1">DAYS</span>
            </div>

            <div className="flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl border border-slate-800 bg-[#070b14]">
              <span className={`font-mono-telemetry text-2xl sm:text-4xl font-bold tracking-tight ${themeCardStyles.countdownGlow}`}>
                {String(time.hours).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[10px] font-mono-telemetry uppercase text-slate-500 mt-1">HOURS</span>
            </div>

            <div className="flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl border border-slate-800 bg-[#070b14]">
              <span className={`font-mono-telemetry text-2xl sm:text-4xl font-bold tracking-tight ${themeCardStyles.countdownGlow}`}>
                {String(time.minutes).padStart(2, '0')}
              </span>
              <span className="text-[9px] sm:text-[10px] font-mono-telemetry uppercase text-slate-500 mt-1">MINS</span>
            </div>

            <div className={`flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl border ${themeCardStyles.secBox}`}>
              <span className="font-mono-telemetry text-2xl sm:text-4xl font-bold tracking-tight animate-pulse">
                {String(time.seconds).padStart(2, '0')}
              </span>
              <span className={`text-[9px] sm:text-[10px] font-mono-telemetry uppercase mt-1 font-semibold ${themeCardStyles.secLabel}`}>SECS</span>
            </div>
          </div>

          {/* Action CTAs: Arm Push Notifications & View Vehicle Dossier */}
          <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full mt-4">
            <button
              id={`arm-hero-sub-${launch.id}`}
              onClick={handleToggleSub}
              className={`w-full sm:flex-1 flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-mono-telemetry font-semibold tracking-wider uppercase transition-all ${
                isSubscribed
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                  : themeCardStyles.btnPrimary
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

            <a
              href={livestreamUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => soundEffects.playTelemetryPing()}
              title={`Watch live broadcast for ${launch.name} in a new tab`}
              className="w-full sm:w-auto flex items-center justify-center space-x-1.5 py-2.5 px-4 rounded-xl border border-red-500/50 bg-gradient-to-r from-red-950/60 to-red-900/40 hover:from-red-900/60 hover:to-red-800/50 text-red-200 hover:text-white text-xs font-mono-telemetry uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(239,68,68,0.2)] group/hero-stream"
            >
              <span className="relative flex h-2 w-2 mr-1">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              <Video className="w-3.5 h-3.5 text-red-400" />
              <span>WATCH LIVESTREAM</span>
              <ExternalLink className="w-3 h-3 group-hover/hero-stream:translate-x-0.5 transition-transform" />
            </a>

            <button
              id={`view-specs-${launch.id}`}
              onClick={() => onSelectLaunch(launch)}
              className={`w-full sm:w-auto flex items-center justify-center space-x-1.5 py-2.5 px-4 rounded-xl border ${themeCardStyles.btnSecondary} text-xs font-mono-telemetry uppercase tracking-wider transition-colors`}
            >
              <Layers className={`w-3.5 h-3.5 ${themeCardStyles.accentText}`} />
              <span>EXPLODED BLUEPRINT & SPECS</span>
              <ArrowUpRight className={`w-3.5 h-3.5 ${themeCardStyles.accentText}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
