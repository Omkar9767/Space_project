import React, { useEffect, useState, useRef } from 'react';
import { Volume2, VolumeX, Bell, RefreshCw, Radio, Globe, Rocket, Settings, X, Check, Palette, Sparkles, Wrench, Eye, RotateCw } from 'lucide-react';
import { TimeDisplayMode, UserGeoLocation, ThemeSelectionMode, DailyThemeData } from '../types';
import { soundEffects } from '../services/soundEffects';
import { notificationManager } from '../services/notificationService';
import { DualClockModule } from './DualClockModule';

interface NavbarProps {
  activeTab: 'manifest' | 'map';
  setActiveTab: (tab: 'manifest' | 'map') => void;
  feedSource: 'live' | 'cache';
  lastUpdated: string;
  onRefresh: () => void;
  isRefreshing: boolean;
  onOpenNotifications: () => void;
  beaconEnabled: boolean;
  onToggleBeacon: () => void;
  onOpenRocketTrackerModal?: () => void;
  activeOngoingCount?: number;
  timeMode: TimeDisplayMode;
  onTimeModeChange: (mode: TimeDisplayMode) => void;
  userLocation: UserGeoLocation;
  themeMode: ThemeSelectionMode;
  onSelectThemeMode: (mode: ThemeSelectionMode) => void;
  onOpenThemeModal: () => void;
  activeThemeData: DailyThemeData;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  feedSource,
  lastUpdated,
  onRefresh,
  isRefreshing,
  onOpenNotifications,
  beaconEnabled,
  onToggleBeacon,
  onOpenRocketTrackerModal,
  activeOngoingCount = 0,
  timeMode,
  onTimeModeChange,
  userLocation,
  themeMode,
  onSelectThemeMode,
  onOpenThemeModal,
  activeThemeData,
}) => {
  const [isMuted, setIsMuted] = useState<boolean>(soundEffects.isMuted);
  const [unreadAlerts, setUnreadAlerts] = useState<number>(notificationManager.getUnreadAlertCount());
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = notificationManager.subscribeListener(() => {
      setUnreadAlerts(notificationManager.getUnreadAlertCount());
    });
    return unsubscribe;
  }, []);

  // Close settings on click outside or Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setIsSettingsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSettingsOpen(false);
      }
    };

    if (isSettingsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSettingsOpen]);

  const handleToggleAudio = () => {
    const nextState = soundEffects.toggleMute();
    setIsMuted(nextState);
  };

  const handleTabChange = (tab: 'manifest' | 'map') => {
    soundEffects.playTelemetryPing();
    setActiveTab(tab);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-cyan-950/70 bg-[#05070c]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Logo & Callout */}
          <div className="flex items-center space-x-3">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-cyan-950/60 border border-cyan-500/40 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
              <Radio className="w-5 h-5 animate-pulse" />
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-display-telemetry text-lg font-bold tracking-widest text-slate-100 uppercase">
                  ORBITAL<span className="text-cyan-400">TRACKER</span>
                </span>
                <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono-telemetry uppercase tracking-wider rounded border border-cyan-500/30 bg-cyan-950/40 text-cyan-300">
                  DEFENSE • GLOBAL INTEL
                </span>
              </div>
              <p className="text-[11px] font-mono-telemetry text-slate-400 hidden sm:block">
                GLOBAL REAL-TIME SPACE LAUNCH TELEMETRY
              </p>
            </div>
          </div>

          {/* Navigation View Switcher */}
          <div className="hidden md:flex items-center p-1 rounded-lg border border-slate-800 bg-[#090d16]">
            <button
              id="tab-manifest"
              onClick={() => handleTabChange('manifest')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                activeTab === 'manifest'
                  ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Launch Manifest</span>
            </button>
            <button
              id="tab-map"
              onClick={() => handleTabChange('map')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                activeTab === 'map'
                  ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Global Spaceports</span>
            </button>
          </div>

          {/* Right Action Controls: Dual Chronometric Clocks (UTC & IP-detected Local), Push Alert Drawer, Audio Mute, Live Source Refresh */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Dual Chronometric Clocks with Quick-Toggle between UTC and User Time */}
            <div className="hidden lg:flex items-center">
              <DualClockModule
                timeMode={timeMode}
                onTimeModeChange={onTimeModeChange}
                userLocation={userLocation}
                compact={true}
              />
            </div>

            {/* Source Status & Refresh */}
            <button
              id="refresh-feed-btn"
              onClick={onRefresh}
              disabled={isRefreshing}
              title={`LL2 2.3.0 Feed: ${feedSource.toUpperCase()} (Last updated: ${lastUpdated || 'Initializing'}). Click to poll live.`}
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-md border border-slate-800 bg-[#090d16] text-slate-300 hover:border-slate-700 text-xs font-mono-telemetry transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden 2xl:inline text-[11px]">
                {feedSource === 'live' ? 'LL2 LIVE' : 'LL2 CACHE'}
              </span>
              {lastUpdated && (
                <span className="hidden 2xl:inline text-[10px] text-slate-500 border-l border-slate-800 pl-1.5">
                  {lastUpdated}
                </span>
              )}
            </button>

            {/* Quick Themes & Layout Button */}
            <button
              id="header-theme-btn"
              onClick={() => {
                soundEffects.playTelemetryPing();
                onOpenThemeModal();
              }}
              title="Themes & Layouts: Switch layout style or toggle daily auto-updates"
              className="relative p-2 rounded-md border border-slate-800 bg-[#090d16] text-slate-300 hover:border-slate-700 hover:text-white transition-all text-xs font-mono-telemetry"
            >
              <Palette className="w-4 h-4 text-slate-300 hover:text-cyan-400 transition-colors" />
              {themeMode === 'daily_auto' && (
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#05070c] animate-pulse" />
              )}
            </button>

            {/* System Settings & Telemetry Controls Dropdown (Consolidated Alerts, Audio, Rocket Controls, Themes) */}
            <div className="relative" ref={settingsRef}>
              <button
                id="header-settings-btn"
                onClick={() => {
                  soundEffects.playTelemetryPing();
                  setIsSettingsOpen(!isSettingsOpen);
                }}
                title="System Settings: Alerts, Telemetry Sound, and Rocket Beacon"
                className={`relative p-2 rounded-md border text-xs font-mono-telemetry transition-all ${
                  isSettingsOpen
                    ? 'border-cyan-400 bg-cyan-950/70 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.3)] ring-1 ring-cyan-500/50'
                    : 'border-slate-800 bg-[#090d16] text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <Settings className={`w-4 h-4 ${isSettingsOpen ? 'rotate-90 text-cyan-400' : ''} transition-transform duration-200`} />
                {unreadAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-cyan-500 text-[9px] font-bold text-black ring-2 ring-[#05070c] animate-pulse">
                    {unreadAlerts}
                  </span>
                )}
              </button>

              {/* Settings Dropdown Popover */}
              {isSettingsOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-xl border border-slate-700/80 bg-[#080d18]/95 backdrop-blur-xl shadow-2xl p-3 sm:p-4 z-50 text-slate-200 animate-in fade-in zoom-in-95 duration-150">
                  {/* Popover Header */}
                  <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-800">
                    <div className="flex items-center space-x-2">
                      <Settings className="w-3.5 h-3.5 text-cyan-400" />
                      <span className="text-[11px] font-mono-telemetry uppercase tracking-wider font-bold text-slate-200">
                        SYSTEM CONTROLS
                      </span>
                    </div>
                    <button
                      onClick={() => setIsSettingsOpen(false)}
                      className="p-1 rounded text-slate-500 hover:text-slate-300 hover:bg-slate-800/60 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {/* 1. Alerts & Notifications Control */}
                    <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-800/90 bg-[#050810] hover:border-slate-700 transition-colors">
                      <div className="flex items-center space-x-2.5">
                        <div className="p-2 rounded-md bg-cyan-950/60 border border-cyan-500/30 text-cyan-400">
                          <Bell className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-mono-telemetry font-semibold text-slate-200">
                            Countdown Alerts
                          </div>
                          <div className="text-[10px] font-mono-telemetry text-slate-400">
                            {unreadAlerts > 0 ? `${unreadAlerts} unread notices` : 'Mission notifications'}
                          </div>
                        </div>
                      </div>

                      <button
                        id="settings-open-alerts-btn"
                        onClick={() => {
                          setIsSettingsOpen(false);
                          onOpenNotifications();
                        }}
                        className="flex items-center space-x-1 px-2.5 py-1 rounded bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-mono-telemetry font-bold uppercase transition-colors"
                      >
                        <span>VIEW</span>
                        {unreadAlerts > 0 && (
                          <span className="px-1 py-0.2 rounded-full bg-black text-cyan-400 text-[9px] font-bold">
                            {unreadAlerts}
                          </span>
                        )}
                      </button>
                    </div>

                    {/* 2. Sound Effects Toggle */}
                    <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-800/90 bg-[#050810] hover:border-slate-700 transition-colors">
                      <div className="flex items-center space-x-2.5">
                        <div
                          className={`p-2 rounded-md border ${
                            isMuted
                              ? 'bg-slate-900 border-slate-800 text-slate-500'
                              : 'bg-cyan-950/60 border-cyan-500/30 text-cyan-400'
                          }`}
                        >
                          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        </div>
                        <div>
                          <div className="text-xs font-mono-telemetry font-semibold text-slate-200">
                            Telemetry Audio
                          </div>
                          <div className="text-[10px] font-mono-telemetry text-slate-400">
                            {isMuted ? 'Muted (Silent)' : 'Active (Apollo Quindar)'}
                          </div>
                        </div>
                      </div>

                      <button
                        id="settings-toggle-audio-btn"
                        onClick={handleToggleAudio}
                        className={`px-2.5 py-1 rounded text-xs font-mono-telemetry font-bold uppercase transition-colors ${
                          isMuted
                            ? 'bg-slate-900 border border-slate-700 text-slate-400 hover:text-slate-200'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        }`}
                      >
                        {isMuted ? 'UNMUTE' : 'ACTIVE'}
                      </button>
                    </div>

                    {/* 3. Floating Rocket On/Off & Ongoing Launch Selector */}
                    <div className="p-2.5 rounded-lg border border-slate-800/90 bg-[#050810] hover:border-slate-700 transition-colors">
                      <div className="flex items-center justify-between">
                        <div
                          className="flex items-center space-x-2.5 cursor-pointer"
                          onClick={() => {
                            soundEffects.playTelemetryPing();
                            if (onOpenRocketTrackerModal) {
                              setIsSettingsOpen(false);
                              onOpenRocketTrackerModal();
                            } else {
                              onToggleBeacon();
                            }
                          }}
                        >
                          <div
                            className={`p-2 rounded-md border ${
                              beaconEnabled
                                ? 'bg-cyan-950/60 border-cyan-500/30 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                                : 'bg-slate-900 border-slate-800 text-slate-500'
                            }`}
                          >
                            <Rocket className={`w-4 h-4 ${beaconEnabled ? 'animate-bounce' : ''}`} />
                          </div>
                          <div>
                            <div className="text-xs font-mono-telemetry font-semibold text-slate-200 flex items-center space-x-1.5">
                              <span>Ascent Rocket</span>
                              <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${
                                activeOngoingCount > 0
                                  ? 'text-emerald-400 bg-emerald-950/80 border-emerald-500/40'
                                  : 'text-slate-400 bg-slate-900 border-slate-700'
                              }`}>
                                {activeOngoingCount > 0 ? `${activeOngoingCount} IN FLIGHT` : '0 IN FLIGHT'}
                              </span>
                            </div>
                            <div className="text-[10px] font-mono-telemetry text-slate-400">
                              {activeOngoingCount > 0
                                ? (beaconEnabled ? 'Ascent Tracking Active' : 'Launch In Flight • Click to Track')
                                : (beaconEnabled ? 'Active (Pad Standby)' : 'No Launches In Flight • Standby')}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1.5">
                          {beaconEnabled && onOpenRocketTrackerModal && (
                            <button
                              onClick={() => {
                                soundEffects.playTelemetryPing();
                                setIsSettingsOpen(false);
                                onOpenRocketTrackerModal();
                              }}
                              className="px-2 py-1 rounded text-[10px] font-mono-telemetry font-bold uppercase text-cyan-300 bg-cyan-950/70 border border-cyan-500/40 hover:bg-cyan-900 transition-colors"
                              title="Switch ongoing launch"
                            >
                              CHANGE
                            </button>
                          )}
                          <button
                            id="settings-toggle-beacon-btn"
                            onClick={() => {
                              soundEffects.playTelemetryPing();
                              if (!beaconEnabled && onOpenRocketTrackerModal) {
                                setIsSettingsOpen(false);
                                onOpenRocketTrackerModal();
                              } else {
                                onToggleBeacon();
                              }
                            }}
                            className={`px-2.5 py-1 rounded text-xs font-mono-telemetry font-bold uppercase transition-colors ${
                              beaconEnabled
                                ? 'bg-cyan-500 text-black shadow-[0_0_8px_rgba(6,182,212,0.3)]'
                                : 'bg-slate-900 border border-slate-700 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {beaconEnabled ? 'ON' : 'OFF'}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* 4. Themes & Layouts Option */}
                    <div className="p-2.5 rounded-lg border border-slate-800/90 bg-[#050810] hover:border-slate-700 transition-colors space-y-2">
                      <div className="flex items-center justify-between">
                        <div
                          className="flex items-center space-x-2.5 cursor-pointer"
                          onClick={() => {
                            soundEffects.playTelemetryPing();
                            setIsSettingsOpen(false);
                            onOpenThemeModal();
                          }}
                        >
                          <div
                            className={`p-2 rounded-md border ${
                              themeMode === 'daily_auto'
                                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                                : activeThemeData.id === 'deep_cosmos'
                                ? 'bg-indigo-950/60 border-indigo-500/40 text-indigo-400'
                                : activeThemeData.id === 'rocket_tech'
                                ? 'bg-amber-950/60 border-amber-500/40 text-amber-400'
                                : activeThemeData.id === 'telescope_imagery'
                                ? 'bg-amber-950/60 border-amber-400/40 text-amber-300'
                                : 'bg-cyan-950/60 border-cyan-500/30 text-cyan-400'
                            }`}
                          >
                            <Palette className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-mono-telemetry font-semibold text-slate-200 flex items-center space-x-1.5">
                              <span>Theme & Layout</span>
                              {themeMode === 'daily_auto' && (
                                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded border text-emerald-400 bg-emerald-950/80 border-emerald-500/40">
                                  DAILY AUTO
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] font-mono-telemetry text-slate-400 truncate max-w-[140px]">
                              {themeMode === 'daily_auto' ? `Auto: ${activeThemeData.name}` : activeThemeData.name}
                            </div>
                          </div>
                        </div>

                        <button
                          id="settings-open-themes-btn"
                          onClick={() => {
                            soundEffects.playTelemetryPing();
                            setIsSettingsOpen(false);
                            onOpenThemeModal();
                          }}
                          className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-200 text-xs font-mono-telemetry font-bold uppercase transition-colors"
                        >
                          THEMES
                        </button>
                      </div>

                      {/* Quick Theme Selector Pills */}
                      <div className="grid grid-cols-3 gap-1 pt-1 border-t border-slate-800/60 text-[10px] font-mono-telemetry">
                        <button
                          onClick={() => {
                            soundEffects.playTelemetryPing();
                            onSelectThemeMode('default');
                          }}
                          className={`py-1 px-1.5 rounded text-center transition-all truncate ${
                            themeMode === 'default'
                              ? 'bg-cyan-500 text-black font-bold'
                              : 'bg-slate-900/90 text-slate-400 hover:text-white border border-slate-800'
                          }`}
                          title="Default Mission Control HUD"
                        >
                          Default
                        </button>

                        <button
                          onClick={() => {
                            soundEffects.playTelemetryPing();
                            onSelectThemeMode('daily_auto');
                          }}
                          className={`py-1 px-1.5 rounded text-center transition-all truncate flex items-center justify-center space-x-0.5 ${
                            themeMode === 'daily_auto'
                              ? 'bg-emerald-500 text-black font-bold'
                              : 'bg-slate-900/90 text-slate-400 hover:text-white border border-slate-800'
                          }`}
                          title="Daily Automated Cycle (Updates everyday on its own)"
                        >
                          <RotateCw className="w-2.5 h-2.5 shrink-0" />
                          <span>Auto-Daily</span>
                        </button>

                        <button
                          onClick={() => {
                            soundEffects.playTelemetryPing();
                            onSelectThemeMode('deep_cosmos');
                          }}
                          className={`py-1 px-1.5 rounded text-center transition-all truncate ${
                            themeMode === 'deep_cosmos'
                              ? 'bg-indigo-600 text-white font-bold'
                              : 'bg-slate-900/90 text-slate-400 hover:text-white border border-slate-800'
                          }`}
                          title="Deep Cosmos & Nebula Layout"
                        >
                          Cosmos
                        </button>

                        <button
                          onClick={() => {
                            soundEffects.playTelemetryPing();
                            onSelectThemeMode('rocket_tech');
                          }}
                          className={`py-1 px-1.5 rounded text-center transition-all truncate ${
                            themeMode === 'rocket_tech'
                              ? 'bg-amber-500 text-black font-bold'
                              : 'bg-slate-900/90 text-slate-400 hover:text-white border border-slate-800'
                          }`}
                          title="Propulsion Blueprint & CAD Layout"
                        >
                          Rocket CAD
                        </button>

                        <button
                          onClick={() => {
                            soundEffects.playTelemetryPing();
                            onSelectThemeMode('telescope_imagery');
                          }}
                          className={`py-1 px-1.5 rounded text-center transition-all truncate col-span-2 ${
                            themeMode === 'telescope_imagery'
                              ? 'bg-amber-400 text-black font-bold'
                              : 'bg-slate-900/90 text-slate-400 hover:text-white border border-slate-800'
                          }`}
                          title="JWST & Hubble Deep Field Observatory Layout"
                        >
                          Deep Field Observatory
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile View Switcher Tab Bar */}
        <div className="flex md:hidden items-center justify-between pb-2 pt-1 border-t border-slate-900">
          <button
            onClick={() => handleTabChange('manifest')}
            className={`flex-1 text-center py-1 text-xs font-medium ${
              activeTab === 'manifest' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400'
            }`}
          >
            Manifest
          </button>
          <button
            onClick={() => handleTabChange('map')}
            className={`flex-1 text-center py-1 text-xs font-medium ${
              activeTab === 'map' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400'
            }`}
          >
            Spaceports
          </button>
        </div>

        {/* Mobile & Tablet Dual Clock Module Row */}
        <div className="flex lg:hidden items-center justify-center pb-2.5 pt-1.5 border-t border-slate-900/80">
          <DualClockModule
            timeMode={timeMode}
            onTimeModeChange={onTimeModeChange}
            userLocation={userLocation}
            compact={true}
          />
        </div>
      </div>
    </header>
  );
};
