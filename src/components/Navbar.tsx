import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Bell, RefreshCw, Radio, Globe, Rocket, Activity } from 'lucide-react';
import { soundEffects } from '../services/soundEffects';
import { notificationManager } from '../services/notificationService';

interface NavbarProps {
  activeTab: 'manifest' | 'map' | 'sim';
  setActiveTab: (tab: 'manifest' | 'map' | 'sim') => void;
  feedSource: 'live' | 'curated' | 'cache';
  lastUpdated: string;
  onRefresh: () => void;
  isRefreshing: boolean;
  onOpenNotifications: () => void;
  beaconEnabled: boolean;
  onToggleBeacon: () => void;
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
}) => {
  const [utcTime, setUtcTime] = useState<string>('');
  const [isMuted, setIsMuted] = useState<boolean>(soundEffects.isMuted);
  const [unreadAlerts, setUnreadAlerts] = useState<number>(notificationManager.getUnreadAlertCount());

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hours = String(now.getUTCHours()).padStart(2, '0');
      const minutes = String(now.getUTCMinutes()).padStart(2, '0');
      const seconds = String(now.getUTCSeconds()).padStart(2, '0');
      setUtcTime(`${hours}:${minutes}:${seconds} UTC`);
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const unsubscribe = notificationManager.subscribeListener(() => {
      setUnreadAlerts(notificationManager.getUnreadAlertCount());
    });
    return unsubscribe;
  }, []);

  const handleToggleAudio = () => {
    const nextState = soundEffects.toggleMute();
    setIsMuted(nextState);
  };

  const handleTabChange = (tab: 'manifest' | 'map' | 'sim') => {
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
            <button
              id="tab-sim"
              onClick={() => handleTabChange('sim')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                activeTab === 'sim'
                  ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Flight Sim Profile</span>
            </button>
          </div>

          {/* Right Action Controls: Mission Clock, Push Alert Drawer, Audio Mute, Live Source Refresh */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* UTC Mission Clock */}
            <div className="hidden lg:flex flex-col items-end px-2.5 py-1 rounded bg-[#090d16] border border-slate-800">
              <span className="text-[9px] font-mono-telemetry uppercase text-slate-500">ZULU / UTC CLOCK</span>
              <span className="text-xs font-mono-telemetry font-semibold text-emerald-400 tracking-wider">
                {utcTime || '00:00:00 UTC'}
              </span>
            </div>

            {/* Source Status & Refresh */}
            <button
              id="refresh-feed-btn"
              onClick={onRefresh}
              disabled={isRefreshing}
              title={`Feed: ${feedSource.toUpperCase()} (Updated ${lastUpdated}). Click to poll live.`}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-md border border-slate-800 bg-[#090d16] text-slate-300 hover:border-slate-700 text-xs font-mono-telemetry transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden xl:inline text-[11px]">
                {feedSource === 'live' ? 'LIVE FEED' : 'ORBITAL FEED'}
              </span>
            </button>

            {/* Ambient Vertical Ascent Rocket Icon Toggle */}
            <button
              id="toggle-beacon-btn"
              onClick={() => {
                soundEffects.playTelemetryPing();
                onToggleBeacon();
              }}
              title={beaconEnabled ? "Floating Rocket Icon is ON (Click to hide)" : "Floating Rocket Icon is OFF (Click to show floating ascending rocket on your screen)"}
              className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-md border text-xs font-mono-telemetry transition-all ${
                beaconEnabled
                  ? 'border-cyan-400 bg-cyan-950/50 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                  : 'border-slate-800 bg-[#090d16] text-slate-400 hover:text-slate-200'
              }`}
            >
              <Rocket className={`w-3.5 h-3.5 ${beaconEnabled ? 'text-cyan-400 animate-bounce' : 'text-slate-500'}`} />
              <span className="hidden sm:inline text-[11px] font-bold">
                {beaconEnabled ? 'ROCKET ON' : 'ROCKET OFF'}
              </span>
            </button>

            {/* Sound Toggle (Quindar & Telemetry) */}
            <button
              id="toggle-audio-btn"
              onClick={handleToggleAudio}
              title={isMuted ? 'Telemetry audio is muted' : 'Telemetry audio active (Apollo Quindar & Beeps)'}
              className={`p-2 rounded-md border transition-colors ${
                isMuted
                  ? 'border-slate-800 bg-[#090d16] text-slate-500 hover:text-slate-300'
                  : 'border-cyan-500/40 bg-cyan-950/30 text-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.2)]'
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Push Notifications Trigger */}
            <button
              id="open-notifications-btn"
              onClick={onOpenNotifications}
              title="Launch Countdown Push Alerts & Mission Notifications"
              className="relative p-2 rounded-md border border-slate-800 bg-[#090d16] text-slate-300 hover:border-cyan-500/50 hover:text-cyan-400 transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadAlerts > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-cyan-500 text-[10px] font-bold text-black ring-2 ring-[#05070c] animate-pulse">
                  {unreadAlerts}
                </span>
              )}
            </button>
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
          <button
            onClick={() => handleTabChange('sim')}
            className={`flex-1 text-center py-1 text-xs font-medium ${
              activeTab === 'sim' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400'
            }`}
          >
            Flight Sim
          </button>
        </div>
      </div>
    </header>
  );
};
