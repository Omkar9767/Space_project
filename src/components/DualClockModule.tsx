import React, { useState, useEffect } from 'react';
import { Globe, MapPin, Check, RefreshCw, Radio, Clock, ChevronDown, ShieldCheck } from 'lucide-react';
import { TimeDisplayMode, UserGeoLocation } from '../types';
import { geoTimezoneManager } from '../services/geoTimezoneService';
import { soundEffects } from '../services/soundEffects';

interface DualClockModuleProps {
  timeMode: TimeDisplayMode;
  onTimeModeChange: (mode: TimeDisplayMode) => void;
  userLocation: UserGeoLocation;
  compact?: boolean;
}

export const DualClockModule: React.FC<DualClockModuleProps> = ({
  timeMode,
  onTimeModeChange,
  userLocation,
  compact = false,
}) => {
  const [utcTime, setUtcTime] = useState<string>('');
  const [userTime, setUserTime] = useState<string>('');
  const [isDetecting, setIsDetecting] = useState<boolean>(false);
  const [showLocationDetails, setShowLocationDetails] = useState<boolean>(false);

  useEffect(() => {
    const tick = () => {
      const now = new Date();

      // 1. UTC Clock
      const utcHours = String(now.getUTCHours()).padStart(2, '0');
      const utcMins = String(now.getUTCMinutes()).padStart(2, '0');
      const utcSecs = String(now.getUTCSeconds()).padStart(2, '0');
      setUtcTime(`${utcHours}:${utcMins}:${utcSecs} UTC`);

      // 2. User Clock (based on detected timezone)
      const tz = userLocation.timezone || 'UTC';
      try {
        const timeFormatted = now.toLocaleTimeString('en-US', {
          timeZone: tz,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        });
        setUserTime(timeFormatted);
      } catch {
        const localH = String(now.getHours()).padStart(2, '0');
        const localM = String(now.getMinutes()).padStart(2, '0');
        const localS = String(now.getSeconds()).padStart(2, '0');
        setUserTime(`${localH}:${localM}:${localS}`);
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [userLocation.timezone]);

  const handleSwitchMode = (mode: TimeDisplayMode) => {
    if (mode !== timeMode) {
      soundEffects.playTelemetryPing();
      onTimeModeChange(mode);
    }
  };

  const handleRefreshGeo = async () => {
    setIsDetecting(true);
    soundEffects.playTelemetryPing();
    await geoTimezoneManager.detectLocationFromIp(true);
    setIsDetecting(false);
  };

  // Compact layout (used inside Navbar)
  if (compact) {
    return (
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* SECTION 1: UTC CLOCK */}
        <button
          id="navbar-utc-clock-btn"
          onClick={() => handleSwitchMode('utc')}
          title="Switch all launches to UTC (Zulu) Time"
          className={`group relative flex flex-col items-start px-2 sm:px-2.5 py-1 rounded-lg border text-left transition-all ${
            timeMode === 'utc'
              ? 'bg-cyan-950/60 border-cyan-400 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.3)] ring-1 ring-cyan-500/40'
              : 'bg-[#090d16] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center space-x-1 text-[9px] font-mono-telemetry uppercase tracking-wider">
            <Globe className={`w-2.5 h-2.5 ${timeMode === 'utc' ? 'text-cyan-400' : 'text-slate-500'}`} />
            <span className={timeMode === 'utc' ? 'text-cyan-300 font-bold' : 'text-slate-400'}>
              1. UTC CLOCK
            </span>
            {timeMode === 'utc' && (
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping ml-0.5" />
            )}
          </div>
          <span className="text-[11px] sm:text-xs font-mono-telemetry font-bold text-emerald-400 tracking-wider">
            {utcTime || '00:00:00 UTC'}
          </span>
          {timeMode === 'utc' && (
            <span className="hidden xl:inline text-[8px] font-mono-telemetry text-cyan-400/80 -mt-0.5">
              ACTIVE FOR LAUNCHES
            </span>
          )}
        </button>

        {/* SECTION 2: USER IP-DETECTED CLOCK */}
        <button
          id="navbar-user-clock-btn"
          onClick={() => handleSwitchMode('user')}
          title={`Switch all launches to detected user location: ${userLocation.country} (${userLocation.timezone})`}
          className={`group relative flex flex-col items-start px-2 sm:px-2.5 py-1 rounded-lg border text-left transition-all ${
            timeMode === 'user'
              ? 'bg-cyan-950/60 border-cyan-400 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.3)] ring-1 ring-cyan-500/40'
              : 'bg-[#090d16] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center space-x-1 text-[9px] font-mono-telemetry uppercase tracking-wider">
            <span>{userLocation.flagEmoji || '📍'}</span>
            <span className={timeMode === 'user' ? 'text-cyan-300 font-bold' : 'text-slate-400'}>
              2. {userLocation.countryCode || userLocation.country || 'USER'} TIME
            </span>
            {timeMode === 'user' && (
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping ml-0.5" />
            )}
          </div>
          <div className="flex items-center space-x-1 text-[11px] sm:text-xs font-mono-telemetry font-bold text-cyan-300 tracking-wider">
            <span>{userTime || '00:00:00'}</span>
            <span className="text-[9px] font-normal text-slate-400 uppercase">
              {userLocation.timezoneAbbr || 'LOCAL'}
            </span>
          </div>
          {timeMode === 'user' && (
            <span className="hidden xl:inline text-[8px] font-mono-telemetry text-cyan-400/80 -mt-0.5">
              ACTIVE FOR LAUNCHES
            </span>
          )}
        </button>
      </div>
    );
  }

  // Full Aerospace HUD Banner format
  return (
    <div className="p-3 sm:p-4 rounded-xl border border-slate-800/90 bg-gradient-to-r from-[#070c16] via-[#050912] to-[#080d18] shadow-lg">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: Telemetry Clocks Section Title & Country IP Badge */}
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Clock className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h4 className="text-xs font-display-telemetry font-bold uppercase tracking-wider text-slate-200">
                CHRONOMETRIC TELEMETRY CONSOLE
              </h4>
              <span className="px-1.5 py-0.2 rounded bg-cyan-950/60 border border-cyan-500/30 text-[9px] font-mono-telemetry text-cyan-300">
                DUAL TIMINGS
              </span>
            </div>
            <p className="text-[11px] font-mono-telemetry text-slate-400 flex items-center space-x-1.5 mt-0.5">
              <span>Detected Location:</span>
              <span className="text-slate-200 font-semibold flex items-center space-x-1">
                <span>{userLocation.flagEmoji}</span>
                <span>{userLocation.country}</span>
                {userLocation.city && <span className="text-slate-400">({userLocation.city})</span>}
              </span>
              <span className="text-slate-500">•</span>
              <span className="text-cyan-400">{userLocation.timezone}</span>
            </p>
          </div>
        </div>

        {/* Center & Right: Dual Clocks Cards & Instant Switcher Option */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          {/* SECTION 1: UTC CLOCK */}
          <div
            id="dual-clock-section-utc"
            onClick={() => handleSwitchMode('utc')}
            role="button"
            tabIndex={0}
            className={`cursor-pointer flex-1 sm:flex-initial flex items-center space-x-3 px-3.5 py-2 rounded-xl border transition-all ${
              timeMode === 'utc'
                ? 'bg-cyan-950/50 border-cyan-400 ring-1 ring-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                : 'bg-[#090d16] border-slate-800 hover:border-slate-700 opacity-80 hover:opacity-100'
            }`}
          >
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-950/50 border border-emerald-500/30 text-emerald-400">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5 text-[10px] font-mono-telemetry uppercase text-slate-400">
                <span className="font-bold text-slate-200">1. UTC CLOCK</span>
                <span className="text-emerald-400 font-semibold">(ZULU)</span>
                {timeMode === 'utc' && (
                  <span className="flex items-center text-[9px] text-cyan-400 font-bold bg-cyan-950 px-1 rounded border border-cyan-500/40 ml-1">
                    <Check className="w-2.5 h-2.5 mr-0.5" /> ACTIVE
                  </span>
                )}
              </div>
              <div className="text-sm font-mono-telemetry font-bold text-emerald-400 tracking-wider">
                {utcTime || '00:00:00 UTC'}
              </div>
            </div>
          </div>

          {/* SECTION 2: USER IP CLOCK */}
          <div
            id="dual-clock-section-user"
            onClick={() => handleSwitchMode('user')}
            role="button"
            tabIndex={0}
            className={`cursor-pointer flex-1 sm:flex-initial flex items-center space-x-3 px-3.5 py-2 rounded-xl border transition-all ${
              timeMode === 'user'
                ? 'bg-cyan-950/50 border-cyan-400 ring-1 ring-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                : 'bg-[#090d16] border-slate-800 hover:border-slate-700 opacity-80 hover:opacity-100'
            }`}
          >
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-cyan-950/50 border border-cyan-500/30 text-cyan-400 text-base">
              {userLocation.flagEmoji || '📍'}
            </div>
            <div>
              <div className="flex items-center space-x-1.5 text-[10px] font-mono-telemetry uppercase text-slate-400">
                <span className="font-bold text-slate-200">2. USER CLOCK</span>
                <span className="text-cyan-400 font-semibold">({userLocation.countryCode || 'LOCAL'})</span>
                {timeMode === 'user' && (
                  <span className="flex items-center text-[9px] text-cyan-400 font-bold bg-cyan-950 px-1 rounded border border-cyan-500/40 ml-1">
                    <Check className="w-2.5 h-2.5 mr-0.5" /> ACTIVE
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-1.5 text-sm font-mono-telemetry font-bold text-cyan-300 tracking-wider">
                <span>{userTime || '00:00:00'}</span>
                <span className="text-[10px] text-slate-400 font-normal">
                  {userLocation.timezoneAbbr || 'LOCAL'}
                </span>
              </div>
            </div>
          </div>

          {/* Master Switcher Toggle for All Launches */}
          <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-1 p-1 rounded-xl bg-black/60 border border-slate-800">
            <button
              id="switch-to-utc-btn"
              onClick={() => handleSwitchMode('utc')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-telemetry font-bold uppercase tracking-wider transition-all ${
                timeMode === 'utc'
                  ? 'bg-cyan-500 text-black shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>UTC MODE</span>
            </button>

            <button
              id="switch-to-user-btn"
              onClick={() => handleSwitchMode('user')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-telemetry font-bold uppercase tracking-wider transition-all ${
                timeMode === 'user'
                  ? 'bg-cyan-500 text-black shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{userLocation.flagEmoji || '📍'}</span>
              <span>MY TIME ({userLocation.countryCode || 'LOCAL'})</span>
            </button>

            <button
              onClick={handleRefreshGeo}
              title="Re-sync location and timezone detection"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-900 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isDetecting ? 'animate-spin text-cyan-400' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
