import React, { useState, useEffect } from 'react';
import { ThemeSelectionMode, SiteThemeId, DailyThemeData } from '../types';
import {
  resolveActiveThemeId,
  getDailyThemeData,
  getTimeUntilNextDailyRotation,
} from '../services/themeService';
import { soundEffects } from '../services/soundEffects';
import {
  Palette,
  X,
  Sparkles,
  Rocket,
  Eye,
  RotateCw,
  Clock,
  Check,
  Compass,
  Layers,
  Wrench,
  Sun,
  ShieldCheck,
} from 'lucide-react';

interface ThemeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMode: ThemeSelectionMode;
  onSelectThemeMode: (mode: ThemeSelectionMode) => void;
}

export const ThemeSelectorModal: React.FC<ThemeSelectorModalProps> = ({
  isOpen,
  onClose,
  currentMode,
  onSelectThemeMode,
}) => {
  if (!isOpen) return null;

  const [timeRemaining, setTimeRemaining] = useState(getTimeUntilNextDailyRotation());

  // Update countdown to next daily rotation every second
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining(getTimeUntilNextDailyRotation());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const activeThemeId = resolveActiveThemeId(currentMode);
  const todayData = getDailyThemeData(activeThemeId);

  // Theme options available to choose
  const themeOptions: {
    id: ThemeSelectionMode;
    themeId: SiteThemeId;
    title: string;
    badge: string;
    layoutCategory: string;
    description: string;
    palette: string[];
    bgPreviewClass: string;
    borderPreviewClass: string;
    icon: React.ReactNode;
    dailyNote: string;
  }[] = [
    {
      id: 'default',
      themeId: 'default',
      title: 'Mission Control Cyber HUD',
      badge: 'DEFAULT',
      layoutCategory: 'Tactical Mission Control',
      description: 'The standard aerospace telemetry layout with clean cyan gridlines, radar spaceport tracking, and high-contrast flight cards.',
      palette: ['#06b6d4', '#10b981', '#05070c'],
      bgPreviewClass: 'bg-[#05070c] space-grid-bg',
      borderPreviewClass: 'border-cyan-500/40 hover:border-cyan-400',
      icon: <Rocket className="w-5 h-5 text-cyan-400" />,
      dailyNote: 'Fixed standard layout • Preserves the original mission console look',
    },
    {
      id: 'deep_cosmos',
      themeId: 'deep_cosmos',
      title: 'Deep Cosmos & Nebula',
      badge: 'SPACE THEME',
      layoutCategory: 'Panoramic Stargazer Layout',
      description: 'Expansive astronomical layout with celestial coordinate overlays, deep violet starfields, and daily-rotating nebula spotlights.',
      palette: ['#818cf8', '#c084fc', '#38bdf8', '#030209'],
      bgPreviewClass: 'bg-[#030209] space-nebula-bg',
      borderPreviewClass: 'border-indigo-500/40 hover:border-indigo-400',
      icon: <Sparkles className="w-5 h-5 text-indigo-400" />,
      dailyNote: `Today's Celestial Focus: ${getDailyThemeData('deep_cosmos').todayFeatureTitle}`,
    },
    {
      id: 'rocket_tech',
      themeId: 'rocket_tech',
      title: 'Propulsion Blueprint & CAD',
      badge: 'ROCKET TECH THEME',
      layoutCategory: 'Aerospace Avionics Layout',
      description: 'Technical engineering schematic layout with drafting CAD grid, combustion chamber pressure metrics, and daily rocket engine teardowns.',
      palette: ['#f59e0b', '#fb923c', '#d97706', '#06090f'],
      bgPreviewClass: 'bg-[#06090f] blueprint-grid-bg',
      borderPreviewClass: 'border-amber-500/40 hover:border-amber-400',
      icon: <Wrench className="w-5 h-5 text-amber-400" />,
      dailyNote: `Today's Propulsion Tech: ${getDailyThemeData('rocket_tech').todayFeatureTitle}`,
    },
    {
      id: 'telescope_imagery',
      themeId: 'telescope_imagery',
      title: 'Deep Field Observatory',
      badge: 'TELESCOPE THEME',
      layoutCategory: 'JWST Astrophotography Layout',
      description: 'Astrophotography layout framed with hexagonal beryllium gold mirrors, infrared spectroscopy gauges, and daily deep field imagery targets.',
      palette: ['#fbbf24', '#f43f5e', '#e11d48', '#020306'],
      bgPreviewClass: 'bg-[#020306] telescope-obs-bg',
      borderPreviewClass: 'border-amber-400/40 hover:border-amber-300',
      icon: <Eye className="w-5 h-5 text-amber-300" />,
      dailyNote: `Today's Deep Field Target: ${getDailyThemeData('telescope_imagery').todayFeatureTitle}`,
    },
  ];

  const handlePickMode = (mode: ThemeSelectionMode) => {
    soundEffects.playTelemetryPing();
    onSelectThemeMode(mode);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-700/80 bg-[#060a14] shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col max-h-[90vh] overflow-hidden text-slate-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-[#0a0f1d] to-[#060a14]">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-cyan-400">
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold font-display-telemetry text-white flex items-center space-x-2">
                  <span>THEMES & LAYOUT ARCHITECTURE</span>
                  <span className="text-cyan-400 text-xs font-mono-telemetry font-normal">/ DAILY EVOLUTION</span>
                </h3>
                <p className="text-xs text-slate-400 font-mono-telemetry mt-0.5">
                  Select your active website theme & layout style or enable automated daily updates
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

          {/* Daily Auto-Rotation Master Banner */}
          <div className="mt-4 p-3 rounded-xl border border-cyan-500/30 bg-[#040813] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center space-x-3">
              <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 shrink-0">
                <RotateCw className={`w-4 h-4 ${currentMode === 'daily_auto' ? 'animate-spin' : ''}`} />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono-telemetry font-bold text-white uppercase">
                    Daily Automated Update
                  </span>
                  <span className="text-[10px] font-mono-telemetry px-1.5 py-0.2 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-300 font-semibold">
                    AUTO-CYCLE
                  </span>
                </div>
                <p className="text-[11px] font-mono-telemetry text-slate-400">
                  Rotates between Space, Rocket Tech & Telescope themes automatically every 24 hours at 00:00 UTC.
                </p>
              </div>
            </div>

            <button
              onClick={() => handlePickMode(currentMode === 'daily_auto' ? 'default' : 'daily_auto')}
              className={`px-3.5 py-2 rounded-xl text-xs font-mono-telemetry font-bold uppercase transition-all shrink-0 flex items-center justify-center space-x-1.5 ${
                currentMode === 'daily_auto'
                  ? 'bg-emerald-500 text-black shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                  : 'bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500'
              }`}
            >
              {currentMode === 'daily_auto' ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>ACTIVE (DAILY)</span>
                </>
              ) : (
                <span>ENABLE AUTO-CYCLE</span>
              )}
            </button>
          </div>
        </div>

        {/* Modal Body: Theme Cards Grid */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 max-h-[60vh]">
          {/* Daily Countdown Notice */}
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#04060c] border border-slate-800/80 text-[11px] font-mono-telemetry text-slate-400">
            <span className="flex items-center space-x-1.5">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>
                NEXT DAILY ROTATION IN:{' '}
                <strong className="text-slate-200">
                  {timeRemaining.hours.toString().padStart(2, '0')}h {timeRemaining.minutes.toString().padStart(2, '0')}m {timeRemaining.seconds.toString().padStart(2, '0')}s
                </strong>{' '}
                (00:00 UTC)
              </span>
            </span>
            <span className="hidden sm:inline text-slate-500">Day {Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000)} of Year</span>
          </div>

          <div className="grid grid-cols-1 gap-3.5">
            {themeOptions.map((opt) => {
              const isSelected = currentMode === opt.id || (currentMode === 'daily_auto' && activeThemeId === opt.themeId);

              return (
                <div
                  key={opt.id}
                  onClick={() => handlePickMode(opt.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${opt.bgPreviewClass} ${
                    isSelected
                      ? 'border-cyan-400 ring-2 ring-cyan-500/30 shadow-[0_0_25px_rgba(6,182,212,0.25)]'
                      : 'border-slate-800 hover:border-slate-700 bg-opacity-70'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start space-x-3">
                      <div className="p-2.5 rounded-xl border border-slate-700/80 bg-slate-900/80 shrink-0">
                        {opt.icon}
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-white font-display-telemetry">
                            {opt.title}
                          </span>
                          <span className="text-[9px] font-mono-telemetry font-bold px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-slate-300 uppercase">
                            {opt.badge}
                          </span>
                          <span className="text-[10px] font-mono-telemetry text-cyan-400">
                            • {opt.layoutCategory}
                          </span>
                        </div>

                        <p className="text-xs font-mono-telemetry text-slate-400 leading-relaxed max-w-lg">
                          {opt.description}
                        </p>

                        <div className="pt-1 text-[11px] font-mono-telemetry text-cyan-300 flex items-center space-x-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                          <span>{opt.dailyNote}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0">
                      {/* Color Palette Swatches */}
                      <div className="flex items-center space-x-1.5 p-1 rounded-lg bg-black/50 border border-slate-800">
                        {opt.palette.map((color, idx) => (
                          <div
                            key={idx}
                            className="w-3.5 h-3.5 rounded-full border border-white/20"
                            style={{ backgroundColor: color }}
                            title={color}
                          />
                        ))}
                      </div>

                      <button
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono-telemetry font-bold uppercase transition-all flex items-center space-x-1 ${
                          isSelected
                            ? 'bg-cyan-500 text-black font-extrabold shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                            : 'bg-slate-800 group-hover:bg-slate-700 text-slate-300'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>SELECTED</span>
                          </>
                        ) : (
                          <span>APPLY THEME</span>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-[#040710] flex items-center justify-between text-xs font-mono-telemetry">
          <button
            onClick={() => handlePickMode('default')}
            className="text-slate-400 hover:text-white transition-colors flex items-center space-x-1"
          >
            <span>Reset to Default Layout</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-colors"
          >
            DONE
          </button>
        </div>
      </div>
    </div>
  );
};
