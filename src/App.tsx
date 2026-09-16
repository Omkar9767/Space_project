import React, { useState, useEffect, useMemo } from 'react';
import { LaunchItem, FilterAgency, FilterOrbit, FilterStatus, FloatingTrackerSettings } from './types';
import { fetchSpaceLaunches } from './services/launchApi';
import { notificationManager } from './services/notificationService';
import { soundEffects } from './services/soundEffects';
import { Navbar } from './components/Navbar';
import { HeroCountdown } from './components/HeroCountdown';
import { FilterBar } from './components/FilterBar';
import { LaunchCard } from './components/LaunchCard';
import { LaunchDetailModal } from './components/LaunchDetailModal';
import { WorldPadMap } from './components/WorldPadMap';
import { FlightSimViewer } from './components/FlightSimViewer';
import { NotificationCenterModal } from './components/NotificationCenterModal';
import { AmbientAscentBeacon } from './components/AmbientAscentBeacon';
import { Radio, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';

export default function App() {
  const [launches, setLaunches] = useState<LaunchItem[]>([]);
  const [feedSource, setFeedSource] = useState<'live' | 'curated' | 'cache'>('curated');
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'manifest' | 'map' | 'sim'>('manifest');

  // Featured launch shown in the primary countdown console & tracked by ambient beacon
  const [featuredLaunch, setFeaturedLaunch] = useState<LaunchItem | null>(null);

  // Modal inspection states
  const [selectedLaunchForModal, setSelectedLaunchForModal] = useState<LaunchItem | null>(null);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState<boolean>(false);

  // Ambient Vertical Ascent Rocket Beacon Settings (persisted in localStorage)
  const [beaconSettings, setBeaconSettings] = useState<FloatingTrackerSettings>(() => {
    try {
      const saved = localStorage.getItem('orbital_tracker_beacon_settings');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Could not read beacon settings from localStorage', e);
    }
    return {
      enabled: true,
      dockPosition: 'bottom-right',
      rocketIcon: 'starship',
      flameEffect: true,
      minimized: false,
      showTelemetryPills: true,
      horizontalSide: 'right',
    };
  });

  const updateBeaconSettings = (newSettings: Partial<FloatingTrackerSettings>) => {
    setBeaconSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem('orbital_tracker_beacon_settings', JSON.stringify(updated));
      } catch (e) {
        console.warn('Could not write beacon settings to localStorage', e);
      }
      return updated;
    });
  };

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAgency, setSelectedAgency] = useState<FilterAgency>('ALL');
  const [selectedOrbit, setSelectedOrbit] = useState<FilterOrbit>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<FilterStatus>('ALL');

  // Initial Load
  const loadData = async (force = false) => {
    setIsRefreshing(true);
    try {
      const res = await fetchSpaceLaunches(force);
      setLaunches(res.launches);
      setFeedSource(res.source);
      setLastUpdated(res.lastUpdated);

      // Default featured to the first launch with status GO or imminent NET
      if (!featuredLaunch && res.launches.length > 0) {
        const primary = res.launches.find((l) => l.featured) || res.launches[0];
        setFeaturedLaunch(primary);
      }
    } catch (err) {
      console.error('Failed to load launches:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Periodic check (every 30 seconds) for subscribed countdown threshold alerts
  useEffect(() => {
    const alertThresholdsChecked = new Set<string>();

    const checkThresholds = () => {
      const subs = notificationManager.getAllSubscriptions();
      const now = Date.now();

      subs.forEach((sub) => {
        const launch = launches.find((l) => l.id === sub.launchId);
        if (!launch) return;

        const target = new Date(launch.net).getTime();
        const diffMs = target - now;
        const diffSec = Math.floor(diffMs / 1000);

        // T-10m alert (between 580s and 620s)
        if (sub.tMinus10m && diffSec <= 600 && diffSec > 540) {
          const key = `${sub.launchId}-10m`;
          if (!alertThresholdsChecked.has(key)) {
            alertThresholdsChecked.add(key);
            notificationManager.dispatchAlert({
              launchId: launch.id,
              launchName: launch.name,
              title: `T-10m Warning: ${launch.name}`,
              message: `Terminal countdown initiated. Pad autosequence GO. All rocket systems verified.`,
              level: 'warning',
            });
          }
        }

        // Liftoff alert (between -10s and 30s)
        if (sub.liftoff && diffSec <= 0 && diffSec >= -30) {
          const key = `${sub.launchId}-liftoff`;
          if (!alertThresholdsChecked.has(key)) {
            alertThresholdsChecked.add(key);
            notificationManager.dispatchAlert({
              launchId: launch.id,
              launchName: launch.name,
              title: `LIFTOFF: ${launch.name}!`,
              message: `Vehicle has cleared the tower pad. Flight telemetry streaming.`,
              level: 'success',
            });
          }
        }
      });
    };

    const interval = setInterval(checkThresholds, 10000);
    return () => clearInterval(interval);
  }, [launches]);

  // Filtered Launches List
  const filteredLaunches = useMemo(() => {
    return launches.filter((launch) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = launch.name.toLowerCase().includes(query);
        const matchesRocket = launch.rocket.name.toLowerCase().includes(query);
        const matchesAgency = launch.agency.name.toLowerCase().includes(query);
        const matchesPad = launch.pad.name.toLowerCase().includes(query) || launch.pad.locationName.toLowerCase().includes(query);
        const matchesMission = launch.mission.name.toLowerCase().includes(query) || launch.mission.description.toLowerCase().includes(query);
        if (!matchesName && !matchesRocket && !matchesAgency && !matchesPad && !matchesMission) {
          return false;
        }
      }

      // 2. Agency Filter
      if (selectedAgency !== 'ALL') {
        const agencyLower = selectedAgency.toLowerCase();
        const launchAgencyLower = launch.agency.name.toLowerCase();
        if (!launchAgencyLower.includes(agencyLower)) {
          return false;
        }
      }

      // 3. Target Orbit Filter
      if (selectedOrbit !== 'ALL') {
        if (launch.mission.orbit.abbrev !== selectedOrbit) {
          return false;
        }
      }

      // 4. Status Filter
      if (selectedStatus !== 'ALL') {
        if (selectedStatus === 'HOLD') {
          if (launch.status.code !== 'HOLD' && launch.status.code !== 'SCRUB') {
            return false;
          }
        } else if (launch.status.code !== selectedStatus) {
          return false;
        }
      }

      return true;
    });
  }, [launches, searchQuery, selectedAgency, selectedOrbit, selectedStatus]);

  const handleSelectForModal = (launch: LaunchItem) => {
    soundEffects.playQuindar(true);
    setSelectedLaunchForModal(launch);
  };

  const handleSetAsFeatured = (launch: LaunchItem) => {
    soundEffects.playQuindar(true);
    setFeaturedLaunch(launch);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#05070c] text-slate-100 space-grid-bg selection:bg-cyan-500 selection:text-black">
      {/* Top Mission Control Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        feedSource={feedSource}
        lastUpdated={lastUpdated}
        onRefresh={() => loadData(true)}
        isRefreshing={isRefreshing}
        onOpenNotifications={() => setIsNotificationModalOpen(true)}
        beaconEnabled={beaconSettings.enabled}
        onToggleBeacon={() => updateBeaconSettings({ enabled: !beaconSettings.enabled })}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-7">
        {/* Active Featured Countdown Console */}
        {featuredLaunch && (
          <HeroCountdown
            launch={featuredLaunch}
            onSelectLaunch={handleSelectForModal}
          />
        )}

        {/* VIEW 1: LAUNCH MANIFEST & VEHICLE FLEET */}
        {activeTab === 'manifest' && (
          <div className="space-y-6">
            {/* Filter and Query HUD */}
            <FilterBar
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedAgency={selectedAgency}
              setSelectedAgency={setSelectedAgency}
              selectedOrbit={selectedOrbit}
              setSelectedOrbit={setSelectedOrbit}
              selectedStatus={selectedStatus}
              setSelectedStatus={setSelectedStatus}
              totalCount={launches.length}
              filteredCount={filteredLaunches.length}
            />

            {/* Launch Cards Grid */}
            {filteredLaunches.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredLaunches.map((launch) => (
                  <LaunchCard
                    key={launch.id}
                    launch={launch}
                    onSelectLaunch={handleSelectForModal}
                    onSetAsFeatured={handleSetAsFeatured}
                    isFeatured={featuredLaunch?.id === launch.id}
                  />
                ))}
              </div>
            ) : (
              <div className="p-12 rounded-2xl border border-slate-800 bg-[#080c14] text-center space-y-3">
                <Radio className="w-8 h-8 mx-auto text-slate-500 animate-pulse" />
                <h3 className="font-display-telemetry text-lg font-bold text-slate-300">
                  NO MATCHING LAUNCH TELEMETRY FOUND
                </h3>
                <p className="text-xs font-mono-telemetry text-slate-500 max-w-md mx-auto">
                  No scheduled orbital launches match your active search and agency filters. Try clearing your search or resetting filters.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedAgency('ALL');
                    setSelectedOrbit('ALL');
                    setSelectedStatus('ALL');
                  }}
                  className="px-4 py-2 rounded-lg bg-cyan-500 text-black text-xs font-mono-telemetry font-bold uppercase hover:bg-cyan-400 transition-colors"
                >
                  RESET FILTERS
                </button>
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: GLOBAL SPACEPORTS RADAR MAP */}
        {activeTab === 'map' && (
          <WorldPadMap
            launches={launches}
            onSelectLaunch={handleSelectForModal}
          />
        )}

        {/* VIEW 3: ASCENT TRAJECTORY TELEMETRY SIMULATOR */}
        {activeTab === 'sim' && featuredLaunch && (
          <FlightSimViewer
            launches={launches}
            selectedLaunch={featuredLaunch}
            onSelectLaunch={(l) => setFeaturedLaunch(l)}
          />
        )}
      </main>

      {/* Deep Flight Dossier Modal */}
      {selectedLaunchForModal && (
        <LaunchDetailModal
          launch={selectedLaunchForModal}
          onClose={() => setSelectedLaunchForModal(null)}
          onSetAsFeatured={handleSetAsFeatured}
        />
      )}

      {/* Push Notifications & Countdown Alert Manager Modal */}
      <NotificationCenterModal
        isOpen={isNotificationModalOpen}
        onClose={() => setIsNotificationModalOpen(false)}
      />

      {/* Ambient Vertical Ascent Rocket Beacon HUD & PiP */}
      {featuredLaunch && (
        <AmbientAscentBeacon
          launch={featuredLaunch}
          allLaunches={launches}
          settings={beaconSettings}
          onUpdateSettings={updateBeaconSettings}
          onSelectLaunch={(l) => setFeaturedLaunch(l)}
        />
      )}

      {/* Aerospace Tactical Footer */}
      <footer className="border-t border-cyan-950/60 bg-[#04060a] py-6 mt-12 text-xs font-mono-telemetry text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-slate-400 font-semibold uppercase tracking-wider">
              ORBITAL TRACKER DEFENSE INTEL
            </span>
            <span className="text-slate-600">|</span>
            <span>GLOBAL LAUNCH REGISTRY & TELEMETRY</span>
          </div>

          <div className="flex items-center space-x-4 text-slate-400">
            <span>LL2 TELEMETRY SYNC</span>
            <span>•</span>
            <span>APOLLO QUINDAR AUDIO SYNTH</span>
            <span>•</span>
            <button
              onClick={() => setIsNotificationModalOpen(true)}
              className="text-cyan-400 hover:underline cursor-pointer"
            >
              PUSH ALERTS DAEMON
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
