import React, { useState, useEffect } from 'react';
import { LaunchItem } from '../types';
import {
  Rocket,
  X,
  Radio,
  Clock,
  MapPin,
  Flame,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  AlertTriangle,
  Play,
  RotateCcw,
} from 'lucide-react';
import { soundEffects } from '../services/soundEffects';

export interface OngoingMissionItem {
  id: string;
  rocketName: string;
  missionName: string;
  agencyName: string;
  statusText: string;
  currentProgressPercent: number;
  altitudeKm: number;
  speedKmh: number;
  missionTime: string;
  stagePhase: string;
  padLocation: string;
  styleId: 'falcon' | 'starship' | 'electron' | 'sls_moon' | 'retro_scifi';
}

interface OngoingLaunchSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  allLaunches: LaunchItem[];
  currentTrackedId?: string;
  onSelectTrackedMission: (mission: {
    id: string;
    rocketName: string;
    missionName: string;
    agencyName: string;
    initialProgress: number;
    styleId: any;
    isSimulation?: boolean;
  }) => void;
}

export const OngoingLaunchSelectorModal: React.FC<OngoingLaunchSelectorModalProps> = ({
  isOpen,
  onClose,
  allLaunches,
  currentTrackedId,
  onSelectTrackedMission,
}) => {
  if (!isOpen) return null;

  const [currentTime, setCurrentTime] = useState<number>(Date.now());

  // Update clock every second for live countdown
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  // 1. EVALUATE REAL-TIME IN-FLIGHT MISSIONS STRICTLY FROM LIVE DATA
  // An orbital rocket ascent lasts ~8 to 15 minutes after NET liftoff
  const activeOngoingMissions: OngoingMissionItem[] = allLaunches
    .filter((launch) => {
      const netTime = new Date(launch.net).getTime();
      const diffMs = currentTime - netTime;
      const diffMinutes = diffMs / (60 * 1000);

      const isExplicitInFlight =
        launch.status.code === 'ACTIVE' ||
        launch.status.name?.toLowerCase().includes('in flight') ||
        launch.status.name?.toLowerCase().includes('ongoing');

      // Genuine in-flight powered ascent window (0 to 15 minutes post-liftoff)
      const isAscendingNow =
        diffMinutes >= 0 &&
        diffMinutes <= 15 &&
        launch.status.code !== 'SCRUB' &&
        launch.status.code !== 'HOLD';

      return isExplicitInFlight || isAscendingNow;
    })
    .map((launch) => {
      const netTime = new Date(launch.net).getTime();
      const elapsedSec = Math.max(0, Math.round((currentTime - netTime) / 1000));
      // Standard ascent to orbit duration is ~600 seconds (10 minutes)
      const currentProgressPercent = Math.min(100, Math.round((elapsedSec / 600) * 100));
      const altitudeKm = Math.round(((currentProgressPercent / 100) ** 1.8 * 215) * 10) / 10;
      const speedKmh = Math.round((currentProgressPercent / 100) * 27800);
      const mins = Math.floor(elapsedSec / 60);
      const secs = Math.floor(elapsedSec % 60);
      const missionTime = `T+${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

      const rLower = launch.rocket.name.toLowerCase();
      let styleId: any = 'falcon';
      if (rLower.includes('starship')) styleId = 'starship';
      else if (rLower.includes('electron')) styleId = 'electron';
      else if (rLower.includes('sls') || rLower.includes('artemis')) styleId = 'sls_moon';

      return {
        id: launch.id,
        rocketName: launch.rocket.name,
        missionName: launch.mission.name,
        agencyName: launch.agency.name,
        statusText: `IN FLIGHT • T+${mins}M ASCENT`,
        currentProgressPercent,
        altitudeKm,
        speedKmh,
        missionTime,
        stagePhase: currentProgressPercent > 50 ? 'Second Stage Vacuum Burn' : 'First Stage Booster Ascent',
        padLocation: launch.pad.name,
        styleId,
      };
    });

  // Next upcoming real-time launch from manifest
  const nextScheduledLaunch = allLaunches.find((l) => new Date(l.net).getTime() > currentTime) || allLaunches[0];

  // Calculate live countdown to next liftoff
  const nextLaunchNetTime = nextScheduledLaunch ? new Date(nextScheduledLaunch.net).getTime() : 0;
  const timeToNextLaunchMs = Math.max(0, nextLaunchNetTime - currentTime);
  const nextHours = Math.floor(timeToNextLaunchMs / (1000 * 60 * 60));
  const nextMins = Math.floor((timeToNextLaunchMs % (1000 * 60 * 60)) / (1000 * 60));
  const nextSecs = Math.floor((timeToNextLaunchMs % (1000 * 60)) / 1000);

  const handleSelect = (mission: {
    id: string;
    rocketName: string;
    missionName: string;
    agencyName: string;
    initialProgress: number;
    styleId: any;
    isSimulation?: boolean;
  }) => {
    soundEffects.playQuindar(true);
    onSelectTrackedMission(mission);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl rounded-2xl border border-cyan-500/40 bg-[#050914] shadow-[0_0_50px_rgba(6,182,212,0.25)] flex flex-col max-h-[90vh] overflow-hidden text-slate-200">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-gradient-to-r from-cyan-950/40 via-[#070d1d] to-[#050914]">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-cyan-950/70 border border-cyan-500/40 text-cyan-400">
                <Rocket className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold font-display-telemetry text-white flex items-center space-x-2">
                  <span>REAL-TIME ASCENT TRACKER</span>
                  <span className="text-cyan-400 text-xs font-mono-telemetry font-normal">/ LIVE TELEMETRY</span>
                </h3>
                <p className="text-xs text-slate-400 font-mono-telemetry mt-0.5">
                  Synchronized with global spaceport telemetry & Launch Library 2
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Real-time Status Badge */}
          <div className="mt-3 flex items-center space-x-2">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-mono-telemetry font-bold flex items-center space-x-1.5 border ${
                activeOngoingMissions.length > 0
                  ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-400'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  activeOngoingMissions.length > 0
                    ? 'bg-emerald-400 animate-ping'
                    : 'bg-amber-400'
                }`}
              />
              <span>
                {activeOngoingMissions.length > 0
                  ? `${activeOngoingMissions.length} LAUNCH IN FLIGHT NOW`
                  : 'CURRENTLY NO LAUNCH IN FLIGHT (0 ACTIVE)'}
              </span>
            </span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 max-h-[60vh]">
          {/* CASE 1: REAL-TIME DATA - NO LAUNCH IS IN FLIGHT */}
          {activeOngoingMissions.length === 0 ? (
            <div className="space-y-4">
              {/* Official Status Notice */}
              <div className="p-4 rounded-xl bg-[#070c1a] border border-cyan-500/25 space-y-2.5 text-center sm:text-left">
                <div className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-2">
                  <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-300 text-[10px] font-mono-telemetry font-bold uppercase w-fit mx-auto sm:mx-0">
                    REAL-TIME STATUS
                  </span>
                  <span className="text-xs font-mono-telemetry text-slate-300 font-bold">
                    Zero Active Missions in Powered Ascent
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono-telemetry leading-relaxed">
                  Rocket launches only spend <span className="text-cyan-300 font-semibold">~8 to 12 minutes</span> in powered atmospheric flight before achieving orbit. Currently, no launch vehicle is actively ascending from any worldwide launchpad.
                </p>
                <div className="p-2.5 rounded-lg bg-black/40 border border-slate-800 text-[11px] font-mono-telemetry text-amber-300/90 flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    <strong>No tracking options available:</strong> Real-time tracking will automatically activate the moment the next rocket lifts off.
                  </span>
                </div>
              </div>

              {/* Next Scheduled Liftoff Card */}
              {nextScheduledLaunch && (
                <div className="p-4 rounded-xl border border-slate-800 bg-[#070b16] space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono-telemetry">
                    <span className="text-slate-400 font-bold uppercase flex items-center space-x-1.5">
                      <Clock className="w-3.5 h-3.5 text-cyan-400" />
                      <span>NEXT SCHEDULED LIFTOFF</span>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-blue-950/80 border border-blue-500/40 text-blue-300 text-[10px] font-bold">
                      {nextScheduledLaunch.status.code} • PAD STANDBY
                    </span>
                  </div>

                  <div>
                    <div className="text-base font-bold text-white font-display-telemetry">
                      <span className="text-cyan-300">{nextScheduledLaunch.rocket.name}</span>
                      <span className="text-slate-500 mx-2">•</span>
                      <span>{nextScheduledLaunch.mission.name}</span>
                    </div>
                    <div className="text-xs text-slate-400 font-mono-telemetry mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>{nextScheduledLaunch.agency.name}</span>
                      <span>•</span>
                      <span className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3 text-cyan-400" />
                        <span>{nextScheduledLaunch.pad.name}</span>
                      </span>
                    </div>
                  </div>

                  {/* Live Countdown Box */}
                  <div className="p-3 rounded-lg bg-[#040711] border border-cyan-500/30 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-mono-telemetry text-slate-400">
                        COUNTDOWN TO REAL-TIME LIFTOFF:
                      </div>
                      <div className="text-base sm:text-lg font-mono-telemetry font-bold text-cyan-300 tracking-wider">
                        T- {nextHours.toString().padStart(2, '0')}:{nextMins.toString().padStart(2, '0')}:{nextSecs.toString().padStart(2, '0')}
                      </div>
                    </div>

                    <div className="text-right text-[10px] font-mono-telemetry text-slate-400">
                      <div>NET: {new Date(nextScheduledLaunch.net).toLocaleDateString()}</div>
                      <div className="text-slate-500">{new Date(nextScheduledLaunch.net).toLocaleTimeString()}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* DEMO / SIMULATION TEST OPTION */}
              <div className="p-3.5 rounded-xl border border-dashed border-slate-800 bg-[#03060f] space-y-2 text-xs font-mono-telemetry">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 text-slate-300 font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Want to preview how the screen ascent works?</span>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                    TEST MODE
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  While waiting for the next real launch, you can run a 60-second simulated test ascent to test the vertical tracking icon on your screen.
                </p>
                <button
                  onClick={() =>
                    handleSelect({
                      id: 'simulation-demo-ascent',
                      rocketName: nextScheduledLaunch?.rocket.name || 'Falcon 9',
                      missionName: 'Simulated Orbital Ascent (Demo)',
                      agencyName: nextScheduledLaunch?.agency.name || 'SpaceX',
                      initialProgress: 25,
                      styleId: 'falcon',
                      isSimulation: true,
                    })
                  }
                  className="w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-cyan-950/60 border border-slate-700 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-300 font-bold transition-all flex items-center justify-center space-x-2"
                >
                  <Play className="w-3 h-3" />
                  <span>START TEST SIMULATION ASCENT</span>
                </button>
              </div>
            </div>
          ) : (
            /* CASE 2: REAL-TIME IN-FLIGHT MISSION EXISTS */
            <div className="space-y-3">
              <p className="text-xs font-mono-telemetry text-emerald-400 font-bold flex items-center space-x-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>{activeOngoingMissions.length} ACTIVE LAUNCH IN POWERED ASCENT:</span>
              </p>
              {activeOngoingMissions.map((mission) => {
                const isCurrent = currentTrackedId === mission.id;
                return (
                  <div
                    key={mission.id}
                    className={`p-3.5 sm:p-4 rounded-xl border transition-all ${
                      isCurrent
                        ? 'border-cyan-400 bg-cyan-950/40 shadow-[0_0_20px_rgba(6,182,212,0.25)]'
                        : 'border-slate-800/90 bg-[#070b17] hover:border-slate-700'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-400 text-[10px] font-mono-telemetry font-bold flex items-center space-x-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                            <span>{mission.statusText}</span>
                          </span>
                          <span className="text-[10px] font-mono-telemetry text-slate-400">
                            {mission.agencyName}
                          </span>
                        </div>

                        <div className="text-base font-bold text-white font-display-telemetry">
                          <span className="text-cyan-300">{mission.rocketName}</span>
                          <span className="text-slate-500 mx-1.5">•</span>
                          <span>{mission.missionName}</span>
                        </div>

                        <div className="text-xs text-slate-400 font-mono-telemetry mt-0.5">
                          {mission.stagePhase}
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          handleSelect({
                            id: mission.id,
                            rocketName: mission.rocketName,
                            missionName: mission.missionName,
                            agencyName: mission.agencyName,
                            initialProgress: mission.currentProgressPercent,
                            styleId: mission.styleId,
                          })
                        }
                        className={`px-3.5 py-2 rounded-xl text-xs font-mono-telemetry font-bold uppercase transition-all flex items-center justify-center space-x-2 shrink-0 ${
                          isCurrent
                            ? 'bg-emerald-500 text-black'
                            : 'bg-cyan-500 hover:bg-cyan-400 text-black shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                        }`}
                      >
                        <Rocket className="w-3.5 h-3.5" />
                        <span>{isCurrent ? 'CURRENTLY TRACKING' : 'TRACK LAUNCH'}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Progress Bar & Telemetry Readout */}
                    <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono-telemetry">
                        <span className="text-cyan-300 font-bold flex items-center space-x-1">
                          <Flame className="w-3 h-3 text-amber-400" />
                          <span>FLIGHT PROGRESS: {mission.currentProgressPercent}% OF SCREEN HEIGHT</span>
                        </span>
                        <span className="text-slate-400">
                          {mission.missionTime} • ALT: {mission.altitudeKm} km
                        </span>
                      </div>

                      <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-500 via-sky-400 to-emerald-400 transition-all duration-300"
                          style={{ width: `${mission.currentProgressPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 sm:p-4 border-t border-slate-800 bg-[#03060f] flex items-center justify-between text-xs font-mono-telemetry text-slate-400">
          <span>Powered Ascent Duration: ~10 mins to Orbit</span>
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};
