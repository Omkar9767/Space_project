import React, { useState } from 'react';
import { LaunchItem, LaunchPad } from '../types';
import { MapPin, Navigation, Compass, Calendar, ArrowRight, ShieldCheck, Radio } from 'lucide-react';
import { soundEffects } from '../services/soundEffects';

interface WorldPadMapProps {
  launches: LaunchItem[];
  onSelectLaunch: (launch: LaunchItem) => void;
}

interface PadInfo extends LaunchPad {
  countryFlag: string;
  operator: string;
  primaryRockets: string[];
  launchesFromPad: LaunchItem[];
}

export const WorldPadMap: React.FC<WorldPadMapProps> = ({ launches, onSelectLaunch }) => {
  const [selectedPadId, setSelectedPadId] = useState<string>('slc-40-ccafs');

  // Key global spaceports data
  const pads: PadInfo[] = [
    {
      id: 'ksc-lc-39a',
      name: 'Kennedy Space Center (LC-39A / 39B)',
      locationName: 'Merritt Island, Florida, USA',
      country: 'USA',
      countryFlag: '🇺🇸',
      latitude: 28.6083,
      longitude: -80.6044,
      totalLaunches: 174,
      operator: 'NASA / Space Force / SpaceX',
      primaryRockets: ['Falcon 9', 'Falcon Heavy', 'SLS Block 1', 'Starship (under construction)'],
      launchesFromPad: launches.filter((l) => l.pad.id.includes('39') || l.pad.locationName.includes('Kennedy')),
    },
    {
      id: 'slc-40-ccafs',
      name: 'Cape Canaveral SFS (SLC-40 / 41 / LC-36)',
      locationName: 'Cape Canaveral, Florida, USA',
      country: 'USA',
      countryFlag: '🇺🇸',
      latitude: 28.5619,
      longitude: -80.5772,
      totalLaunches: 450,
      operator: 'USSF / SpaceX / ULA / Blue Origin',
      primaryRockets: ['Falcon 9', 'Vulcan Centaur', 'New Glenn', 'Atlas V'],
      launchesFromPad: launches.filter(
        (l) => l.pad.locationName.includes('Cape Canaveral') || l.pad.name.includes('SLC') || l.pad.name.includes('LC-36')
      ),
    },
    {
      id: 'starbase-boca-chica',
      name: 'Starbase Boca Chica (OLM-1 / OLM-2)',
      locationName: 'Brownsville, Texas, USA',
      country: 'USA',
      countryFlag: '🇺🇸',
      latitude: 25.9972,
      longitude: -97.1561,
      totalLaunches: 7,
      operator: 'SpaceX Commercial Spaceport',
      primaryRockets: ['Starship', 'Super Heavy Booster'],
      launchesFromPad: launches.filter((l) => l.pad.locationName.includes('Starbase') || l.rocket.name.includes('Starship')),
    },
    {
      id: 'vandenberg-slc-4e',
      name: 'Vandenberg Space Force Base (SLC-4E)',
      locationName: 'Santa Barbara County, California, USA',
      country: 'USA',
      countryFlag: '🇺🇸',
      latitude: 34.632,
      longitude: -120.611,
      totalLaunches: 210,
      operator: 'USSF / SpaceX / Firefly',
      primaryRockets: ['Falcon 9 (Polar)', 'Alpha'],
      launchesFromPad: launches.filter((l) => l.pad.locationName.includes('Vandenberg')),
    },
    {
      id: 'kourou-csg',
      name: 'Guiana Space Centre (CSG / ELA-4)',
      locationName: 'Kourou, French Guiana',
      country: 'France / EU',
      countryFlag: '🇪🇺',
      latitude: 5.236,
      longitude: -52.768,
      totalLaunches: 312,
      operator: 'CNES / European Space Agency / Arianespace',
      primaryRockets: ['Ariane 6', 'Vega-C'],
      launchesFromPad: launches.filter((l) => l.pad.country.includes('France') || l.pad.locationName.includes('Kourou')),
    },
    {
      id: 'sriharikota-sdsc',
      name: 'Satish Dhawan Space Centre (SDSC-SHAR)',
      locationName: 'Sriharikota, Andhra Pradesh, India',
      country: 'India',
      countryFlag: '🇮🇳',
      latitude: 13.7199,
      longitude: 80.2305,
      totalLaunches: 98,
      operator: 'ISRO (Indian Space Research Organisation)',
      primaryRockets: ['LVM3 / HLVM3', 'PSLV', 'GSLV', 'SSLV'],
      launchesFromPad: launches.filter((l) => l.pad.country.includes('India') || l.pad.locationName.includes('Sriharikota')),
    },
    {
      id: 'tanegashima-tsc',
      name: 'Tanegashima Space Center (Yoshinobu LP)',
      locationName: 'Kagoshima, Japan',
      country: 'Japan',
      countryFlag: '🇯🇵',
      latitude: 30.4007,
      longitude: 130.9756,
      totalLaunches: 85,
      operator: 'JAXA (Japan Aerospace Exploration Agency)',
      primaryRockets: ['H3 Launch Vehicle', 'H-IIA', 'Epsilon S'],
      launchesFromPad: launches.filter((l) => l.pad.country.includes('Japan') || l.pad.locationName.includes('Tanegashima')),
    },
    {
      id: 'mahia-lc1',
      name: 'Rocket Lab Launch Complex 1',
      locationName: 'Mahia Peninsula, Hawke’s Bay, New Zealand',
      country: 'New Zealand',
      countryFlag: '🇳🇿',
      latitude: -39.2608,
      longitude: 177.8658,
      totalLaunches: 45,
      operator: 'Rocket Lab Global',
      primaryRockets: ['Electron', 'HASTE Suborbital Testbed'],
      launchesFromPad: launches.filter((l) => l.pad.country.includes('New Zealand') || l.pad.locationName.includes('Mahia')),
    },
    {
      id: 'wenchang-sls',
      name: 'Wenchang Space Launch Site (LC-101 / 201)',
      locationName: 'Hainan Island, China',
      country: 'China',
      countryFlag: '🇨🇳',
      latitude: 19.6145,
      longitude: 110.9511,
      totalLaunches: 32,
      operator: 'China National Space Administration (CNSA)',
      primaryRockets: ['Long March 5 / 5B', 'Long March 7', 'Long March 8'],
      launchesFromPad: launches.filter((l) => l.pad.country.includes('China') || l.pad.locationName.includes('Wenchang')),
    },
    {
      id: 'baikonur-cosmodrome',
      name: 'Baikonur Cosmodrome (Site 31/6)',
      locationName: 'Kyzylorda Region, Kazakhstan',
      country: 'Kazakhstan',
      countryFlag: '🇰🇿',
      latitude: 45.9965,
      longitude: 63.5641,
      totalLaunches: 1540,
      operator: 'Roscosmos State Corporation',
      primaryRockets: ['Soyuz 2.1a', 'Soyuz 2.1b', 'Proton-M'],
      launchesFromPad: launches.filter((l) => l.pad.locationName.includes('Baikonur') || l.pad.country.includes('Kazakhstan')),
    },
  ];

  const selectedPad = pads.find((p) => p.id === selectedPadId) || pads[0];

  // Convert lat/long to percentage coordinate on 2D map projection
  // Longitude: -180 to +180 -> 0% to 100%
  // Latitude: +85 to -85 -> 0% to 100%
  const getCoordsPercentage = (lat: number, lng: number) => {
    const x = ((lng + 180) / 360) * 100;
    const y = ((90 - lat) / 180) * 100;
    return { x, y };
  };

  const handlePadClick = (padId: string) => {
    soundEffects.playTelemetryPing();
    setSelectedPadId(padId);
  };

  return (
    <div className="space-y-6">
      {/* Header telemetry info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-800 bg-[#080c14]">
        <div>
          <h2 className="font-display-telemetry text-lg font-bold text-slate-100 flex items-center space-x-2">
            <Navigation className="w-5 h-5 text-cyan-400" />
            <span>GLOBAL SPACEPORT RADAR & LAUNCH COMPLEX TRACKER</span>
          </h2>
          <p className="text-xs font-mono-telemetry text-slate-400 mt-0.5">
            Active orbital pads, coastal azimuth flight corridors, and geographic telemetry tracking.
          </p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-mono-telemetry">
          <span className="flex items-center space-x-1.5 px-2.5 py-1 rounded bg-cyan-950/40 border border-cyan-500/30 text-cyan-400">
            <Radio className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
            <span>10 SPACEPORTS TRACKED</span>
          </span>
        </div>
      </div>

      {/* World Map Graphical Projection Canvas */}
      <div className="relative w-full aspect-[2/1] sm:aspect-[2.3/1] rounded-2xl border border-cyan-500/30 bg-[#03060d] overflow-hidden shadow-[0_0_40px_rgba(6,182,212,0.08)]">
        {/* World Map Stylized SVG Vectors & Grid Lines */}
        <svg
          viewBox="0 0 1000 500"
          className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Latitude & Longitude Coordinate Grids */}
          <line x1="0" y1="250" x2="1000" y2="250" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="4 4" opacity="0.4" />
          <line x1="500" y1="0" x2="500" y2="500" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="4 4" opacity="0.4" />
          <line x1="0" y1="125" x2="1000" y2="125" stroke="#0ea5e9" strokeWidth="0.5" strokeDasharray="2 4" opacity="0.2" />
          <line x1="0" y1="375" x2="1000" y2="375" stroke="#0ea5e9" strokeWidth="0.5" strokeDasharray="2 4" opacity="0.2" />
          <line x1="250" y1="0" x2="250" y2="500" stroke="#0ea5e9" strokeWidth="0.5" strokeDasharray="2 4" opacity="0.2" />
          <line x1="750" y1="0" x2="750" y2="500" stroke="#0ea5e9" strokeWidth="0.5" strokeDasharray="2 4" opacity="0.2" />

          {/* Simplified Continental Outlines */}
          {/* North America */}
          <path
            d="M 120 70 L 220 70 L 250 110 L 270 170 L 240 220 L 190 260 L 150 210 L 110 160 Z"
            fill="rgba(14, 165, 233, 0.08)"
            stroke="#0284c7"
            strokeWidth="0.8"
          />
          {/* South America */}
          <path
            d="M 270 260 L 350 280 L 370 340 L 310 440 L 260 410 L 240 310 Z"
            fill="rgba(14, 165, 233, 0.08)"
            stroke="#0284c7"
            strokeWidth="0.8"
          />
          {/* Europe */}
          <path
            d="M 470 90 L 560 90 L 570 150 L 520 180 L 460 170 L 450 120 Z"
            fill="rgba(14, 165, 233, 0.08)"
            stroke="#0284c7"
            strokeWidth="0.8"
          />
          {/* Africa */}
          <path
            d="M 470 190 L 560 190 L 590 270 L 530 380 L 480 340 L 440 240 Z"
            fill="rgba(14, 165, 233, 0.08)"
            stroke="#0284c7"
            strokeWidth="0.8"
          />
          {/* Asia */}
          <path
            d="M 580 80 L 860 80 L 880 180 L 790 270 L 700 280 L 640 200 L 580 160 Z"
            fill="rgba(14, 165, 233, 0.08)"
            stroke="#0284c7"
            strokeWidth="0.8"
          />
          {/* Australia & NZ */}
          <path
            d="M 770 320 L 870 320 L 890 390 L 800 410 L 750 360 Z"
            fill="rgba(14, 165, 233, 0.08)"
            stroke="#0284c7"
            strokeWidth="0.8"
          />
          <path
            d="M 910 410 L 930 410 L 920 440 L 905 430 Z"
            fill="rgba(14, 165, 233, 0.08)"
            stroke="#0284c7"
            strokeWidth="0.8"
          />
        </svg>

        {/* Radar concentric sweep overlay */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_40%,rgba(5,10,20,0.85)_100%)]" />

        {/* Global Spaceport Interactive Blips */}
        {pads.map((pad) => {
          const { x, y } = getCoordsPercentage(pad.latitude, pad.longitude);
          const isSelected = selectedPadId === pad.id;
          const hasLaunches = pad.launchesFromPad.length > 0;

          return (
            <div
              key={pad.id}
              style={{ left: `${x}%`, top: `${y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group"
              onClick={() => handlePadClick(pad.id)}
            >
              {/* Animated Radar Pulse when pad has upcoming mission */}
              {hasLaunches && (
                <span className="absolute -inset-2 rounded-full bg-cyan-400/20 animate-ping" />
              )}

              {/* Pin Dot */}
              <div
                className={`relative flex items-center justify-center w-5 h-5 rounded-full border transition-all ${
                  isSelected
                    ? 'w-7 h-7 bg-cyan-500 border-white text-black shadow-[0_0_20px_rgba(6,182,212,0.8)] scale-110'
                    : hasLaunches
                    ? 'bg-cyan-950 border-cyan-400 text-cyan-300 hover:scale-125'
                    : 'bg-slate-900 border-slate-600 text-slate-400 hover:scale-125'
                }`}
              >
                <MapPin className="w-3 h-3" />
              </div>

              {/* Tooltip on hover */}
              <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:flex flex-col items-center z-30 whitespace-nowrap">
                <div className="px-2 py-1 rounded bg-[#090d16] border border-cyan-500/40 text-[10px] font-mono-telemetry text-slate-200 shadow-lg">
                  <div className="font-bold text-cyan-400">{pad.name}</div>
                  <div className="text-[9px] text-slate-400">
                    {pad.launchesFromPad.length} Active Missions Scheduled
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Spaceport Dossier Panel */}
      <div className="p-5 rounded-xl border border-cyan-500/30 bg-[#080d17] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono-telemetry text-cyan-400">
              <span>{selectedPad.countryFlag}</span>
              <span>{selectedPad.country}</span>
              <span>•</span>
              <span>{selectedPad.operator}</span>
            </div>
            <h3 className="font-display-telemetry text-xl font-bold text-slate-100 mt-0.5">
              {selectedPad.name}
            </h3>
            <p className="text-xs font-mono-telemetry text-slate-400">{selectedPad.locationName}</p>
          </div>

          <div className="flex items-center space-x-3 text-xs font-mono-telemetry">
            <div className="p-2 rounded bg-[#04060a] border border-slate-800 text-right">
              <span className="text-[10px] text-slate-500 block">COORDINATES</span>
              <span className="font-bold text-slate-200">
                {selectedPad.latitude.toFixed(3)}° N, {selectedPad.longitude.toFixed(3)}° W
              </span>
            </div>
            <div className="p-2 rounded bg-[#04060a] border border-slate-800 text-right">
              <span className="text-[10px] text-slate-500 block">PAD LAUNCHES</span>
              <span className="font-bold text-cyan-400">{selectedPad.totalLaunches}+ orbital</span>
            </div>
          </div>
        </div>

        {/* Primary Rockets Supported */}
        <div className="text-xs font-mono-telemetry">
          <span className="text-slate-500 mr-2">LAUNCH VEHICLE CAPABILITY:</span>
          <span className="text-slate-300 font-semibold">{selectedPad.primaryRockets.join(' • ')}</span>
        </div>

        {/* Upcoming Launches from This Pad */}
        <div>
          <h4 className="text-xs font-mono-telemetry uppercase tracking-wider text-cyan-400 mb-2.5">
            UPCOMING LAUNCHES SCHEDULED FROM THIS COMPLEX ({selectedPad.launchesFromPad.length})
          </h4>

          {selectedPad.launchesFromPad.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {selectedPad.launchesFromPad.map((launch) => (
                <div
                  key={launch.id}
                  onClick={() => onSelectLaunch(launch)}
                  className="p-3.5 rounded-lg border border-slate-800 bg-[#05070c] hover:border-cyan-500/50 cursor-pointer transition-colors flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-mono-telemetry text-cyan-400 font-semibold">
                      {launch.rocket.name} • {launch.agency.name}
                    </div>
                    <div className="text-sm font-display-telemetry font-bold text-slate-100 line-clamp-1">
                      {launch.name}
                    </div>
                    <div className="text-[10px] font-mono-telemetry text-slate-400 mt-1">
                      NET: {new Date(launch.net).toLocaleDateString()} at {new Date(launch.net).toLocaleTimeString()}
                    </div>
                  </div>

                  <ArrowRight className="w-4 h-4 text-cyan-400 shrink-0" />
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 rounded-lg border border-slate-800/80 bg-[#05070c] text-center text-xs font-mono-telemetry text-slate-500">
              No active launches in current window for this specific pad. Check other spaceports on radar.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
