export interface Agency {
  name: string;
  shortCode: string;
  country: string;
  countryCode: string;
  type: 'Commercial' | 'Government' | 'Military' | 'Multinational';
  logoBadge?: string;
}

export interface RocketStage {
  stageNumber: number;
  name: string;
  engines: {
    type: string;
    count: number;
    thrustKn: number;
    ispSec: number;
  };
  propellant: string;
  reusable: boolean;
  recoveryTarget?: string;
}

export interface RocketSpec {
  name: string;
  family: string;
  variant: string;
  heightM: number;
  diameterM: number;
  massTonnes: number;
  totalThrustKn: number;
  leoCapacityKg: number;
  gtoCapacityKg: number;
  maidenFlightYear: number;
  successRatePercent: number;
  totalLaunches: number;
  stages: RocketStage[];
  fairingDiameterM?: number;
  fairingLengthM?: number;
}

export interface LaunchPad {
  id: string;
  name: string;
  locationName: string;
  country: string;
  latitude: number;
  longitude: number;
  totalLaunches?: number;
  recoveryZone?: string;
}

export interface MissionPayload {
  name: string;
  type: string;
  customer: string;
  massKg?: number;
  destination: string;
}

export interface MissionDetail {
  name: string;
  description: string;
  type: 'Communications' | 'Earth Observation' | 'Lunar Exploration' | 'Human Spaceflight' | 'Planetary' | 'Navigation' | 'Technology' | 'Resupply' | 'Defense';
  orbit: {
    name: string;
    abbrev: string;
    altitudeKm?: number;
    inclinationDeg?: number;
  };
  payloads: MissionPayload[];
}

export type LaunchStatusCode = 'GO' | 'HOLD' | 'SCRUB' | 'ACTIVE' | 'SUCCESS' | 'TBD';

export interface LaunchStatus {
  id: number;
  name: string;
  code: LaunchStatusCode;
  description: string;
  severity: 'green' | 'amber' | 'red' | 'blue' | 'gray';
}

export interface LaunchItem {
  id: string;
  name: string;
  slug: string;
  agency: Agency;
  rocket: RocketSpec;
  pad: LaunchPad;
  mission: MissionDetail;
  status: LaunchStatus;
  net: string; // ISO 8601
  windowStart?: string;
  windowEnd?: string;
  probability?: number | null; // weather Go %
  holdReason?: string;
  webcastUrl?: string;
  videoUrls?: Array<{ title?: string; url: string; publisher?: string }>;
  imageUrl?: string;
  missionPatchUrl?: string;
  featured?: boolean;
}

export interface NotificationSubscription {
  launchId: string;
  launchName: string;
  net: string;
  tMinus24h: boolean;
  tMinus1h: boolean;
  tMinus10m: boolean;
  tMinus1m: boolean;
  liftoff: boolean;
  statusChange: boolean;
  subscribedAt: string;
}

export interface NotificationAlert {
  id: string;
  launchId: string;
  launchName: string;
  title: string;
  message: string;
  timestamp: string;
  level: 'info' | 'warning' | 'critical' | 'success';
  read: boolean;
}

export type FilterAgency = 'ALL' | 'SpaceX' | 'NASA' | 'ESA' | 'ISRO' | 'Rocket Lab' | 'Blue Origin' | 'ULA' | 'JAXA' | 'CNSA' | 'Roscosmos';
export type FilterOrbit = 'ALL' | 'LEO' | 'GTO' | 'SSO' | 'MEO' | 'GEO' | 'TLI' | 'HEO';
export type FilterStatus = 'ALL' | 'GO' | 'HOLD' | 'SCRUB' | 'ACTIVE' | 'SUCCESS' | 'TBD';

export type RocketIconStyle =
  | 'starship'
  | 'falcon'
  | 'sls_moon'
  | 'saturn_v'
  | 'electron'
  | 'retro_scifi'
  | 'cyber_pulse'
  | 'heavy_shuttle'
  | 'voyager_solar'
  | 'mecha_phoenix';

export interface FloatingTrackerSettings {
  enabled: boolean;
  dockPosition: 'bottom-right' | 'bottom-left' | 'bottom-center';
  rocketIcon: RocketIconStyle;
  flameEffect: boolean;
  minimized: boolean;
  showTelemetryPills: boolean;
  horizontalSide: 'right' | 'left';
  trackedLaunchId?: string;
  trackedRocketName?: string;
  trackedMissionName?: string;
  trackedAgencyName?: string;
  initialProgressPercent?: number;
  missionStartTimeMs?: number;
  playbackSpeed?: number;
  isSimulation?: boolean;
  isStandby?: boolean;
}

export type TimeDisplayMode = 'user' | 'utc';

export interface UserGeoLocation {
  ip?: string;
  country: string;
  countryCode: string;
  city?: string;
  region?: string;
  timezone: string;
  timezoneAbbr?: string;
  flagEmoji?: string;
  utcOffset?: string;
  source: 'ip' | 'browser';
  detectedAt?: string;
}

export type SiteThemeId = 'default' | 'deep_cosmos' | 'rocket_tech' | 'telescope_imagery';
export type ThemeSelectionMode = 'default' | 'daily_auto' | 'deep_cosmos' | 'rocket_tech' | 'telescope_imagery';

export interface DailyThemeData {
  id: SiteThemeId;
  name: string;
  tagline: string;
  category: 'default' | 'space' | 'rocket_tech' | 'telescope';
  accentHex: string;
  secondaryHex: string;
  bgClass: string;
  accentTextClass: string;
  accentBorderClass: string;
  accentBadgeClass: string;
  accentButtonClass: string;
  accentGlowClass: string;
  layoutTitle: string;
  layoutDescription: string;
  todayFeatureTitle: string;
  todayFeatureSubtitle: string;
  todayFeatureDescription: string;
  todayMetrics: { label: string; value: string; unit?: string }[];
  todayTags: string[];
}

