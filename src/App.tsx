import React, { useState, useEffect, useMemo } from 'react';
import { LaunchItem, FilterAgency, FilterOrbit, FilterStatus, FloatingTrackerSettings, TimeDisplayMode, UserGeoLocation, ThemeSelectionMode, SiteThemeId, DailyThemeData } from './types';
import { fetchSpaceLaunches } from './services/launchApi';
import { notificationManager } from './services/notificationService';
import { soundEffects } from './services/soundEffects';
import { geoTimezoneManager } from './services/geoTimezoneService';
import { resolveActiveThemeId, getDailyThemeData } from './services/themeService';
import { Navbar } from './components/Navbar';
import { HeroCountdown } from './components/HeroCountdown';
import { FilterBar } from './components/FilterBar';
import { LaunchCard } from './components/LaunchCard';
import { LaunchDetailModal } from './components/LaunchDetailModal';
import { WorldPadMap } from './components/WorldPadMap';
import { NotificationCenterModal } from './components/NotificationCenterModal';
import { AmbientAscentBeacon } from './components/AmbientAscentBeacon';
import { OngoingLaunchSelectorModal } from './components/OngoingLaunchSelectorModal';
import { ThemeSelectorModal } from './components/ThemeSelectorModal';
import { Radio, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';

export default function App() {
  const [launches, setLaunches] = useState<LaunchItem[]>([]);
  const [feedSource, setFeedSource] = useState<'live' | 'cache'>('live');
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isLoadingInitial, setIsLoadingInitial] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'manifest' | 'map'>('manifest');

  // Theme & Layout Selection Mode (Default vs Auto-Daily vs Specific Space/Rocket/Telescope Themes)
  const [themeMode, setThemeMode] = useState<ThemeSelectionMode>(() => {
    try {
      const saved = localStorage.getItem('orbital_tracker_theme_mode');
      if (saved && ['default', 'daily_auto', 'deep_cosmos', 'rocket_tech', 'telescope_imagery'].includes(saved)) {
        return saved as ThemeSelectionMode;
      }
    } catch (e) {
      console.warn('Could not read theme mode from storage', e);
    }
    return 'default';
  });

  const [isThemeModalOpen, setIsThemeModalOpen] = useState<boolean>(false);

  const handleSelectThemeMode = (mode: ThemeSelectionMode) => {
    setThemeMode(mode);
    try {
      localStorage.setItem('orbital_tracker_theme_mode', mode);
    } catch (e) {
      console.warn('Could not save theme mode to storage', e);
    }
  };

  const activeThemeId = useMemo(() => resolveActiveThemeId(themeMode), [themeMode]);
  const dailyThemeData = useMemo(() => getDailyThemeData(activeThemeId), [activeThemeId]);

  // Dual Timings: UTC vs IP-detected User Country Location
  const [timeMode, setTimeMode] = useState<TimeDisplayMode>(() => geoTimezoneManager.getTimeMode());
  const [userLocation, setUserLocation] = useState<UserGeoLocation>(() => geoTimezoneManager.getLocation());

  useEffect(() => {
    const unsubMode = geoTimezoneManager.subscribeTimeMode((m) => setTimeMode(m));
    const unsubLoc = geoTimezoneManager.subscribeLocation((loc) => setUserLocation(loc));
    return () => {
      unsubMode();
      unsubLoc();
    };
  }, []);

  const handleTimeModeChange = (mode: TimeDisplayMode) => {
    geoTimezoneManager.setTimeMode(mode);
  };

  // Featured launch shown in the primary countdown console & tracked by ambient beacon
  const [featuredLaunch, setFeaturedLaunch] = useState<LaunchItem | null>(null);

  // Modal inspection states
  const [selectedLaunchForModal, setSelectedLaunchForModal] = useState<LaunchItem | null>(null);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState<boolean>(false);

  // Ambient Vertical Ascent Rocket Beacon Settings (persisted in localStorage)
  const [beaconSettings, setBeaconSettings] = useState<FloatingTrackerSettings>(() => {
    try {
      const saved = localStorage.getItem('orbital_tracker_beacon_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Clear old mock IDs if present
        if (parsed.trackedLaunchId && (String(parsed.trackedLaunchId).startsWith('active-') || parsed.trackedLaunchId === 'active-f9-starlink')) {
          delete parsed.trackedLaunchId;
          delete parsed.trackedRocketName;
          delete parsed.trackedMissionName;
          delete parsed.trackedAgencyName;
          parsed.initialProgressPercent = 0;
          parsed.isSimulation = false;
        }
        return parsed;
      }
    } catch (e) {
      console.warn('Could not read beacon settings from localStorage', e);
    }
    return {
      enabled: false,
      dockPosition: 'bottom-right',
      rocketIcon: 'falcon',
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

  // Active Ongoing Launch Selector Modal
  const [isOngoingLaunchModalOpen, setIsOngoingLaunchModalOpen] = useState<boolean>(false);

  const handleSelectTrackedMission = (mission: {
    id: string;
    rocketName: string;
    missionName: string;
    agencyName: string;
    initialProgress: number;
    styleId: any;
    isSimulation?: boolean;
  }) => {
    updateBeaconSettings({
      enabled: true,
      trackedLaunchId: mission.id,
      trackedRocketName: mission.rocketName,
      trackedMissionName: mission.missionName,
      trackedAgencyName: mission.agencyName,
      initialProgressPercent: mission.initialProgress,
      rocketIcon: mission.styleId || 'falcon',
      missionStartTimeMs: Date.now() - (mission.initialProgress / 100) * 600 * 1000,
      isSimulation: mission.isSimulation || false,
    });
  };

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAgency, setSelectedAgency] = useState<FilterAgency>('ALL');
  const [selectedOrbit, setSelectedOrbit] = useState<FilterOrbit>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<FilterStatus>('GO');

  // Load Data with sensible caching and error handling
  const loadData = async (force = false) => {
    setIsRefreshing(true);
    try {
      const res = await fetchSpaceLaunches(force);
      setLaunches(res.launches);
      setFeedSource(res.source);
      setLastUpdated(res.lastUpdated);
      setApiError(res.error || null);

      // Default featured to the first launch with status GO (Go for Launch) if available
      setFeaturedLaunch((current) => {
        if (current) {
          // Keep current if still in new list, update telemetry
          const matched = res.launches.find((l) => l.id === current.id);
          return matched || current;
        }
        const goLaunch = res.launches.find((l) => l.status.code === 'GO');
        return goLaunch || res.launches[0] || null;
      });
    } catch (err: any) {
      console.error('Failed to load launches from LL2 API:', err);
      setApiError(err?.message || 'Could not connect to Launch Library 2 API. Check network connectivity.');
    } finally {
      setIsRefreshing(false);
      setIsLoadingInitial(false);
    }
  };

  // Initial load
  useEffect(() => {
    loadData();
  }, []);

  // Sensible periodic refresh: automatically sync every 5 minutes (respects LL2 rate limits & uses cache)
  useEffect(() => {
    const autoRefreshInterval = setInterval(() => {
      // Background re-check with cache validation
      loadData(false);
    }, 5 * 60 * 1000);

    return () => clearInterval(autoRefreshInterval);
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

  // Real-time in-flight launch count based strictly on live data
  const activeOngoingCount = launches.filter((l) => {
    const netTime = new Date(l.net).getTime();
    const diffMs = Date.now() - netTime;
    const diffMinutes = diffMs / (60 * 1000);
    const isExplicit =
      l.status.code === 'ACTIVE' ||
      l.status.name?.toLowerCase().includes('in flight') ||
      l.status.name?.toLowerCase().includes('ongoing');
    return isExplicit || (diffMinutes >= 0 && diffMinutes <= 15 && l.status.code !== 'SCRUB' && l.status.code !== 'HOLD');
  }).length;

  return (
    <div className={`min-h-screen ${dailyThemeData.bgClass} text-slate-100 selection:bg-cyan-500 selection:text-black transition-colors duration-500`}>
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
        onOpenRocketTrackerModal={() => setIsOngoingLaunchModalOpen(true)}
        activeOngoingCount={activeOngoingCount}
        timeMode={timeMode}
        onTimeModeChange={handleTimeModeChange}
        userLocation={userLocation}
        themeMode={themeMode}
        onSelectThemeMode={handleSelectThemeMode}
        onOpenThemeModal={() => setIsThemeModalOpen(true)}
        activeThemeData={dailyThemeData}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* API Warning / Error banner (e.g. rate limit or offline fallback) */}
        {apiError && (
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-amber-500/40 bg-amber-950/20 text-amber-300 text-xs font-mono-telemetry">
            <div className="flex items-center space-x-2.5">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{apiError}</span>
            </div>
            <button
              onClick={() => loadData(true)}
              className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/30 font-bold uppercase transition-colors shrink-0 ml-3"
            >
              RETRY SYNC
            </button>
          </div>
        )}

        {/* Initial Loading Screen */}
        {isLoadingInitial ? (
          <div className="p-16 rounded-2xl border border-cyan-500/30 bg-[#060a12] text-center space-y-4">
            <div className="relative w-12 h-12 mx-auto">
              <RefreshCw className="w-12 h-12 text-cyan-400 animate-spin" />
              <Radio className="w-5 h-5 text-cyan-300 absolute inset-0 m-auto animate-pulse" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display-telemetry text-lg font-bold text-slate-100 uppercase tracking-wider">
                CONNECTING TO LAUNCH LIBRARY 2 API (v2.3.0)
              </h3>
              <p className="text-xs font-mono-telemetry text-slate-400 max-w-md mx-auto">
                Acquiring global orbital mission telemetry, stage profiles, and real-time countdown windows...
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Active Featured Countdown Console */}
            {featuredLaunch && (
              <HeroCountdown
                launch={featuredLaunch}
                onSelectLaunch={handleSelectForModal}
                timeMode={timeMode}
                onTimeModeChange={handleTimeModeChange}
                userLocation={userLocation}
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
                        timeMode={timeMode}
                        userLocation={userLocation}
                        themeData={dailyThemeData}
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
                        setSelectedStatus('GO');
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
                themeData={dailyThemeData}
              />
            )}
          </>
        )}
      </main>

      {/* Deep Flight Dossier Modal */}
      {selectedLaunchForModal && (
        <LaunchDetailModal
          launch={selectedLaunchForModal}
          onClose={() => setSelectedLaunchForModal(null)}
          onSetAsFeatured={handleSetAsFeatured}
          timeMode={timeMode}
          onTimeModeChange={handleTimeModeChange}
          userLocation={userLocation}
          themeData={dailyThemeData}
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
          onOpenSelectorModal={() => setIsOngoingLaunchModalOpen(true)}
        />
      )}

      {/* Ongoing / In-Flight Mission Selector Modal */}
      <OngoingLaunchSelectorModal
        isOpen={isOngoingLaunchModalOpen}
        onClose={() => setIsOngoingLaunchModalOpen(false)}
        allLaunches={launches}
        currentTrackedId={beaconSettings.trackedLaunchId}
        onSelectTrackedMission={handleSelectTrackedMission}
      />

      {/* Daily Rotating Themes & Layout Architecture Modal */}
      <ThemeSelectorModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
        currentMode={themeMode}
        onSelectThemeMode={handleSelectThemeMode}
      />

      {/* Aerospace Tactical Footer */}
      <footer className={`border-t ${dailyThemeData.containerBorder} bg-[#04060a] py-6 mt-12 text-xs font-mono-telemetry text-slate-500`}>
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
              className={`${dailyThemeData.accentColor} hover:underline cursor-pointer`}
            >
              PUSH ALERTS DAEMON
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
