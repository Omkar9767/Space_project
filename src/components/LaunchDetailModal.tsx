import React, { useState, useEffect } from 'react';
import { LaunchItem, NotificationSubscription, TimeDisplayMode, UserGeoLocation } from '../types';
import {
  X,
  Layers,
  Flame,
  Gauge,
  MapPin,
  Clock,
  Compass,
  CheckCircle2,
  Bell,
  BellRing,
  ExternalLink,
  Shield,
  Activity,
  ChevronRight,
  Sparkles,
  Camera,
  Image as ImageIcon,
  Globe,
  Video,
} from 'lucide-react';
import { notificationManager } from '../services/notificationService';
import { soundEffects } from '../services/soundEffects';
import { RocketExplodedView } from './RocketExplodedView';
import { RocketImageViewer } from './RocketImageViewer';
import { getRocketVisualDossier } from '../data/rocketVisuals';
import { formatLaunchTimes } from '../services/geoTimezoneService';
import { DailyThemeData } from '../types';

interface LaunchDetailModalProps {
  launch: LaunchItem | null;
  onClose: () => void;
  onSetAsFeatured: (launch: LaunchItem) => void;
  timeMode?: TimeDisplayMode;
  onTimeModeChange?: (mode: TimeDisplayMode) => void;
  userLocation?: UserGeoLocation;
  themeData?: DailyThemeData;
}

type ModalTab = 'purpose' | 'vehicle' | 'imagery' | 'exploded' | 'pad' | 'notifications';

export const LaunchDetailModal: React.FC<LaunchDetailModalProps> = ({
  launch,
  onClose,
  onSetAsFeatured,
  timeMode = 'user',
  onTimeModeChange,
  userLocation,
  themeData,
}) => {
  const [activeTab, setActiveTab] = useState<ModalTab>('purpose');
  const [subscription, setSubscription] = useState<NotificationSubscription | null>(null);
  const [countdownString, setCountdownString] = useState<string>('');

  useEffect(() => {
    setActiveTab('purpose');
  }, [launch?.id]);

  const activeThemeId = themeData?.id || 'default';

  const modalThemeStyles = {
    default: {
      modalBorder: 'border-cyan-500/40 shadow-[0_0_60px_rgba(6,182,212,0.15)]',
      headerBg: 'from-[#09111f] to-[#060910]',
      activeTab: 'bg-cyan-500 text-black font-bold shadow-[0_0_15px_rgba(6,182,212,0.4)]',
      accentText: 'text-cyan-400',
      tagBadge: 'text-cyan-400 border-cyan-500/30',
    },
    deep_cosmos: {
      modalBorder: 'border-indigo-500/50 shadow-[0_0_60px_rgba(129,140,248,0.25)]',
      headerBg: 'from-[#0d0926] to-[#060414]',
      activeTab: 'bg-indigo-600 text-white font-bold shadow-[0_0_15px_rgba(129,140,248,0.5)]',
      accentText: 'text-indigo-400',
      tagBadge: 'text-indigo-400 border-indigo-500/30',
    },
    rocket_tech: {
      modalBorder: 'border-amber-500/50 shadow-[0_0_60px_rgba(245,158,11,0.2)]',
      headerBg: 'from-[#161009] to-[#090b10]',
      activeTab: 'bg-amber-500 text-black font-bold shadow-[0_0_15px_rgba(245,158,11,0.5)]',
      accentText: 'text-amber-400',
      tagBadge: 'text-amber-400 border-amber-500/30',
    },
    telescope_imagery: {
      modalBorder: 'border-amber-400/50 shadow-[0_0_60px_rgba(251,191,36,0.25)]',
      headerBg: 'from-[#180b19] to-[#08030d]',
      activeTab: 'bg-gradient-to-r from-amber-400 to-rose-500 text-black font-bold shadow-[0_0_15px_rgba(251,191,36,0.5)]',
      accentText: 'text-amber-300',
      tagBadge: 'text-amber-300 border-amber-400/30',
    },
  }[activeThemeId] || {
    modalBorder: 'border-cyan-500/40 shadow-[0_0_60px_rgba(6,182,212,0.15)]',
    headerBg: 'from-[#09111f] to-[#060910]',
    activeTab: 'bg-cyan-500 text-black font-bold',
    accentText: 'text-cyan-400',
    tagBadge: 'text-cyan-400 border-cyan-500/30',
  };

  const loc = userLocation || {
    country: 'Local',
    countryCode: 'LOC',
    timezone: 'UTC',
    source: 'browser' as const,
    flagEmoji: '📍',
  };
  const activeMode: TimeDisplayMode = (timeMode as TimeDisplayMode) || 'user';
  const formattedTimes = launch ? formatLaunchTimes(launch.net, activeMode, loc) : null;

  useEffect(() => {
    if (!launch) return;

    const sub = notificationManager.getSubscription(launch.id);
    setSubscription(sub || null);

    const unsub = notificationManager.subscribeListener(() => {
      setSubscription(notificationManager.getSubscription(launch.id) || null);
    });

    const updateCountdown = () => {
      const diff = new Date(launch.net).getTime() - Date.now();
      if (diff <= 0) {
        setCountdownString('MISSION IN FLIGHT / COMPLETE');
      } else {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const mins = Math.floor((diff / (1000 * 60)) % 60);
        const secs = Math.floor((diff / 1000) % 60);
        setCountdownString(`T- ${days}d ${hours}h ${mins}m ${secs}s`);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => {
      unsub();
      clearInterval(interval);
    };
  }, [launch]);

  if (!launch) return null;

  const isSubscribed = !!subscription;

  const handleToggleSub = () => {
    notificationManager.toggleSubscription(launch);
  };

  const handleSubOptionChange = (key: keyof NotificationSubscription, val: boolean) => {
    if (!subscription) {
      notificationManager.toggleSubscription(launch, { [key]: val });
    } else {
      notificationManager.updateSubscription(launch.id, { [key]: val });
    }
  };

  const handleTriggerTestAlert = () => {
    notificationManager.triggerTestNotification(launch);
  };

  const dossier = getRocketVisualDossier(launch.rocket.name, launch.agency.name);
  const headerImageUrl = launch.imageUrl || dossier.primaryImageUrl;

  const livestreamUrl =
    launch.webcastUrl ||
    (launch.videoUrls && launch.videoUrls.length > 0 ? launch.videoUrls[0].url : null) ||
    `https://www.youtube.com/results?search_query=${encodeURIComponent(`${launch.agency.shortCode || launch.agency.name} ${launch.name} launch livestream`)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div
        className={`relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl border ${modalThemeStyles.modalBorder} bg-[#060a12] text-slate-100 overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header: Mission Banner & Visual Identity */}
        <div className={`p-5 sm:p-6 border-b border-slate-800 bg-gradient-to-r ${modalThemeStyles.headerBg}`}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start space-x-4">
              {/* Mission Patch / Agency Logo */}
              {launch.missionPatchUrl ? (
                <div className="hidden sm:flex shrink-0 w-16 h-16 rounded-xl bg-slate-900/80 border border-cyan-500/30 p-1.5 items-center justify-center overflow-hidden shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                  <img
                    src={launch.missionPatchUrl}
                    alt={`${launch.name} mission patch`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="hidden sm:flex shrink-0 w-16 h-16 rounded-xl bg-slate-900/80 border border-cyan-500/30 p-2 items-center justify-center text-2xl shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                  {launch.agency.logoBadge || '🚀'}
                </div>
              )}

              <div>
                <div className="flex items-center space-x-2 text-xs font-mono-telemetry text-cyan-400 mb-1">
                  <span>{launch.agency.name}</span>
                  <span>•</span>
                  <span>{launch.agency.country}</span>
                  <span>•</span>
                  <span className="text-slate-400">{launch.rocket.name}</span>
                </div>
                <h2 className="font-display-telemetry text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
                  {launch.name}
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-2 text-xs font-mono-telemetry">
                  <span className="px-2 py-0.5 rounded bg-cyan-950/60 text-cyan-300 border border-cyan-500/30 font-semibold">
                    {countdownString}
                  </span>
                  {formattedTimes && (
                    <div className="flex flex-wrap items-center gap-2 bg-[#040711] px-2.5 py-1 rounded-lg border border-slate-800">
                      <div className="flex items-center space-x-1.5 text-slate-200 font-semibold">
                        <Clock className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{formattedTimes.primaryDate}, {formattedTimes.primaryTime}</span>
                      </div>
                      <span className="text-slate-600">|</span>
                      <span className="text-[11px] text-slate-400">
                        {timeMode === 'user' ? 'UTC:' : `${loc.countryCode || 'Local'}:`} {formattedTimes.secondaryTime}
                      </span>
                      {onTimeModeChange && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEffects.playTelemetryPing();
                            onTimeModeChange(timeMode === 'utc' ? 'user' : 'utc');
                          }}
                          title={`Switch to ${timeMode === 'utc' ? `${loc.country} Local Time` : 'UTC Zulu Time'}`}
                          className="px-2 py-0.5 rounded bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 hover:text-cyan-200 border border-cyan-500/30 text-[10px] font-bold uppercase transition-colors ml-1"
                        >
                          {timeMode === 'utc' ? `→ ${loc.flagEmoji || '📍'} MY TIME` : '→ 🌐 UTC'}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Livestream Action Button in Modal Header */}
                  <a
                    href={livestreamUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => soundEffects.playTelemetryPing()}
                    title={`Open livestream for ${launch.name} in a new tab`}
                    className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg border border-red-500/50 bg-red-950/40 hover:bg-red-900/50 text-red-300 hover:text-white text-xs font-semibold tracking-wider transition-all shadow-[0_0_12px_rgba(239,68,68,0.18)]"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                    </span>
                    <Video className="w-3.5 h-3.5 text-red-400" />
                    <span className="uppercase">WATCH LIVESTREAM</span>
                    <ExternalLink className="w-3 h-3 ml-0.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Top Right: Rocket Photo Thumbnail & Close Button */}
            <div className="flex items-center space-x-3">
              <div
                onClick={() => setActiveTab('imagery')}
                title="View High-Resolution Rocket Imagery"
                className="hidden md:flex items-center space-x-2.5 p-1.5 pr-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 cursor-pointer transition-all group/img"
              >
                <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-700/80 bg-black shrink-0">
                  <img
                    src={headerImageUrl}
                    alt={launch.rocket.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-300"
                  />
                </div>
                <div className="text-left">
                  <div className="text-[9px] font-mono-telemetry uppercase text-cyan-400 flex items-center space-x-1">
                    <Camera className="w-3 h-3" />
                    <span>VEHICLE PHOTO</span>
                  </div>
                  <div className="text-xs font-mono-telemetry font-bold text-slate-200 group-hover/img:text-cyan-300 transition-colors">
                    {launch.rocket.name.split(' ')[0]} {launch.rocket.name.split(' ')[1] || ''}
                  </div>
                </div>
              </div>

              <button
                id="close-modal-btn"
                onClick={onClose}
                className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Tab Navigation */}
          <div className="flex items-center space-x-2 overflow-x-auto mt-5 pt-3 border-t border-slate-800/80 scrollbar-none">
            <button
              id="modal-tab-purpose"
              onClick={() => {
                soundEffects.playTelemetryPing();
                setActiveTab('purpose');
              }}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-telemetry uppercase tracking-wider transition-colors shrink-0 ${
                activeTab === 'purpose'
                  ? modalThemeStyles.activeTab
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Mission Purpose</span>
            </button>

            <button
              id="modal-tab-vehicle"
              onClick={() => {
                soundEffects.playTelemetryPing();
                setActiveTab('vehicle');
              }}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-telemetry uppercase tracking-wider transition-colors shrink-0 ${
                activeTab === 'vehicle'
                  ? modalThemeStyles.activeTab
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Gauge className="w-3.5 h-3.5" />
              <span>Rocket Specifications</span>
            </button>

            <button
              id="modal-tab-imagery"
              onClick={() => {
                soundEffects.playTelemetryPing();
                setActiveTab('imagery');
              }}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-telemetry uppercase tracking-wider transition-colors shrink-0 ${
                activeTab === 'imagery'
                  ? modalThemeStyles.activeTab
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Rocket Photos</span>
            </button>

            <button
              id="modal-tab-exploded"
              onClick={() => {
                soundEffects.playTelemetryPing();
                setActiveTab('exploded');
              }}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-telemetry uppercase tracking-wider transition-colors shrink-0 ${
                activeTab === 'exploded'
                  ? modalThemeStyles.activeTab
                  : `${modalThemeStyles.tagBadge} hover:bg-slate-900`
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Rocket Anatomy</span>
              <span className="px-1.5 py-0.2 rounded bg-black/40 text-[9px] font-bold border border-current">
                INTERACTIVE
              </span>
            </button>

            <button
              id="modal-tab-pad"
              onClick={() => {
                soundEffects.playTelemetryPing();
                setActiveTab('pad');
              }}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-telemetry uppercase tracking-wider transition-colors shrink-0 ${
                activeTab === 'pad'
                  ? modalThemeStyles.activeTab
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Launch Complex & Pad</span>
            </button>

            <button
              id="modal-tab-notifications"
              onClick={() => {
                soundEffects.playTelemetryPing();
                setActiveTab('notifications');
              }}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-telemetry uppercase tracking-wider transition-colors shrink-0 ${
                activeTab === 'notifications'
                  ? modalThemeStyles.activeTab
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Push Alerts ({isSubscribed ? 'ARMED' : 'OFF'})</span>
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-sm">
          {/* TAB 1: MISSION PURPOSE & OBJECTIVES */}
          {activeTab === 'purpose' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-xs font-mono-telemetry uppercase tracking-widest text-slate-400 mb-2">
                  MISSION OBJECTIVE OVERVIEW
                </h4>
                <p className="text-slate-200 leading-relaxed font-sans text-base">
                  {launch.mission.description}
                </p>
              </div>

              {/* Target Orbit Details */}
              <div className="p-4 rounded-xl border border-slate-800 bg-[#090d16]">
                <h4 className="text-xs font-mono-telemetry uppercase tracking-widest text-cyan-400 mb-3 flex items-center space-x-1.5">
                  <Compass className="w-4 h-4 text-cyan-400" />
                  <span>TARGET ORBITAL PARAMETERS</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono-telemetry text-xs">
                  <div className="p-2.5 rounded bg-[#05070c] border border-slate-800/80">
                    <span className="text-slate-500 block text-[10px]">ORBIT TYPE</span>
                    <span className="font-semibold text-slate-100">{launch.mission.orbit.name}</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#05070c] border border-slate-800/80">
                    <span className="text-slate-500 block text-[10px]">CLASSIFICATION</span>
                    <span className="font-semibold text-cyan-300">{launch.mission.orbit.abbrev}</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#05070c] border border-slate-800/80">
                    <span className="text-slate-500 block text-[10px]">TARGET ALTITUDE</span>
                    <span className="font-semibold text-slate-100">
                      {launch.mission.orbit.altitudeKm ? `${launch.mission.orbit.altitudeKm.toLocaleString()} km` : 'Variable'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded bg-[#05070c] border border-slate-800/80">
                    <span className="text-slate-500 block text-[10px]">INCLINATION</span>
                    <span className="font-semibold text-slate-100">
                      {launch.mission.orbit.inclinationDeg ? `${launch.mission.orbit.inclinationDeg}°` : 'Standard'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payloads List */}
              <div>
                <h4 className="text-xs font-mono-telemetry uppercase tracking-widest text-slate-400 mb-3">
                  PRIMARY PAYLOAD MANIFEST
                </h4>
                <div className="space-y-2.5">
                  {launch.mission.payloads.map((pl, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-lg border border-slate-800 bg-[#090d16] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-display-telemetry font-bold text-slate-200">{pl.name}</div>
                        <div className="text-xs font-mono-telemetry text-slate-400">
                          Customer: <span className="text-cyan-300">{pl.customer}</span> • Type: {pl.type}
                        </div>
                      </div>
                      <div className="text-right font-mono-telemetry text-xs">
                        <span className="text-slate-500 block text-[10px]">PAYLOAD MASS</span>
                        <span className="font-bold text-emerald-400">
                          {pl.massKg ? `${pl.massKg.toLocaleString()} kg` : 'Classified / TBD'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ROCKET & VEHICLE SPECIFICATIONS */}
          {activeTab === 'vehicle' && (
            <div className="space-y-6">
              {/* Exploded Cutaway & Imagery Quick-Nav Banner */}
              <div className="p-4 rounded-xl border border-cyan-500/30 bg-gradient-to-r from-cyan-950/40 via-[#060b18] to-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-400">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-display-telemetry font-bold text-slate-100 text-sm">
                      Interactive Subsystem Exploded Blueprint
                    </h5>
                    <p className="text-xs text-slate-400 font-mono-telemetry">
                      Inspect separated fairing halves, satellite payload bus, vacuum stage, and octaweb engines.
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    onClick={() => {
                      soundEffects.playTelemetryPing();
                      setActiveTab('exploded');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500 text-black font-bold text-xs font-mono-telemetry hover:bg-cyan-400 transition-colors uppercase tracking-wider"
                  >
                    Open Exploded View
                  </button>
                  <button
                    onClick={() => {
                      soundEffects.playTelemetryPing();
                      setActiveTab('imagery');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white text-xs font-mono-telemetry transition-colors uppercase"
                  >
                    View Photos
                  </button>
                </div>
              </div>

              {/* Top Architecture Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono-telemetry">
                <div className="p-3 rounded-lg border border-slate-800 bg-[#090d16]">
                  <span className="text-[10px] text-slate-500 uppercase block">STACK HEIGHT</span>
                  <span className="text-lg font-bold text-slate-100">{launch.rocket.heightM} meters</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Core: {launch.rocket.diameterM}m</span>
                </div>

                <div className="p-3 rounded-lg border border-slate-800 bg-[#090d16]">
                  <span className="text-[10px] text-slate-500 uppercase block">LIFTOFF MASS</span>
                  <span className="text-lg font-bold text-slate-100">{launch.rocket.massTonnes} tonnes</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Gross vehicle weight</span>
                </div>

                <div className="p-3 rounded-lg border border-slate-800 bg-[#090d16]">
                  <span className="text-[10px] text-slate-500 uppercase block">LIFTOFF THRUST</span>
                  <span className="text-lg font-bold text-amber-400">
                    {(launch.rocket.totalThrustKn / 1000).toFixed(1)} MN
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{launch.rocket.totalThrustKn.toLocaleString()} kN</span>
                </div>

                <div className="p-3 rounded-lg border border-slate-800 bg-[#090d16]">
                  <span className="text-[10px] text-slate-500 uppercase block">SUCCESS RATE</span>
                  <span className="text-lg font-bold text-emerald-400">
                    {launch.rocket.successRatePercent}%
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{launch.rocket.totalLaunches} launches</span>
                </div>
              </div>

              {/* Payload Capacity */}
              <div className="p-4 rounded-xl border border-slate-800 bg-[#090d16]">
                <h4 className="text-xs font-mono-telemetry uppercase tracking-widest text-cyan-400 mb-2 flex items-center space-x-1.5">
                  <Gauge className="w-4 h-4" />
                  <span>PAYLOAD INJECTION CAPABILITY</span>
                </h4>
                <div className="grid grid-cols-2 gap-4 font-mono-telemetry text-xs mt-3">
                  <div>
                    <span className="text-slate-500">Low Earth Orbit (LEO):</span>
                    <div className="text-base font-bold text-slate-200">
                      {(launch.rocket.leoCapacityKg / 1000).toFixed(1)} metric tonnes ({launch.rocket.leoCapacityKg.toLocaleString()} kg)
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500">Geostationary Transfer (GTO):</span>
                    <div className="text-base font-bold text-slate-200">
                      {launch.rocket.gtoCapacityKg > 0
                        ? `${(launch.rocket.gtoCapacityKg / 1000).toFixed(1)} metric tonnes`
                        : 'Specialized High Energy'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Stage Architecture Breakdown */}
              <div>
                <h4 className="text-xs font-mono-telemetry uppercase tracking-widest text-slate-400 mb-3">
                  PROPULSION STAGES & BOOSTER DETAILS
                </h4>
                <div className="space-y-3">
                  {launch.rocket.stages.map((st) => (
                    <div
                      key={st.stageNumber}
                      className="p-4 rounded-xl border border-slate-800 bg-[#080c14] space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-xs font-mono-telemetry font-bold">
                            STAGE {st.stageNumber}
                          </span>
                          <span className="font-display-telemetry font-semibold text-slate-200 text-sm">
                            {st.name}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono-telemetry font-bold uppercase ${
                            st.reusable
                              ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/30'
                              : 'bg-slate-900 text-slate-400 border border-slate-800'
                          }`}
                        >
                          {st.reusable ? 'REUSABLE' : 'EXPENDABLE'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono-telemetry pt-2 border-t border-slate-900">
                        <div>
                          <span className="text-slate-500 block text-[10px]">ENGINES</span>
                          <span className="text-slate-200 font-semibold">
                            {st.engines.count}x {st.engines.type}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">PROPELLANT CHEMISTRY</span>
                          <span className="text-slate-200 font-semibold">{st.propellant}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">STAGE THRUST</span>
                          <span className="text-amber-400 font-semibold">
                            {st.engines.thrustKn.toLocaleString()} kN (ISP: {st.engines.ispSec}s)
                          </span>
                        </div>
                        {st.recoveryTarget && (
                          <div>
                            <span className="text-slate-500 block text-[10px]">RECOVERY STRATEGY</span>
                            <span className="text-emerald-400 font-semibold">{st.recoveryTarget}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: HIGH RESOLUTION PHOTOGRAPHY & VEHICLE FEED */}
          {activeTab === 'imagery' && (
            <RocketImageViewer launch={launch} />
          )}

          {/* TAB 4: INTERACTIVE EXPLODED BLUEPRINT & CUTAWAY */}
          {activeTab === 'exploded' && (
            <RocketExplodedView launch={launch} />
          )}

          {/* TAB 5: LAUNCH COMPLEX & SPACEPORT */}
          {activeTab === 'pad' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl border border-slate-800 bg-[#090d16] space-y-3">
                <div className="flex items-center space-x-2 text-cyan-400">
                  <MapPin className="w-5 h-5" />
                  <h3 className="font-display-telemetry text-lg font-bold text-slate-100">
                    {launch.pad.name}
                  </h3>
                </div>
                <p className="text-xs font-mono-telemetry text-slate-400">
                  {launch.pad.locationName}, {launch.pad.country}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono-telemetry text-xs pt-2">
                  <div className="p-2.5 rounded bg-[#05070c] border border-slate-800">
                    <span className="text-slate-500 text-[10px] block">LATITUDE</span>
                    <span className="font-bold text-slate-200">{launch.pad.latitude.toFixed(4)}° N</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#05070c] border border-slate-800">
                    <span className="text-slate-500 text-[10px] block">LONGITUDE</span>
                    <span className="font-bold text-slate-200">{launch.pad.longitude.toFixed(4)}° W</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#05070c] border border-slate-800">
                    <span className="text-slate-500 text-[10px] block">PAD LAUNCH HISTORY</span>
                    <span className="font-bold text-cyan-400">{launch.pad.totalLaunches || 'Active'} Launches</span>
                  </div>
                </div>

                {launch.pad.recoveryZone && (
                  <div className="p-3 rounded bg-emerald-950/20 border border-emerald-500/30 text-xs font-mono-telemetry">
                    <span className="text-slate-400 block text-[10px] uppercase">BOOSTER RECOVERY LOCATION</span>
                    <span className="text-emerald-300 font-semibold">{launch.pad.recoveryZone}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: PUSH NOTIFICATIONS & COUNTDOWN ALERTS */}
          {activeTab === 'notifications' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl border border-cyan-500/30 bg-gradient-to-r from-cyan-950/30 to-blue-950/20">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center space-x-2.5">
                    <div className="p-2 rounded-lg bg-cyan-500 text-black">
                      <BellRing className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-display-telemetry font-bold text-slate-100 text-base">
                        Push Countdown & Mission Status Alerts
                      </h4>
                      <p className="text-xs text-slate-300 font-mono-telemetry">
                        Arm native browser push notifications & Mission Control sound chimes for this launch.
                      </p>
                    </div>
                  </div>

                  <button
                    id="modal-toggle-subscription"
                    onClick={handleToggleSub}
                    className={`px-4 py-2 rounded-lg text-xs font-mono-telemetry font-bold uppercase tracking-wider transition-all ${
                      isSubscribed
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                        : 'bg-cyan-500 text-black hover:bg-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                    }`}
                  >
                    {isSubscribed ? 'ARMED (ACTIVE)' : 'ARM ALERTS'}
                  </button>
                </div>
              </div>

              {/* Alert Triggers Config */}
              <div className="p-4 rounded-xl border border-slate-800 bg-[#080c14] space-y-3">
                <h5 className="text-xs font-mono-telemetry uppercase tracking-wider text-slate-400">
                  DISPATCH CHANNELS & TRIGGER THRESHOLDS
                </h5>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono-telemetry">
                  <label className="flex items-center space-x-2.5 p-2.5 rounded bg-[#05070c] border border-slate-800 cursor-pointer hover:border-slate-700">
                    <input
                      type="checkbox"
                      checked={subscription?.tMinus24h ?? true}
                      onChange={(e) => handleSubOptionChange('tMinus24h', e.target.checked)}
                      className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                    />
                    <span className="text-slate-200">T-24 Hours Notice (Rollout & Prep)</span>
                  </label>

                  <label className="flex items-center space-x-2.5 p-2.5 rounded bg-[#05070c] border border-slate-800 cursor-pointer hover:border-slate-700">
                    <input
                      type="checkbox"
                      checked={subscription?.tMinus1h ?? true}
                      onChange={(e) => handleSubOptionChange('tMinus1h', e.target.checked)}
                      className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                    />
                    <span className="text-slate-200">T-1 Hour Notice (Propellant Load)</span>
                  </label>

                  <label className="flex items-center space-x-2.5 p-2.5 rounded bg-[#05070c] border border-slate-800 cursor-pointer hover:border-slate-700">
                    <input
                      type="checkbox"
                      checked={subscription?.tMinus10m ?? true}
                      onChange={(e) => handleSubOptionChange('tMinus10m', e.target.checked)}
                      className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                    />
                    <span className="text-slate-200">T-10 Minutes Terminal Count (Range GO)</span>
                  </label>

                  <label className="flex items-center space-x-2.5 p-2.5 rounded bg-[#05070c] border border-slate-800 cursor-pointer hover:border-slate-700">
                    <input
                      type="checkbox"
                      checked={subscription?.tMinus1m ?? true}
                      onChange={(e) => handleSubOptionChange('tMinus1m', e.target.checked)}
                      className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                    />
                    <span className="text-slate-200">T-60 Seconds Final Hold Verification</span>
                  </label>

                  <label className="flex items-center space-x-2.5 p-2.5 rounded bg-[#05070c] border border-slate-800 cursor-pointer hover:border-slate-700">
                    <input
                      type="checkbox"
                      checked={subscription?.liftoff ?? true}
                      onChange={(e) => handleSubOptionChange('liftoff', e.target.checked)}
                      className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                    />
                    <span className="text-slate-200">Liftoff & Ignition Confirmation</span>
                  </label>

                  <label className="flex items-center space-x-2.5 p-2.5 rounded bg-[#05070c] border border-slate-800 cursor-pointer hover:border-slate-700">
                    <input
                      type="checkbox"
                      checked={subscription?.statusChange ?? true}
                      onChange={(e) => handleSubOptionChange('statusChange', e.target.checked)}
                      className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                    />
                    <span className="text-slate-200">Hold / Scrub / Reschedule Alerts</span>
                  </label>
                </div>
              </div>

              {/* Instant Test Push Alert Button */}
              <div className="flex flex-col sm:flex-row items-center justify-between p-3.5 rounded-lg border border-slate-800 bg-[#090d16] gap-3">
                <span className="text-xs font-mono-telemetry text-slate-400">
                  Verify notification delivery and Mission Control Quindar audio tone:
                </span>
                <button
                  id="test-push-notification-btn"
                  onClick={handleTriggerTestAlert}
                  className="px-3 py-1.5 rounded border border-cyan-500/40 bg-cyan-950/40 text-cyan-300 hover:bg-cyan-900/40 text-xs font-mono-telemetry uppercase tracking-wider shrink-0 transition-colors"
                >
                  Simulate T-10m Push Alert
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 sm:p-5 border-t border-slate-800 bg-[#05070c] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                onSetAsFeatured(launch);
                onClose();
              }}
              className="px-3 py-2 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-mono-telemetry text-slate-300 transition-colors"
            >
              TRACK ON PRIMARY CLOCK
            </button>

            {launch.webcastUrl && (
              <a
                href={launch.webcastUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-center space-x-1 px-3 py-2 rounded-lg border border-cyan-500/30 bg-cyan-950/30 hover:bg-cyan-900/40 text-cyan-400 text-xs font-mono-telemetry transition-colors"
              >
                <span>OFFICIAL WEBCAST</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono-telemetry uppercase tracking-wider transition-colors"
          >
            CLOSE DOSSIER
          </button>
        </div>
      </div>
    </div>
  );
};
