import React, { useState, useMemo, useRef } from 'react';
import { LaunchItem } from '../types';
import {
  GLOBAL_SPACEPORTS,
  SpaceportData,
  SpaceportRegion,
} from '../data/spaceports';
import {
  WORLD_NATURAL_EARTH,
  geoToMapCoords,
  mapCoordsToGeo,
  formatTelemetryGeo,
  generateAzimuthWedge,
} from '../data/worldMapData';
import {
  MapPin,
  Navigation,
  Compass,
  Calendar,
  ArrowRight,
  Radio,
  Search,
  Crosshair,
  Layers,
  Sparkles,
  Clock,
  X,
  Rocket,
  ExternalLink,
} from 'lucide-react';
import { soundEffects } from '../services/soundEffects';
import { DailyThemeData } from '../types';

interface WorldPadMapProps {
  launches: LaunchItem[];
  onSelectLaunch: (launch: LaunchItem) => void;
  themeData?: DailyThemeData;
}

export const WorldPadMap: React.FC<WorldPadMapProps> = ({ launches, onSelectLaunch, themeData }) => {
  const activeThemeId = themeData?.id || 'default';
  const themeAccentHex = themeData?.accentHex || '#06b6d4';
  const [selectedPadId, setSelectedPadId] = useState<string>('slc-40-ccafs');
  // Track which port has its on-map info card open (only shown when a specific port is clicked)
  const [clickedPadId, setClickedPadId] = useState<string | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<SpaceportRegion>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAzimuthCorridor, setShowAzimuthCorridor] = useState<boolean>(true);
  const [hoveredCoords, setHoveredCoords] = useState<{ lat: number; lon: number } | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Match live upcoming launches from LL2 API to respective spaceports
  const spaceportsWithLaunches = useMemo(() => {
    return GLOBAL_SPACEPORTS.map((spaceport) => {
      const matchedLaunches = launches.filter((launch) => {
        // 1. Precise geodetic distance match (within ~65km / 0.6 degrees)
        if (launch.pad.latitude && launch.pad.longitude) {
          const latDiff = Math.abs(launch.pad.latitude - spaceport.latitude);
          const lonDiff = Math.abs(launch.pad.longitude - spaceport.longitude);
          if (latDiff < 0.6 && lonDiff < 0.6) {
            return true;
          }
        }

        // 2. Keyword matching fallback
        const padText = `${launch.pad.name} ${launch.pad.locationName} ${launch.pad.country}`.toLowerCase();
        const portName = spaceport.shortName.toLowerCase();
        const locName = spaceport.locationName.toLowerCase();

        if (spaceport.id.includes('ksc') && (padText.includes('kennedy') || padText.includes('39a') || padText.includes('39b'))) return true;
        if (spaceport.id.includes('slc-40') && (padText.includes('canaveral') || padText.includes('slc-40') || padText.includes('slc-41') || padText.includes('lc-36'))) return true;
        if (spaceport.id.includes('starbase') && (padText.includes('starbase') || padText.includes('boca chica'))) return true;
        if (spaceport.id.includes('vandenberg') && padText.includes('vandenberg')) return true;
        if (spaceport.id.includes('kourou') && (padText.includes('kourou') || padText.includes('guiana'))) return true;
        if (spaceport.id.includes('sriharikota') && (padText.includes('sriharikota') || padText.includes('satish'))) return true;
        if (spaceport.id.includes('tanegashima') && padText.includes('tanegashima')) return true;
        if (spaceport.id.includes('mahia') && (padText.includes('mahia') || padText.includes('rocket lab'))) return true;
        if (spaceport.id.includes('wenchang') && (padText.includes('wenchang') || padText.includes('hainan'))) return true;
        if (spaceport.id.includes('baikonur') && padText.includes('baikonur')) return true;
        if (spaceport.id.includes('wallops') && padText.includes('wallops')) return true;
        if (spaceport.id.includes('plesetsk') && padText.includes('plesetsk')) return true;
        if (spaceport.id.includes('vostochny') && padText.includes('vostochny')) return true;
        if (spaceport.id.includes('naro') && padText.includes('naro')) return true;
        if (spaceport.id.includes('palmachim') && padText.includes('palmachim')) return true;

        return padText.includes(portName) || padText.includes(locName);
      });

      return {
        ...spaceport,
        launchesFromPad: matchedLaunches,
      };
    });
  }, [launches]);

  // Filter spaceports by region and search text
  const filteredSpaceports = useMemo(() => {
    return spaceportsWithLaunches.filter((port) => {
      if (selectedRegion !== 'ALL' && port.region !== selectedRegion) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchName = port.name.toLowerCase().includes(query);
        const matchCountry = port.country.toLowerCase().includes(query);
        const matchLoc = port.locationName.toLowerCase().includes(query);
        const matchRockets = port.primaryRockets.some((r) => r.toLowerCase().includes(query));
        const matchOperator = port.operator.toLowerCase().includes(query);
        return matchName || matchCountry || matchLoc || matchRockets || matchOperator;
      }
      return true;
    });
  }, [spaceportsWithLaunches, selectedRegion, searchQuery]);

  const selectedPad = useMemo(() => {
    return (
      spaceportsWithLaunches.find((p) => p.id === selectedPadId) ||
      spaceportsWithLaunches[0]
    );
  }, [spaceportsWithLaunches, selectedPadId]);

  // When a user clicks a spaceport pin, show that specific port's info
  const handlePadClick = (e: React.MouseEvent, padId: string) => {
    e.stopPropagation();
    soundEffects.playTelemetryPing();
    setSelectedPadId(padId);
    setClickedPadId(padId);
  };

  // Clicking on map background dismisses active popup callout
  const handleMapBackgroundClick = () => {
    if (clickedPadId) {
      setClickedPadId(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    const geo = mapCoordsToGeo(xPct, yPct);
    setHoveredCoords(geo);
  };

  const handleMouseLeave = () => {
    setHoveredCoords(null);
  };

  // Calculate coordinates of currently selected pad
  const selectedCoords = useMemo(() => {
    return geoToMapCoords(selectedPad.latitude, selectedPad.longitude);
  }, [selectedPad]);

  // Generate azimuth wedge corridor for selected pad
  const azimuthWedgePath = useMemo(() => {
    if (!showAzimuthCorridor) return null;
    return generateAzimuthWedge(
      selectedPad.latitude,
      selectedPad.longitude,
      selectedPad.azimuthRangeDeg[0],
      selectedPad.azimuthRangeDeg[1],
      70
    );
  }, [selectedPad, showAzimuthCorridor]);

  const totalUpcomingCount = useMemo(() => {
    return spaceportsWithLaunches.reduce((acc, p) => acc + p.launchesFromPad.length, 0);
  }, [spaceportsWithLaunches]);

  const scrollToDossier = () => {
    const el = document.getElementById('spaceport-dossier-panel');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const mapFrameStyles = {
    default: {
      headerBorder: 'border-cyan-950/70',
      border: 'border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.08)]',
      hudBorder: 'border-cyan-500/40',
      hudText: 'text-cyan-300',
      hudIcon: 'text-cyan-400',
      tagText: 'text-cyan-400',
      azimuthStop: '#06b6d4',
    },
    deep_cosmos: {
      headerBorder: 'border-indigo-950/80',
      border: 'border-indigo-500/40 shadow-[0_0_50px_rgba(129,140,248,0.15)]',
      hudBorder: 'border-indigo-500/50',
      hudText: 'text-indigo-300',
      hudIcon: 'text-indigo-400',
      tagText: 'text-indigo-400',
      azimuthStop: '#818cf8',
    },
    rocket_tech: {
      headerBorder: 'border-amber-950/80',
      border: 'border-amber-500/40 shadow-[0_0_50px_rgba(245,158,11,0.15)]',
      hudBorder: 'border-amber-500/50',
      hudText: 'text-amber-300',
      hudIcon: 'text-amber-400',
      tagText: 'text-amber-400',
      azimuthStop: '#f59e0b',
    },
    telescope_imagery: {
      headerBorder: 'border-amber-950/80',
      border: 'border-amber-400/40 shadow-[0_0_50px_rgba(251,191,36,0.15)]',
      hudBorder: 'border-amber-400/50',
      hudText: 'text-amber-300',
      hudIcon: 'text-amber-400',
      tagText: 'text-amber-300',
      azimuthStop: '#fbbf24',
    },
  }[activeThemeId] || {
    headerBorder: 'border-cyan-950/70',
    border: 'border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.08)]',
    hudBorder: 'border-cyan-500/40',
    hudText: 'text-cyan-300',
    hudIcon: 'text-cyan-400',
    tagText: 'text-cyan-400',
    azimuthStop: '#06b6d4',
  };

  return (
    <div className="space-y-6">
      {/* 1. Header telemetry & Radar Controls */}
      <div className={`flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 rounded-2xl border ${mapFrameStyles.headerBorder} bg-[#060913] shadow-lg`}>
        <div>
          <div className={`flex items-center space-x-2 ${mapFrameStyles.tagText} text-xs font-mono-telemetry uppercase tracking-wider mb-1`}>
            <Navigation className="w-4 h-4 animate-pulse" />
            <span>GEODETIC CARTOGRAPHY & RADAR NETWORK</span>
          </div>
          <h2 className="font-display-telemetry text-xl sm:text-2xl font-bold text-slate-100 flex items-center space-x-2.5">
            <span>GLOBAL SPACEPORT RADAR CONSOLE</span>
          </h2>
          <p className="text-xs font-mono-telemetry text-slate-400 mt-1 max-w-2xl">
            Accurate Natural Earth cartography across {GLOBAL_SPACEPORTS.length} world spaceports. Click any spaceport pin to inspect telemetry, vehicles, and orbital launch corridors.
          </p>
        </div>

        {/* Global Telemetry Counters */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono-telemetry">
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#04060b] border border-slate-800">
            <Radio className={`w-3.5 h-3.5 ${mapFrameStyles.hudIcon} animate-pulse`} />
            <span className="text-slate-400">TRACKED:</span>
            <span className={`font-bold ${mapFrameStyles.hudText}`}>{GLOBAL_SPACEPORTS.length} SPACEPORTS</span>
          </div>

          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#04060b] border border-emerald-900/50">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-slate-400">ACTIVE MISSIONS:</span>
            <span className="font-bold text-emerald-400">{totalUpcomingCount} SCHEDULED</span>
          </div>

          <button
            onClick={() => setShowAzimuthCorridor(!showAzimuthCorridor)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-telemetry transition-colors border ${
              showAzimuthCorridor
                ? `${mapFrameStyles.hudText} ${mapFrameStyles.hudBorder} bg-slate-900/80`
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>AZIMUTH CONES: {showAzimuthCorridor ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* 2. Geographically Accurate World Radar Map */}
      <div
        ref={mapContainerRef}
        onClick={handleMapBackgroundClick}
        className={`relative w-full aspect-[2/1] rounded-2xl border ${mapFrameStyles.border} bg-[#02050b] overflow-hidden select-none`}
      >
        {/* Real-time Cursor Coordinates HUD (Top Right) */}
        <div className={`absolute top-3 right-3 z-30 flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#050914]/90 border ${mapFrameStyles.hudBorder} backdrop-blur-md text-[11px] font-mono-telemetry text-slate-300 pointer-events-none shadow-md`}>
          <Crosshair className={`w-3.5 h-3.5 ${mapFrameStyles.hudIcon} animate-spin`} />
          <span className="text-slate-400">COORDS:</span>
          <span className={`font-bold ${mapFrameStyles.hudText}`}>
            {hoveredCoords
              ? formatTelemetryGeo(hoveredCoords.lat, hoveredCoords.lon)
              : formatTelemetryGeo(selectedPad.latitude, selectedPad.longitude)}
          </span>
        </div>

        {/* Projection Reference Watermark & Legend (Top Left) */}
        <div className="absolute top-3 left-3 z-30 hidden sm:flex items-center space-x-2 px-2.5 py-1 rounded bg-[#04060c]/85 border border-slate-800 text-[10px] font-mono-telemetry text-slate-400 pointer-events-none">
          <span className={`${mapFrameStyles.tagText} font-bold`}>NATURAL EARTH WGS-84</span>
          <span>•</span>
          <span>PLATE CARRÉE EQUIRECTANGULAR</span>
        </div>

        {/* SVG Vector Ocean, Natural Earth Landmasses, and Grid Lines */}
        <svg
          viewBox="0 0 1000 500"
          className="absolute inset-0 w-full h-full cursor-crosshair"
          xmlns="http://www.w3.org/2000/svg"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <defs>
            {/* Azimuth launch corridor gradient */}
            <linearGradient id="azimuthGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={mapFrameStyles.azimuthStop} stopOpacity="0.5" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.05" />
            </linearGradient>

            {/* Ocean subtle pattern */}
            <pattern id="oceanGrid" width="50" height="50" patternUnits="userSpaceOnUse">
              <circle cx="25" cy="25" r="0.5" fill="#0ea5e9" opacity="0.12" />
            </pattern>
          </defs>

          {/* Ocean Background Layer */}
          <rect width="1000" height="500" fill="#020713" />
          <rect width="1000" height="500" fill="url(#oceanGrid)" />

          {/* Graticule Grid Lines (Every 30 degrees = 83.33px) */}
          {[0, 83.3, 166.7, 250, 333.3, 416.7, 500, 583.3, 666.7, 750, 833.3, 916.7, 1000].map((x, i) => (
            <line
              key={`lon-${i}`}
              x1={x}
              y1={0}
              x2={x}
              y2={500}
              stroke="#082f49"
              strokeWidth={x === 500 ? '1' : '0.5'}
              strokeDasharray={x === 500 ? 'none' : '3 3'}
              opacity={x === 500 ? '0.7' : '0.3'}
            />
          ))}

          {[83.3, 166.7, 250, 333.3, 416.7].map((y, i) => (
            <line
              key={`lat-${i}`}
              x1={0}
              y1={y}
              x2={1000}
              y2={y}
              stroke="#082f49"
              strokeWidth={y === 250 ? '1' : '0.5'}
              strokeDasharray={y === 250 ? 'none' : '3 3'}
              opacity={y === 250 ? '0.8' : '0.3'}
            />
          ))}

          {/* Equator (0° Latitude) glowing line with label */}
          <line
            x1={0}
            y1={250}
            x2={1000}
            y2={250}
            stroke={themeAccentHex}
            strokeWidth="1.2"
            opacity="0.65"
          />
          <text
            x={15}
            y={246}
            fill={themeAccentHex}
            fontSize="8"
            fontFamily="monospace"
            letterSpacing="1"
            opacity="0.8"
          >
            0° EQUATORIAL PLANE
          </text>

          {/* Tropic of Cancer (23.44° N -> y = 184.9) */}
          <line
            x1={0}
            y1={184.9}
            x2={1000}
            y2={184.9}
            stroke="#0ea5e9"
            strokeWidth="0.6"
            strokeDasharray="4 4"
            opacity="0.3"
          />
          <text
            x={920}
            y={182}
            fill="#0ea5e9"
            fontSize="7"
            fontFamily="monospace"
            opacity="0.5"
          >
            23.4° N TROPIC
          </text>

          {/* Tropic of Capricorn (23.44° S -> y = 315.1) */}
          <line
            x1={0}
            y1={315.1}
            x2={1000}
            y2={315.1}
            stroke="#0ea5e9"
            strokeWidth="0.6"
            strokeDasharray="4 4"
            opacity="0.3"
          />
          <text
            x={920}
            y={312}
            fill="#0ea5e9"
            fontSize="7"
            fontFamily="monospace"
            opacity="0.5"
          >
            23.4° S TROPIC
          </text>

          {/* 100% Cartographically Accurate Natural Earth Landmasses */}
          <g id="natural-earth-land">
            <path
              d={WORLD_NATURAL_EARTH.land}
              fill="#061224"
              stroke="#0284c7"
              strokeWidth="0.8"
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity="0.95"
            />
          </g>

          {/* International Sovereign Borders */}
          <g id="natural-earth-borders">
            <path
              d={WORLD_NATURAL_EARTH.borders}
              fill="none"
              stroke="#0c4a6e"
              strokeWidth="0.5"
              strokeDasharray="2 2"
              opacity="0.65"
            />
          </g>

          {/* Launch Azimuth Corridor Wedge for selected pad */}
          {azimuthWedgePath && (
            <g id="azimuth-corridor-layer">
              <path
                d={azimuthWedgePath}
                fill="url(#azimuthGradient)"
                stroke="#06b6d4"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.85"
              />
              <circle
                cx={selectedCoords.x}
                cy={selectedCoords.y}
                r="70"
                fill="none"
                stroke="#06b6d4"
                strokeWidth="0.5"
                strokeDasharray="2 4"
                opacity="0.4"
              />
            </g>
          )}

          {/* Range rings around selected pad */}
          <circle
            cx={selectedCoords.x}
            cy={selectedCoords.y}
            r="16"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="1"
            opacity="0.75"
          />
          <circle
            cx={selectedCoords.x}
            cy={selectedCoords.y}
            r="32"
            fill="none"
            stroke="#0891b2"
            strokeWidth="0.5"
            strokeDasharray="2 2"
            opacity="0.4"
          />
        </svg>

        {/* Atmospheric vignette border overlay */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_60%,rgba(2,6,15,0.85)_100%)]" />

        {/* Spaceport Interactive Pins (No tooltips on hover - Info ONLY shows when clicked) */}
        {filteredSpaceports.map((pad) => {
          const { xPct, yPct } = geoToMapCoords(pad.latitude, pad.longitude);
          const isSelected = selectedPadId === pad.id;
          const isClickedCardOpen = clickedPadId === pad.id;
          const hasLaunches = pad.launchesFromPad.length > 0;

          // Compute smart placement for the clicked port popover so it never clips off-screen
          const isFarRight = xPct > 68;
          const isFarLeft = xPct < 32;
          const isTopHalf = yPct < 42;

          let calloutPlacementClasses = 'bottom-full mb-3.5 left-1/2 -translate-x-1/2';
          if (isFarRight && !isTopHalf) {
            calloutPlacementClasses = 'bottom-full mb-3.5 right-0 translate-x-3';
          } else if (isFarRight && isTopHalf) {
            calloutPlacementClasses = 'top-full mt-3.5 right-0 translate-x-3';
          } else if (isFarLeft && !isTopHalf) {
            calloutPlacementClasses = 'bottom-full mb-3.5 left-0 -translate-x-3';
          } else if (isFarLeft && isTopHalf) {
            calloutPlacementClasses = 'top-full mt-3.5 left-0 -translate-x-3';
          } else if (isTopHalf) {
            calloutPlacementClasses = 'top-full mt-3.5 left-1/2 -translate-x-1/2';
          }

          return (
            <div
              key={pad.id}
              style={{ left: `${xPct}%`, top: `${yPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 ${isClickedCardOpen ? 'z-50' : isSelected ? 'z-30' : 'z-20'}`}
            >
              {/* Radar Ping Ripple when pad has imminent active missions */}
              {hasLaunches && (
                <span className="absolute -inset-2.5 rounded-full bg-emerald-400/25 animate-ping pointer-events-none" />
              )}

              {/* Pin marker icon - Click to show port info. Hover has NO info popup */}
              <button
                type="button"
                onClick={(e) => handlePadClick(e, pad.id)}
                title={pad.name}
                className={`relative flex items-center justify-center rounded-full transition-all duration-150 cursor-pointer focus:outline-none ${
                  isSelected
                    ? 'w-7 h-7 bg-cyan-400 border-2 border-white text-black shadow-[0_0_25px_rgba(6,182,212,1)] scale-110'
                    : hasLaunches
                    ? 'w-5 h-5 bg-emerald-950 border border-emerald-400 text-emerald-300 hover:scale-125 hover:border-white shadow-[0_0_15px_rgba(52,211,153,0.5)]'
                    : 'w-4 h-4 bg-[#091122] border border-cyan-600/70 text-cyan-400 hover:scale-125 hover:border-cyan-200'
                }`}
              >
                <MapPin className={isSelected ? 'w-3.5 h-3.5' : 'w-2.5 h-2.5'} />
              </button>

              {/* ONLY SHOW PORT INFO WHEN A SPECIFIC PORT IS CLICKED */}
              {isClickedCardOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className={`absolute ${calloutPlacementClasses} w-72 sm:w-80 p-3.5 rounded-xl bg-[#040814]/98 border-2 border-cyan-400 shadow-[0_0_35px_rgba(6,182,212,0.4)] backdrop-blur-xl text-slate-100 z-50 animate-in fade-in zoom-in-95 duration-150`}
                >
                  {/* Header: Flag, Name, Close button */}
                  <div className="flex items-start justify-between gap-2 border-b border-cyan-900/60 pb-2 mb-2.5">
                    <div className="flex items-start space-x-2 min-w-0">
                      <span className="text-xl shrink-0 mt-0.5">{pad.countryFlag}</span>
                      <div className="min-w-0">
                        <h4 className="font-display-telemetry text-sm font-bold text-slate-100 leading-snug truncate">
                          {pad.name}
                        </h4>
                        <p className="text-[10px] font-mono-telemetry text-cyan-400 truncate">
                          {pad.locationName} • {pad.country}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setClickedPadId(null)}
                      className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Port Info Details */}
                  <div className="space-y-2 text-xs font-mono-telemetry">
                    <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                      <div className="p-1.5 rounded bg-[#070e1e] border border-slate-800">
                        <span className="text-slate-500 block uppercase">Coordinates</span>
                        <span className="font-bold text-slate-200">
                          {formatTelemetryGeo(pad.latitude, pad.longitude)}
                        </span>
                      </div>
                      <div className="p-1.5 rounded bg-[#070e1e] border border-slate-800">
                        <span className="text-slate-500 block uppercase">Operator</span>
                        <span className="font-bold text-cyan-300 truncate block">
                          {pad.operator}
                        </span>
                      </div>
                    </div>

                    <div className="p-2 rounded bg-[#070e1e] border border-slate-800">
                      <span className="text-[10px] text-slate-500 block uppercase mb-0.5">Primary Rockets</span>
                      <span className="text-[11px] text-slate-300 font-semibold leading-tight block">
                        {pad.primaryRockets.slice(0, 4).join(', ')}
                      </span>
                    </div>

                    {/* Active Launches from this Port */}
                    {hasLaunches ? (
                      <div className="p-2 rounded bg-emerald-950/40 border border-emerald-500/40">
                        <div className="flex items-center justify-between text-[11px] text-emerald-300 font-bold mb-1">
                          <span className="flex items-center space-x-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            <span>{pad.launchesFromPad.length} Scheduled Mission(s)</span>
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-200 truncate font-semibold">
                          {pad.launchesFromPad[0].name}
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectLaunch(pad.launchesFromPad[0])}
                          className="mt-1.5 w-full flex items-center justify-center space-x-1 px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-[11px] transition-colors"
                        >
                          <Rocket className="w-3 h-3" />
                          <span>View Flight Dossier</span>
                        </button>
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-500 italic py-0.5">
                        No immediate launches scheduled in current 10-flight window.
                      </div>
                    )}

                    {/* View Full Spaceport Dossier Link */}
                    <button
                      type="button"
                      onClick={() => {
                        scrollToDossier();
                        setClickedPadId(null);
                      }}
                      className="w-full flex items-center justify-center space-x-1.5 py-1.5 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 text-xs font-bold transition-colors"
                    >
                      <span>Explore Full Dossier Below</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 3. Spaceport Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-800 bg-[#060913]">
        {/* Search input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search 32 spaceports by name, country, rocket, or operator..."
            className="w-full pl-9 pr-3 py-1.5 bg-[#03060c] border border-slate-800 rounded-lg text-xs font-mono-telemetry text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Region filter pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs font-mono-telemetry scrollbar-none">
          {(['ALL', 'Americas', 'Europe', 'Asia-Pacific', 'Eurasia', 'Middle East & Africa'] as SpaceportRegion[]).map(
            (region) => (
              <button
                key={region}
                onClick={() => {
                  soundEffects.playTelemetryPing();
                  setSelectedRegion(region);
                }}
                className={`px-2.5 py-1 rounded-md transition-colors shrink-0 ${
                  selectedRegion === region
                    ? 'bg-cyan-500 text-black font-bold'
                    : 'bg-[#0a0f1c] text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {region === 'ALL' ? 'ALL REGIONS (32)' : region.toUpperCase()}
              </button>
            )
          )}
        </div>
      </div>

      {/* 4. Selected Spaceport Deep Technical Dossier Panel */}
      <div
        id="spaceport-dossier-panel"
        className="p-5 sm:p-6 rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-[#060a15] to-[#04060c] space-y-5 shadow-xl scroll-mt-20"
      >
        {/* Top title & geographic telemetry */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-telemetry text-cyan-400 mb-1">
              <span className="text-base">{selectedPad.countryFlag}</span>
              <span className="font-semibold text-slate-200">{selectedPad.country}</span>
              <span>•</span>
              <span className="text-cyan-400">{selectedPad.operator}</span>
              <span>•</span>
              <span className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 text-[10px]">
                {selectedPad.region.toUpperCase()}
              </span>
            </div>

            <h3 className="font-display-telemetry text-xl sm:text-2xl font-bold text-slate-100">
              {selectedPad.name}
            </h3>
            <p className="text-xs font-mono-telemetry text-slate-400 mt-0.5">
              {selectedPad.locationName}
            </p>
          </div>

          {/* Quick telemetry badges */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono-telemetry">
            <div className="p-2.5 rounded-lg bg-[#040711] border border-slate-800">
              <span className="text-[10px] text-slate-500 block uppercase">Coordinates</span>
              <span className="font-bold text-slate-200">
                {formatTelemetryGeo(selectedPad.latitude, selectedPad.longitude)}
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-[#040711] border border-slate-800">
              <span className="text-[10px] text-slate-500 block uppercase">Elevation</span>
              <span className="font-bold text-slate-200">{selectedPad.elevationM} meters ASL</span>
            </div>

            <div className="p-2.5 rounded-lg bg-[#040711] border border-slate-800">
              <span className="text-[10px] text-slate-500 block uppercase">Historical Launches</span>
              <span className="font-bold text-cyan-400">{selectedPad.totalLaunches}+ orbital</span>
            </div>

            <div className="p-2.5 rounded-lg bg-[#040711] border border-slate-800">
              <span className="text-[10px] text-slate-500 block uppercase">Established</span>
              <span className="font-bold text-slate-200">{selectedPad.establishedYear}</span>
            </div>
          </div>
        </div>

        {/* Spaceport description & Key Highlights */}
        <div className="space-y-2.5">
          <p className="text-xs font-mono-telemetry text-slate-300 leading-relaxed">
            {selectedPad.description}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {selectedPad.highlights.map((item, idx) => (
              <span
                key={idx}
                className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-cyan-950/40 border border-cyan-500/20 text-[11px] font-mono-telemetry text-cyan-300"
              >
                <Sparkles className="w-3 h-3 text-cyan-400" />
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Launch Capabilities & Azimuth Corridors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-xl border border-slate-800/80 bg-[#040711]">
          <div className="space-y-1">
            <span className="text-[11px] font-mono-telemetry uppercase text-slate-500 block">
              PRIMARY LAUNCH VEHICLES:
            </span>
            <div className="text-xs font-mono-telemetry text-slate-200 font-semibold">
              {selectedPad.primaryRockets.join(' • ')}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-mono-telemetry uppercase text-cyan-400 block">
              LAUNCH AZIMUTH & INCLINATION CORRIDORS:
            </span>
            <div className="text-xs font-mono-telemetry text-slate-300">
              {selectedPad.orbitalAzimuths}
            </div>
          </div>
        </div>

        {/* Upcoming Launches from this Spaceport */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-mono-telemetry uppercase tracking-wider text-cyan-400 flex items-center space-x-1.5">
              <span>UPCOMING SCHEDULED MISSIONS FROM THIS COMPLEX</span>
              <span className="px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 font-bold">
                {selectedPad.launchesFromPad.length}
              </span>
            </h4>
          </div>

          {selectedPad.launchesFromPad.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {selectedPad.launchesFromPad.map((launch) => (
                <div
                  key={launch.id}
                  onClick={() => onSelectLaunch(launch)}
                  className="p-4 rounded-xl border border-slate-800 bg-[#03060c] hover:border-cyan-500/60 cursor-pointer transition-all duration-200 flex items-center justify-between gap-3 group"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs font-mono-telemetry text-cyan-400 font-bold flex items-center space-x-2">
                      <span>{launch.rocket.name}</span>
                      <span>•</span>
                      <span className="text-slate-300">{launch.agency.name}</span>
                    </div>

                    <div className="text-sm font-display-telemetry font-bold text-slate-100 truncate group-hover:text-cyan-300 transition-colors">
                      {launch.name}
                    </div>

                    <div className="flex items-center space-x-2 text-[11px] font-mono-telemetry text-slate-400">
                      <Clock className="w-3 h-3 text-cyan-400 shrink-0" />
                      <span>
                        {new Date(launch.net).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}{' '}
                        at{' '}
                        {new Date(launch.net).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                          timeZone: 'UTC',
                          hour12: false,
                        })}{' '}
                        UTC
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-cyan-950/50 border border-cyan-500/30 text-cyan-400 text-xs font-mono-telemetry shrink-0 group-hover:bg-cyan-500 group-hover:text-black transition-colors">
                    <span>DOSSIER</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-xl border border-slate-800/80 bg-[#03060c] text-center space-y-1.5">
              <Compass className="w-5 h-5 mx-auto text-slate-600" />
              <div className="text-xs font-mono-telemetry text-slate-400 font-semibold">
                NO IMMEDIATE MISSIONS IN ACTIVE LAUNCH WINDOW
              </div>
              <p className="text-[11px] font-mono-telemetry text-slate-600 max-w-md mx-auto">
                No scheduled flights from this complex in the current 10-launch window. Select another radar pin on the map or explore spaceports with active missions.
              </p>
            </div>
          )}
        </div>

        {/* Spaceport Quick Directory List */}
        <div className="pt-2 border-t border-slate-900">
          <div className="flex items-center justify-between text-xs font-mono-telemetry text-slate-400 mb-2">
            <span className="uppercase tracking-wider">GLOBAL SPACEPORT RADAR DIRECTORY ({filteredSpaceports.length})</span>
            <span className="text-[10px] text-slate-500">CLICK TO LOCK RADAR FOCUS</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
            {filteredSpaceports.map((port) => {
              const isCurrent = port.id === selectedPadId;
              const hasFlights = port.launchesFromPad.length > 0;

              return (
                <button
                  key={port.id}
                  onClick={(e) => handlePadClick(e, port.id)}
                  className={`p-2 rounded-lg border text-left transition-all ${
                    isCurrent
                      ? 'bg-cyan-950/70 border-cyan-400 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.2)]'
                      : 'bg-[#03060c] border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono-telemetry font-bold">
                    <span className="truncate">{port.countryFlag} {port.shortName}</span>
                    {hasFlights && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate mt-0.5">
                    {port.country}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
