import React from 'react';
import { Search, Filter, X } from 'lucide-react';
import { FilterAgency, FilterOrbit, FilterStatus, DailyThemeData } from '../types';
import { soundEffects } from '../services/soundEffects';

interface FilterBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedAgency: FilterAgency;
  setSelectedAgency: (agency: FilterAgency) => void;
  selectedOrbit: FilterOrbit;
  setSelectedOrbit: (orbit: FilterOrbit) => void;
  selectedStatus: FilterStatus;
  setSelectedStatus: (status: FilterStatus) => void;
  totalCount: number;
  filteredCount: number;
  themeData?: DailyThemeData;
}

const agencies: FilterAgency[] = [
  'ALL',
  'SpaceX',
  'NASA',
  'ESA',
  'ISRO',
  'Rocket Lab',
  'Blue Origin',
  'ULA',
  'JAXA',
  'CNSA',
  'Roscosmos',
];

const orbits: FilterOrbit[] = ['ALL', 'LEO', 'SSO', 'GTO', 'TLI', 'GEO'];

const statuses: { code: FilterStatus; label: string }[] = [
  { code: 'GO', label: 'Go for Launch' },
  { code: 'ALL', label: 'All Statuses' },
  { code: 'ACTIVE', label: 'In Flight' },
  { code: 'HOLD', label: 'Hold / Scrub' },
  { code: 'SUCCESS', label: 'Recent Success' },
];

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  setSearchQuery,
  selectedAgency,
  setSelectedAgency,
  selectedOrbit,
  setSelectedOrbit,
  selectedStatus,
  setSelectedStatus,
  totalCount,
  filteredCount,
  themeData,
}) => {
  const activeThemeId = themeData?.id || 'default';

  const themeFilterStyles = {
    default: {
      containerBorder: 'border-slate-800 bg-[#080c14]',
      inputFocus: 'focus:border-cyan-500',
      activeChip: 'bg-cyan-500 text-black font-semibold shadow-[0_0_10px_rgba(6,182,212,0.3)]',
      accentText: 'text-cyan-400',
      orbitIcon: 'text-cyan-400',
    },
    deep_cosmos: {
      containerBorder: 'border-indigo-950/80 bg-[#070514]/90 shadow-[0_0_25px_rgba(129,140,248,0.06)]',
      inputFocus: 'focus:border-indigo-400',
      activeChip: 'bg-indigo-600 text-white font-semibold shadow-[0_0_12px_rgba(129,140,248,0.4)]',
      accentText: 'text-indigo-400',
      orbitIcon: 'text-indigo-400',
    },
    rocket_tech: {
      containerBorder: 'border-amber-950/80 bg-[#080b12]/95 shadow-[0_0_25px_rgba(245,158,11,0.06)]',
      inputFocus: 'focus:border-amber-400',
      activeChip: 'bg-amber-500 text-black font-bold shadow-[0_0_12px_rgba(245,158,11,0.4)]',
      accentText: 'text-amber-400',
      orbitIcon: 'text-amber-400',
    },
    telescope_imagery: {
      containerBorder: 'border-amber-950/80 bg-[#09050e]/95 shadow-[0_0_25px_rgba(251,191,36,0.06)]',
      inputFocus: 'focus:border-amber-300',
      activeChip: 'bg-gradient-to-r from-amber-400 to-rose-500 text-black font-bold shadow-[0_0_12px_rgba(251,191,36,0.4)]',
      accentText: 'text-amber-300',
      orbitIcon: 'text-amber-300',
    },
  }[activeThemeId] || {
    containerBorder: 'border-slate-800 bg-[#080c14]',
    inputFocus: 'focus:border-cyan-500',
    activeChip: 'bg-cyan-500 text-black font-semibold',
    accentText: 'text-cyan-400',
    orbitIcon: 'text-cyan-400',
  };

  const handleAgencyClick = (agency: FilterAgency) => {
    soundEffects.playTelemetryPing();
    setSelectedAgency(agency);
  };

  const handleOrbitClick = (orbit: FilterOrbit) => {
    soundEffects.playTelemetryPing();
    setSelectedOrbit(orbit);
  };

  const handleClearFilters = () => {
    soundEffects.playTelemetryPing();
    setSearchQuery('');
    setSelectedAgency('ALL');
    setSelectedOrbit('ALL');
    setSelectedStatus('GO');
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedAgency !== 'ALL' ||
    selectedOrbit !== 'ALL' ||
    selectedStatus !== 'GO';

  return (
    <div className={`space-y-3 rounded-2xl p-4 shadow-sm border ${themeFilterStyles.containerBorder}`}>
      {/* Top row: Search input + Orbit & Status Dropdowns */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            id="launch-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search rocket, mission, payload, spaceport..."
            className={`w-full pl-9 pr-8 py-2 bg-[#04060a] border border-slate-800 rounded-lg text-xs font-mono-telemetry text-slate-100 placeholder-slate-500 focus:outline-none ${themeFilterStyles.inputFocus} transition-colors`}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {/* Target Orbit Filter */}
          <div className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg border border-slate-800 bg-[#04060a]">
            <Filter className={`w-3.5 h-3.5 ${themeFilterStyles.orbitIcon} shrink-0`} />
            <span className="text-[11px] font-mono-telemetry text-slate-400">ORBIT:</span>
            <select
              id="orbit-filter-select"
              value={selectedOrbit}
              onChange={(e) => handleOrbitClick(e.target.value as FilterOrbit)}
              className="bg-transparent text-xs font-mono-telemetry text-slate-200 focus:outline-none cursor-pointer"
            >
              {orbits.map((orb) => (
                <option key={orb} value={orb} className="bg-[#090d16] text-slate-200">
                  {orb}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg border border-slate-800 bg-[#04060a]">
            <span className="text-[11px] font-mono-telemetry text-slate-400">STATUS:</span>
            <select
              id="status-filter-select"
              value={selectedStatus}
              onChange={(e) => {
                soundEffects.playTelemetryPing();
                setSelectedStatus(e.target.value as FilterStatus);
              }}
              className="bg-transparent text-xs font-mono-telemetry text-slate-200 focus:outline-none cursor-pointer"
            >
              {statuses.map((st) => (
                <option key={st.code} value={st.code} className="bg-[#090d16] text-slate-200">
                  {st.label}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              title="Reset all search & agency filters"
              className="px-2.5 py-1.5 rounded-lg border border-red-900/50 bg-red-950/20 text-red-400 hover:bg-red-950/40 text-[11px] font-mono-telemetry transition-colors"
            >
              RESET
            </button>
          )}
        </div>
      </div>

      {/* Agency Filter Chips */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-thin">
        <span className="text-[10px] font-mono-telemetry uppercase text-slate-500 shrink-0 mr-1">
          OPERATOR:
        </span>
        {agencies.map((agency) => {
          const isSelected = selectedAgency === agency;
          return (
            <button
              key={agency}
              id={`filter-agency-${agency.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => handleAgencyClick(agency)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-telemetry uppercase whitespace-nowrap transition-all ${
                isSelected
                  ? themeFilterStyles.activeChip
                  : 'bg-[#04060a] border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              {agency}
            </button>
          );
        })}
      </div>

      {/* Counter summary */}
      <div className="flex items-center justify-between text-[11px] font-mono-telemetry text-slate-500 pt-1 border-t border-slate-900">
        <span>
          SHOWING <strong className={themeFilterStyles.accentText}>{filteredCount}</strong> OF {totalCount} ORBITAL MISSIONS
        </span>
        {hasActiveFilters && (
          <span className="text-amber-400">ACTIVE FILTERS APPLIED</span>
        )}
      </div>
    </div>
  );
};
