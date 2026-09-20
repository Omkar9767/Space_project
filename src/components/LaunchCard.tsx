import React, { useState, useEffect } from 'react';
import { LaunchItem, TimeDisplayMode, UserGeoLocation, DailyThemeData } from '../types';
import { Bell, BellRing, MapPin, Gauge, ChevronRight, CheckCircle2, ShieldAlert, Calendar, Clock, Layers, Globe, Rocket, Camera, Cpu, Target, Video, ExternalLink } from 'lucide-react';
import { notificationManager } from '../services/notificationService';
import { getRocketVisualDossier } from '../data/rocketVisuals';
import { formatLaunchTimes } from '../services/geoTimezoneService';
import { soundEffects } from '../services/soundEffects';

interface LaunchCardProps {
  launch: LaunchItem;
  onSelectLaunch: (launch: LaunchItem) => void;
  onSetAsFeatured: (launch: LaunchItem) => void;
  isFeatured: boolean;
  timeMode?: TimeDisplayMode;
  userLocation?: UserGeoLocation;
  themeData?: DailyThemeData;
}

export const LaunchCard: React.FC<LaunchCardProps> = ({
  launch,
  onSelectLaunch,
  onSetAsFeatured,
  isFeatured,
  timeMode = 'user',
  userLocation,
  themeData,
}) => {
  const [countdownText, setCountdownText] = useState<string>('');
  const [isPast, setIsPast] = useState<boolean>(false);
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);

  const activeThemeId = themeData?.id || 'default';

  const dossier = getRocketVisualDossier(launch.rocket.name, launch.agency.name);
  const cardImageUrl = launch.imageUrl || dossier.primaryImageUrl;

  const themeStyles = {
    default: {
      cardBase: 'bg-[#060b17] hover:border-cyan-400/80 hover:bg-[#091224] hover:shadow-[0_0_30px_rgba(6,182,212,0.22)]',
      cardBorder: 'border-cyan-500/30',
      cardFeatured: 'border-cyan-400 ring-2 ring-cyan-500/50 shadow-[0_0_35px_rgba(6,182,212,0.3)]',
      topAccent: 'from-cyan-500 via-blue-500/40 to-transparent',
      agencyText: 'text-cyan-400',
      agencyBadge: 'bg-cyan-950/50 border-cyan-500/30',
      badgeBorder: 'border-cyan-500/40 text-cyan-300 bg-cyan-950/60',
      rocketImgOverlay: 'from-[#060b17]',
      titleHover: 'group-hover:text-cyan-300',
      accentIcon: 'text-cyan-400',
      sectionTag: 'text-cyan-400',
      specBox: 'bg-[#040813] border-cyan-900/40',
      anatomyChip: 'bg-cyan-950/50 border-cyan-800/50 text-cyan-200',
      orbitBadge: 'bg-cyan-950/30 border-cyan-800/40 text-slate-200',
      orbitText: 'text-cyan-400',
      timeBox: 'bg-[#040813] border-cyan-900/40',
      timePill: 'text-cyan-300 border-cyan-500/30 bg-cyan-950/40',
      tickerText: 'text-cyan-300 glow-cyan',
      ctaText: 'text-cyan-400 group-hover:text-cyan-300',
      trackBtn: 'text-slate-400 hover:text-cyan-300 hover:bg-cyan-950/50 hover:border-cyan-500/40',
      alertBtnActive: 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300',
      alertBtnInactive: 'border-cyan-900/50 bg-[#040813] text-slate-400 hover:text-cyan-300 hover:border-cyan-500/50',
      divider: 'border-cyan-950/70',
    },
    deep_cosmos: {
      cardBase: 'bg-[#0c0822] hover:border-indigo-400/80 hover:bg-[#130d34] hover:shadow-[0_0_35px_rgba(129,140,248,0.3)]',
      cardBorder: 'border-indigo-500/40',
      cardFeatured: 'border-indigo-400 ring-2 ring-indigo-500/50 shadow-[0_0_40px_rgba(129,140,248,0.4)]',
      topAccent: 'from-indigo-500 via-purple-500/50 to-transparent',
      agencyText: 'text-indigo-400',
      agencyBadge: 'bg-indigo-950/60 border-indigo-500/40',
      badgeBorder: 'border-indigo-500/50 text-indigo-200 bg-indigo-950/70',
      rocketImgOverlay: 'from-[#0c0822]',
      titleHover: 'group-hover:text-indigo-300',
      accentIcon: 'text-indigo-400',
      sectionTag: 'text-indigo-400',
      specBox: 'bg-[#070417] border-indigo-900/50',
      anatomyChip: 'bg-indigo-950/60 border-indigo-800/50 text-indigo-200',
      orbitBadge: 'bg-indigo-950/40 border-indigo-800/50 text-indigo-100',
      orbitText: 'text-indigo-400',
      timeBox: 'bg-[#070417] border-indigo-900/50',
      timePill: 'text-indigo-300 border-indigo-500/40 bg-indigo-950/60',
      tickerText: 'text-indigo-300 glow-indigo',
      ctaText: 'text-indigo-400 group-hover:text-indigo-300',
      trackBtn: 'text-slate-400 hover:text-indigo-300 hover:bg-indigo-950/50 hover:border-indigo-500/40',
      alertBtnActive: 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300',
      alertBtnInactive: 'border-indigo-900/50 bg-[#070417] text-slate-400 hover:text-indigo-300 hover:border-indigo-500/50',
      divider: 'border-indigo-950/80',
    },
    rocket_tech: {
      cardBase: 'bg-[#130f0a] hover:border-amber-400/80 hover:bg-[#1e170e] hover:shadow-[0_0_35px_rgba(245,158,11,0.3)]',
      cardBorder: 'border-amber-500/40',
      cardFeatured: 'border-amber-400 ring-2 ring-amber-500/50 shadow-[0_0_40px_rgba(245,158,11,0.4)]',
      topAccent: 'from-amber-500 via-orange-500/50 to-transparent',
      agencyText: 'text-amber-400',
      agencyBadge: 'bg-amber-950/60 border-amber-500/40',
      badgeBorder: 'border-amber-500/50 text-amber-200 bg-amber-950/70',
      rocketImgOverlay: 'from-[#130f0a]',
      titleHover: 'group-hover:text-amber-300',
      accentIcon: 'text-amber-400',
      sectionTag: 'text-amber-400',
      specBox: 'bg-[#0b0805] border-amber-900/50',
      anatomyChip: 'bg-amber-950/60 border-amber-800/50 text-amber-200',
      orbitBadge: 'bg-amber-950/40 border-amber-800/50 text-amber-100',
      orbitText: 'text-amber-400',
      timeBox: 'bg-[#0b0805] border-amber-900/50',
      timePill: 'text-amber-300 border-amber-500/40 bg-amber-950/60',
      tickerText: 'text-amber-300 glow-amber',
      ctaText: 'text-amber-400 group-hover:text-amber-300',
      trackBtn: 'text-slate-400 hover:text-amber-300 hover:bg-amber-950/50 hover:border-amber-500/40',
      alertBtnActive: 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300',
      alertBtnInactive: 'border-amber-900/50 bg-[#0b0805] text-slate-400 hover:text-amber-300 hover:border-amber-500/50',
      divider: 'border-amber-950/80',
    },
    telescope_imagery: {
      cardBase: 'bg-[#140616] hover:border-amber-300/90 hover:bg-[#200924] hover:shadow-[0_0_35px_rgba(251,191,36,0.3)]',
      cardBorder: 'border-amber-400/40',
      cardFeatured: 'border-amber-300 ring-2 ring-amber-400/50 shadow-[0_0_40px_rgba(251,191,36,0.4)]',
      topAccent: 'from-amber-400 via-rose-500/50 to-transparent',
      agencyText: 'text-amber-300',
      agencyBadge: 'bg-amber-950/60 border-amber-400/40',
      badgeBorder: 'border-amber-400/50 text-amber-200 bg-amber-950/70',
      rocketImgOverlay: 'from-[#140616]',
      titleHover: 'group-hover:text-amber-200',
      accentIcon: 'text-amber-300',
      sectionTag: 'text-amber-300',
      specBox: 'bg-[#0b030c] border-amber-900/50',
      anatomyChip: 'bg-amber-950/60 border-amber-800/50 text-amber-200',
      orbitBadge: 'bg-amber-950/40 border-amber-800/50 text-amber-100',
      orbitText: 'text-amber-300',
      timeBox: 'bg-[#0b030c] border-amber-900/50',
      timePill: 'text-amber-200 border-amber-400/40 bg-amber-950/60',
      tickerText: 'text-amber-200 glow-amber',
      ctaText: 'text-amber-300 group-hover:text-amber-200',
      trackBtn: 'text-slate-400 hover:text-amber-200 hover:bg-amber-950/50 hover:border-amber-400/40',
      alertBtnActive: 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300',
      alertBtnInactive: 'border-amber-900/50 bg-[#0b030c] text-slate-400 hover:text-amber-200 hover:border-amber-400/50',
      divider: 'border-amber-950/80',
    },
  }[activeThemeId] || {
    cardBase: 'bg-[#060b17] hover:border-cyan-400/80 hover:bg-[#091224]',
    cardBorder: 'border-cyan-500/30',
    cardFeatured: 'border-cyan-400 ring-2 ring-cyan-500/50',
    topAccent: 'from-cyan-500 via-blue-500/40 to-transparent',
    agencyText: 'text-cyan-400',
    agencyBadge: 'bg-cyan-950/50 border-cyan-500/30',
    badgeBorder: 'border-cyan-500/40 text-cyan-300 bg-cyan-950/60',
    rocketImgOverlay: 'from-[#060b17]',
    titleHover: 'group-hover:text-cyan-300',
    accentIcon: 'text-cyan-400',
    sectionTag: 'text-cyan-400',
    specBox: 'bg-[#040813] border-cyan-900/40',
    anatomyChip: 'bg-cyan-950/50 border-cyan-800/50 text-cyan-200',
    orbitBadge: 'bg-cyan-950/30 border-cyan-800/40 text-slate-200',
    orbitText: 'text-cyan-400',
    timeBox: 'bg-[#040813] border-cyan-900/40',
    timePill: 'text-cyan-300 border-cyan-500/30 bg-cyan-950/40',
    tickerText: 'text-cyan-300 glow-cyan',
    ctaText: 'text-cyan-400 group-hover:text-cyan-300',
    trackBtn: 'text-slate-400 hover:text-cyan-300 hover:bg-cyan-950/50 hover:border-cyan-500/40',
    alertBtnActive: 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300',
    alertBtnInactive: 'border-cyan-900/50 bg-[#040813] text-slate-400 hover:text-cyan-300 hover:border-cyan-500/50',
    divider: 'border-cyan-950/70',
  };

  // Format launch target Date & Time using active timeMode and detected user location
  const loc = userLocation || {
    country: 'Local',
    countryCode: 'LOC',
    timezone: 'UTC',
    source: 'browser' as const,
    flagEmoji: '📍',
  };
  const activeMode: TimeDisplayMode = (timeMode as TimeDisplayMode) || 'user';
  const formattedTimes = formatLaunchTimes(launch.net, activeMode, loc);

  // Resolve Livestream feed link for this particular launch
  const livestreamUrl =
    launch.webcastUrl ||
    (launch.videoUrls && launch.videoUrls.length > 0 ? launch.videoUrls[0].url : null) ||
    `https://www.youtube.com/results?search_query=${encodeURIComponent(`${launch.agency.shortCode || launch.agency.name} ${launch.name} launch livestream`)}`;

  const isDirectWebcast = Boolean(launch.webcastUrl || (launch.videoUrls && launch.videoUrls.length > 0));
  const livestreamLabel = launch.videoUrls?.[0]?.title || (isDirectWebcast ? 'Official Webcast' : 'Live Mission Stream');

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
    soundEffects.playTelemetryPing();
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
      className={`group relative flex flex-col justify-between rounded-xl border p-5 cursor-pointer transition-all duration-300 overflow-hidden ${themeStyles.cardBase} ${
        isFeatured ? themeStyles.cardFeatured : themeStyles.cardBorder
      }`}
    >
      {/* Top Ambient Glow Edge Bar */}
      <div className={`h-[3px] w-full bg-gradient-to-r ${themeStyles.topAccent} absolute top-0 left-0 rounded-t-xl opacity-90`} />

      <div>
        {/* Top Header: Agency & Status Badge & Quick Sub */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center space-x-2">
            <span className={`flex items-center justify-center w-6 h-6 rounded border text-xs ${themeStyles.agencyBadge}`}>
              {launch.agency.logoBadge || '🚀'}
            </span>
            <span className={`text-xs font-mono-telemetry font-semibold ${themeStyles.agencyText} uppercase tracking-wider`}>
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
                  : `border-slate-800/80 bg-[#090d16] text-slate-500 ${themeStyles.subHover}`
              }`}
            >
              {isSubscribed ? <BellRing className="w-3.5 h-3.5 animate-pulse" /> : <Bell className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Rocket Image & Exploded View Preview Banner */}
        <div className="relative mb-3 h-28 sm:h-32 rounded-lg overflow-hidden border border-slate-800/80 bg-slate-950 group/img">
          <img
            src={cardImageUrl}
            alt={launch.rocket.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out opacity-85 group-hover:opacity-100"
          />
          <div className={`absolute inset-0 bg-gradient-to-t ${themeStyles.rocketImgOverlay} via-transparent to-transparent pointer-events-none`} />
          <div className={`absolute top-2 left-2 px-2 py-0.5 rounded backdrop-blur-sm border ${themeStyles.badgeBorder} text-[10px] font-mono-telemetry flex items-center space-x-1`}>
            <Layers className={`w-3 h-3 ${themeStyles.accentIcon}`} />
            <span>EXPLODED VIEW AVAILABLE</span>
          </div>
          <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/75 backdrop-blur-sm border border-slate-700 text-[10px] font-mono-telemetry text-slate-300">
            {launch.rocket.name}
          </div>
        </div>

        {/* Mission Title & Rocket Vehicle */}
        <div className="mb-2.5 flex items-start justify-between gap-2">
          <div>
            <div className="text-xs font-mono-telemetry text-slate-400 mb-0.5">
              {launch.rocket.name} • <span className="text-slate-500">{launch.rocket.variant}</span>
            </div>
            <h3 className={`font-display-telemetry text-lg font-bold text-slate-100 ${themeStyles.titleHover} transition-colors line-clamp-1`}>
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
        <div className={`space-y-2 text-xs font-mono-telemetry text-slate-400 mb-4 pt-2.5 border-t ${themeStyles.divider}`}>
          {/* Target Launch Date & Time - Synchronized with top clock selection */}
          <div className={`p-2 rounded-lg border text-slate-200 ${themeStyles.timeBox}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center space-x-1.5 min-w-0">
                <Calendar className={`w-3.5 h-3.5 ${themeStyles.accentIcon} shrink-0`} />
                <span className="font-semibold text-slate-100 truncate">{formattedTimes.primaryDate}</span>
              </div>
              <div className="flex items-center space-x-1.5 shrink-0">
                <div className={`flex items-center space-x-1 ${themeStyles.ctaText}`}>
                  <Clock className={`w-3.5 h-3.5 ${themeStyles.accentIcon} shrink-0`} />
                  <span className="font-semibold">{formattedTimes.primaryTime}</span>
                </div>
                <span className={`px-1.5 py-0.2 rounded border text-[9px] font-bold ${themeStyles.timePill} uppercase`}>
                  {timeMode === 'utc' ? '🌐 UTC' : `${loc.flagEmoji || '📍'} LOCAL`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-1.5">
            <MapPin className={`w-3.5 h-3.5 ${themeStyles.accentIcon} shrink-0`} />
            <span className="truncate">{launch.pad.name}, {launch.pad.locationName}</span>
          </div>
          <div className="flex items-center space-x-2 text-[11px]">
            <span className="text-slate-500 shrink-0">TARGET ORBIT:</span>
            <span className={`px-1.5 py-0.5 rounded border font-semibold truncate ${themeStyles.orbitBadge}`}>
              {launch.mission.orbit.name} <span className={themeStyles.orbitText}>({launch.mission.orbit.abbrev})</span>
            </span>
          </div>
          {launch.probability !== undefined && launch.probability !== null && (
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-500">WEATHER PROBABILITY:</span>
              <span className="text-emerald-400 font-semibold">{launch.probability}% GO</span>
            </div>
          )}

          {/* Livestream Broadcast Link for this particular launch */}
          <a
            href={livestreamUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.stopPropagation();
              soundEffects.playTelemetryPing();
            }}
            title={`Watch livestream for ${launch.name} (${isDirectWebcast ? 'Official Webcast' : 'Live Mission Feed'}) in a new tab`}
            className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-red-500/40 bg-gradient-to-r from-red-950/40 via-[#18080c] to-[#120508] hover:border-red-400/80 hover:from-red-900/40 hover:to-red-950/60 text-slate-200 transition-all group/stream shadow-[0_0_12px_rgba(239,68,68,0.12)] mt-2.5"
          >
            <div className="flex items-center space-x-2 min-w-0">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-80"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              <Video className="w-3.5 h-3.5 text-red-400 shrink-0" />
              <span className="font-semibold text-xs text-slate-200 group-hover/stream:text-white truncate">
                {livestreamLabel}
              </span>
            </div>
            <div className="flex items-center space-x-1 text-[10px] text-red-400 group-hover/stream:text-red-300 shrink-0 ml-2 font-bold uppercase tracking-wider">
              <span>WATCH LIVE</span>
              <ExternalLink className="w-3 h-3 group-hover/stream:translate-x-0.5 transition-transform" />
            </div>
          </a>
        </div>
      </div>

      {/* Card Footer: Live Countdown Ticker & Action Button */}
      <div className={`pt-3 border-t ${themeStyles.divider} flex items-center justify-between`}>
        <div>
          <div className="text-[9px] font-mono-telemetry uppercase text-slate-500">
            {isPast ? 'MISSION ELAPSED' : 'COUNTDOWN'}
          </div>
          <div className={`text-sm font-mono-telemetry font-bold ${themeStyles.tickerText}`}>
            {countdownText || 'T- 00:00:00'}
          </div>
        </div>

        <div className="flex items-center space-x-1">
          {!isFeatured && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                soundEffects.playTelemetryPing();
                onSetAsFeatured(launch);
              }}
              title="Track in primary top countdown console"
              className={`text-[10px] font-mono-telemetry border border-transparent px-2 py-1 rounded transition-colors ${themeStyles.trackBtn}`}
            >
              TRACK
            </button>
          )}

          <span className={`flex items-center text-xs font-mono-telemetry ${themeStyles.ctaText} group-hover:translate-x-1 transition-transform`}>
            <span>EXPLODED VIEW & SPECS</span>
            <ChevronRight className="w-4 h-4 ml-0.5" />
          </span>
        </div>
      </div>
    </div>
  );
};
