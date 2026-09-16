import React, { useState, useEffect } from 'react';
import { LaunchItem } from '../types';
import { Bell, BellRing, MapPin, Gauge, ChevronRight, CheckCircle2, ShieldAlert, Calendar, Clock } from 'lucide-react';
import { notificationManager } from '../services/notificationService';

interface LaunchCardProps {
  launch: LaunchItem;
  onSelectLaunch: (launch: LaunchItem) => void;
  onSetAsFeatured: (launch: LaunchItem) => void;
  isFeatured: boolean;
}

export const LaunchCard: React.FC<LaunchCardProps> = ({
  launch,
  onSelectLaunch,
  onSetAsFeatured,
  isFeatured,
}) => {
  const [countdownText, setCountdownText] = useState<string>('');
  const [isPast, setIsPast] = useState<boolean>(false);
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);

  // Format launch target Date & Time
  const launchDate = new Date(launch.net);
  const isValidDate = !isNaN(launchDate.getTime());
  const utcDateStr = isValidDate
    ? launchDate.toLocaleDateString('en-US', {
        timeZone: 'UTC',
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Date TBD';
  const utcTimeStr = isValidDate
    ? launchDate.toLocaleTimeString('en-US', {
        timeZone: 'UTC',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }) + ' UTC'
    : 'Time TBD';
  const localTimeStr = isValidDate
    ? launchDate.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  useEffect(() => {
    setIsSubscribed(notificationManager.isSubscribed(launch.id));
    const unsub = notificationManager.subscribeListener(() => {
      setIsSubscribed(notificationManager.isSubscribed(launch.id));
    });
    return unsub;
  }, [launch.id]);

  useEffect(() => {
    const updateCountdown = () => {
      const target = new Date(launch.net).getTime();
      const now = Date.now();
      const diff = target - now;

      if (diff <= 0) {
        setIsPast(true);
        const elapsed = Math.abs(diff);
        const hours = Math.floor(elapsed / (1000 * 60 * 60));
        const minutes = Math.floor((elapsed / (1000 * 60)) % 60);
        const seconds = Math.floor((elapsed / 1000) % 60);
        setCountdownText(`T+ ${hours}h ${minutes}m ${seconds}s`);
      } else {
        setIsPast(false);
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);

        if (days > 0) {
          setCountdownText(`T- ${days}d ${hours}h ${minutes}m ${seconds}s`);
        } else {
          setCountdownText(`T- ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
        }
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [launch.net]);

  const handleToggleSub = (e: React.MouseEvent) => {
    e.stopPropagation();
    const state = notificationManager.toggleSubscription(launch);
    setIsSubscribed(state);
  };

  const statusBadge = {
    GO: 'bg-emerald-950/40 text-emerald-400 border-emerald-500/40',
    HOLD: 'bg-amber-950/40 text-amber-400 border-amber-500/40',
    SCRUB: 'bg-red-950/40 text-red-400 border-red-500/40',
    ACTIVE: 'bg-cyan-950/40 text-cyan-400 border-cyan-500/40',
    SUCCESS: 'bg-emerald-950/40 text-emerald-400 border-emerald-500/40',
    TBD: 'bg-slate-900 text-slate-400 border-slate-700',
  }[launch.status.code];

  return (
    <div
      onClick={() => onSelectLaunch(launch)}
      className={`group relative flex flex-col justify-between rounded-xl border bg-[#060a12] p-5 cursor-pointer transition-all duration-200 hover:border-cyan-500/50 hover:bg-[#080e1a] hover:shadow-[0_0_25px_rgba(6,182,212,0.12)] ${
        isFeatured ? 'border-cyan-500/50 ring-1 ring-cyan-500/30' : 'border-slate-800'
      }`}
    >
      <div>
        {/* Top Header: Agency & Status Badge & Quick Sub */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center space-x-2">
            <span className="flex items-center justify-center w-6 h-6 rounded bg-slate-900 border border-slate-700 text-xs">
              {launch.agency.logoBadge || '🚀'}
            </span>
            <span className="text-xs font-mono-telemetry font-semibold text-cyan-400 uppercase tracking-wider">
              {launch.agency.name}
            </span>
            <span className="text-[10px] font-mono-telemetry text-slate-500">
              ({launch.agency.countryCode})
            </span>
          </div>

          <div className="flex items-center space-x-1.5">
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-mono-telemetry font-bold uppercase tracking-wider border ${statusBadge}`}
            >
              {launch.status.code === 'GO' ? '● GO' : launch.status.name}
            </span>

            <button
              id={`card-sub-${launch.id}`}
              onClick={handleToggleSub}
              title={isSubscribed ? 'Notifications armed for this launch' : 'Arm push notifications for countdown'}
              className={`p-1.5 rounded border transition-colors ${
                isSubscribed
                  ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-400'
                  : 'border-slate-800 bg-[#090d16] text-slate-500 hover:text-cyan-400 hover:border-slate-700'
              }`}
            >
              {isSubscribed ? <BellRing className="w-3.5 h-3.5 animate-pulse" /> : <Bell className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Mission Title & Rocket Vehicle */}
        <div className="mb-2.5 flex items-start justify-between gap-2">
          <div>
            <div className="text-xs font-mono-telemetry text-slate-400 mb-0.5">
              {launch.rocket.name} • <span className="text-slate-500">{launch.rocket.variant}</span>
            </div>
            <h3 className="font-display-telemetry text-lg font-bold text-slate-100 group-hover:text-cyan-300 transition-colors line-clamp-1">
              {launch.name}
            </h3>
          </div>
          {launch.missionPatchUrl && (
            <div className="shrink-0 w-9 h-9 rounded-lg bg-slate-900 border border-slate-700/80 p-1 flex items-center justify-center overflow-hidden">
              <img
                src={launch.missionPatchUrl}
                alt="Mission patch"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
          )}
        </div>

        {/* Mission Description excerpt */}
        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-3">
          {launch.mission.description}
        </p>

        {/* Date & Time, Location and Orbit Metadata */}
        <div className="space-y-2 text-xs font-mono-telemetry text-slate-400 mb-4 pt-2.5 border-t border-slate-900">
          {/* Target Launch Date & Time */}
          <div className="flex items-center justify-between p-2 rounded-lg bg-[#040711] border border-cyan-950/70 text-slate-200">
            <div className="flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="font-semibold text-slate-100">{utcDateStr}</span>
            </div>
            <div className="flex items-center space-x-1.5 text-cyan-300">
              <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="font-semibold">{utcTimeStr}</span>
              {localTimeStr && (
                <span className="text-[10px] text-slate-500 hidden sm:inline">({localTimeStr})</span>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-1.5">
            <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">{launch.pad.name}, {launch.pad.locationName}</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-500">TARGET ORBIT:</span>
            <span className="px-1.5 py-0.2 rounded bg-slate-900 text-slate-300 border border-slate-800">
              {launch.mission.orbit.name} ({launch.mission.orbit.abbrev})
            </span>
          </div>
          {launch.probability !== undefined && launch.probability !== null && (
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-500">WEATHER PROBABILITY:</span>
              <span className="text-emerald-400 font-semibold">{launch.probability}% GO</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Footer: Live Countdown Ticker & Action Button */}
      <div className="pt-3 border-t border-slate-900/90 flex items-center justify-between">
        <div>
          <div className="text-[9px] font-mono-telemetry uppercase text-slate-500">
            {isPast ? 'MISSION ELAPSED' : 'COUNTDOWN'}
          </div>
          <div className="text-sm font-mono-telemetry font-bold text-cyan-400 glow-cyan">
            {countdownText || 'T- 00:00:00'}
          </div>
        </div>

        <div className="flex items-center space-x-1">
          {!isFeatured && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSetAsFeatured(launch);
              }}
              title="Track in primary top countdown console"
              className="text-[10px] font-mono-telemetry text-slate-400 hover:text-cyan-400 px-2 py-1 rounded hover:bg-slate-800 transition-colors"
            >
              TRACK
            </button>
          )}
          <span className="flex items-center text-xs font-mono-telemetry text-cyan-400 group-hover:translate-x-1 transition-transform">
            <span>SPECS</span>
            <ChevronRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </div>
  );
};
