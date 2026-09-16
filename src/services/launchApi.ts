import { LaunchItem, LaunchStatusCode } from '../types';

// LL2 Cache configuration (10-minute cache TTL to respect LL2 public rate limits)
const CACHE_KEY = 'orbital_launches_ll2_v2_3_0_cache';
const CACHE_TIME_KEY = 'orbital_launches_ll2_v2_3_0_cache_time';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes cache

// LL2 2.3.0 response interfaces
interface LL2Agency {
  id?: number;
  name?: string;
  abbrev?: string;
  type?: { id?: number; name?: string } | string;
  country?: Array<{
    id?: number;
    name?: string;
    alpha_2_code?: string;
    alpha_3_code?: string;
  }>;
  logo?: { image_url?: string };
}

interface LL2RocketConfig {
  id?: number;
  name?: string;
  full_name?: string;
  families?: Array<{ name: string }>;
  variant?: string;
  length?: number;
  diameter?: number;
  launch_mass?: number;
  to_thrust?: number;
  leo_capacity?: number;
  gto_capacity?: number;
  maiden_flight?: string;
  total_launch_count?: number;
  successful_launches?: number;
  consecutive_successful_launches?: number;
  reusable?: boolean;
}

interface LL2Pad {
  id?: number;
  name?: string;
  latitude?: number | string;
  longitude?: number | string;
  total_launch_count?: number;
  location?: {
    name?: string;
    country?: {
      name?: string;
      alpha_2_code?: string;
    };
  };
  country?: {
    name?: string;
    alpha_2_code?: string;
  };
}

interface LL2Mission {
  id?: number;
  name?: string;
  type?: string;
  description?: string;
  orbit?: {
    name?: string;
    abbrev?: string;
  };
}

interface LL2VidUrl {
  priority?: number;
  source?: string;
  publisher?: string;
  title?: string;
  url?: string;
}

interface LL2MissionPatch {
  id?: number;
  name?: string;
  image_url?: string;
}

export interface LL2Launch230 {
  id: string;
  name: string;
  slug?: string;
  net: string;
  window_start?: string;
  window_end?: string;
  probability?: number | null;
  failreason?: string;
  last_updated?: string;
  status?: {
    id: number;
    name: string;
    abbrev: string;
    description: string;
  };
  launch_service_provider?: LL2Agency;
  rocket?: {
    configuration?: LL2RocketConfig;
  };
  mission?: LL2Mission;
  pad?: LL2Pad;
  image?: {
    image_url?: string;
    thumbnail_url?: string;
  } | string;
  vid_urls?: LL2VidUrl[];
  mission_patches?: LL2MissionPatch[];
}

function mapLL2Status(status?: { abbrev?: string; name?: string }): {
  code: LaunchStatusCode;
  severity: 'green' | 'amber' | 'red' | 'blue' | 'gray';
} {
  const abbrev = (status?.abbrev || status?.name || '').toUpperCase();
  if (abbrev.includes('GO')) return { code: 'GO', severity: 'green' };
  if (abbrev.includes('HOLD') || abbrev.includes('DELAY')) return { code: 'HOLD', severity: 'amber' };
  if (abbrev.includes('SCRUB') || abbrev.includes('FAIL')) return { code: 'SCRUB', severity: 'red' };
  if (abbrev.includes('FLIGHT') || abbrev.includes('ACTIVE') || abbrev.includes('IN FLIGHT')) return { code: 'ACTIVE', severity: 'blue' };
  if (abbrev.includes('SUCCESS')) return { code: 'SUCCESS', severity: 'green' };
  return { code: 'GO', severity: 'green' };
}

export function mapLL2Launch(item: LL2Launch230): LaunchItem {
  const statusInfo = mapLL2Status(item.status);
  const rocketConfig = item.rocket?.configuration;
  const lsp = item.launch_service_provider;
  const pad = item.pad;
  const mission = item.mission;

  // Resolve Image URL
  let imageUrl: string | undefined;
  if (typeof item.image === 'string') {
    imageUrl = item.image;
  } else if (item.image && typeof item.image === 'object') {
    imageUrl = item.image.image_url || item.image.thumbnail_url;
  }

  // Resolve Mission Patch URL
  let missionPatchUrl: string | undefined;
  if (item.mission_patches && item.mission_patches.length > 0) {
    missionPatchUrl = item.mission_patches[0].image_url;
  }

  // Resolve Video / Webcast URLs
  let webcastUrl: string | undefined;
  const videoUrls: Array<{ title?: string; url: string; publisher?: string }> = [];
  if (item.vid_urls && Array.isArray(item.vid_urls)) {
    for (const v of item.vid_urls) {
      if (v.url) {
        if (!webcastUrl) webcastUrl = v.url;
        videoUrls.push({
          title: v.title || 'Official Webcast',
          url: v.url,
          publisher: v.publisher || v.source,
        });
      }
    }
  }

  // Resolve Agency info
  const agencyName = lsp?.name || 'Space Agency';
  const agencyShortCode = lsp?.abbrev || agencyName.split(' ')[0] || 'OP';
  let agencyCountry = 'Global';
  let agencyCountryCode = 'UN';
  if (lsp?.country && lsp.country.length > 0) {
    agencyCountry = lsp.country[0].name || agencyCountry;
    agencyCountryCode = lsp.country[0].alpha_2_code || agencyCountryCode;
  } else if (pad?.location?.country) {
    agencyCountry = pad.location.country.name || agencyCountry;
    agencyCountryCode = pad.location.country.alpha_2_code || agencyCountryCode;
  }

  // Resolve Rocket Specs
  const rocketName = rocketConfig?.name || item.rocket?.configuration?.full_name || 'Orbital Launch Vehicle';
  const rocketFamily = (rocketConfig?.families && rocketConfig.families[0]?.name) || rocketName;
  const rocketVariant = rocketConfig?.variant || 'Standard';
  const heightM = rocketConfig?.length || 65;
  const diameterM = rocketConfig?.diameter || 3.7;
  const massTonnes = rocketConfig?.launch_mass || 450;
  const totalThrustKn = rocketConfig?.to_thrust || 7600;
  const leoCapacityKg = rocketConfig?.leo_capacity || 15000;
  const gtoCapacityKg = rocketConfig?.gto_capacity || 5500;
  const maidenFlightYear = rocketConfig?.maiden_flight ? parseInt(rocketConfig.maiden_flight.substring(0, 4), 10) : 2020;
  const totalLaunches = rocketConfig?.total_launch_count || 1;
  const successfulLaunches = rocketConfig?.successful_launches || totalLaunches;
  const successRatePercent = totalLaunches > 0 ? Math.min(100, Math.round((successfulLaunches / totalLaunches) * 100)) : 98;
  const isReusable = Boolean(rocketConfig?.reusable || agencyName.includes('SpaceX') || rocketName.includes('Falcon') || rocketName.includes('Electron'));

  // Multi-stage specification
  const stages = [
    {
      stageNumber: 1,
      name: `${rocketName} Booster Stage 1`,
      engines: {
        type: 'Main Propulsion Cluster',
        count: isReusable ? 9 : 4,
        thrustKn: totalThrustKn,
        ispSec: 311,
      },
      propellant: rocketName.includes('Starship')
        ? 'Sub-cooled Methane (CH4) & Liquid Oxygen (LOX)'
        : 'RP-1 Rocket Propellant & Liquid Oxygen (LOX)',
      reusable: isReusable,
      recoveryTarget: isReusable ? 'Autonomous Drone Ship / Return To Launch Site (RTLS)' : undefined,
    },
    {
      stageNumber: 2,
      name: `${rocketName} Upper Stage 2`,
      engines: {
        type: 'Vacuum Optimized Upper Engine',
        count: 1,
        thrustKn: Math.round(totalThrustKn * 0.13),
        ispSec: 348,
      },
      propellant: 'Cryogenic Liquid Propellants',
      reusable: false,
    },
  ];

  // Resolve Pad Info
  const padName = pad?.name || 'Launch Pad';
  const padLocationName = pad?.location?.name || 'Global Spaceport';
  const padCountry = pad?.country?.alpha_2_code || pad?.location?.country?.alpha_2_code || agencyCountryCode;
  const padLat = pad?.latitude !== undefined && pad?.latitude !== null ? Number(pad.latitude) : 28.5;
  const padLon = pad?.longitude !== undefined && pad?.longitude !== null ? Number(pad.longitude) : -80.6;

  // Resolve Mission Info
  const missionName = mission?.name || item.name;
  const missionDesc = mission?.description || 'Payload orbital deployment and space operations mission.';
  const missionOrbitName = mission?.orbit?.name || 'Low Earth Orbit';
  const missionOrbitAbbrev = mission?.orbit?.abbrev || 'LEO';

  return {
    id: item.id,
    name: item.name,
    slug: item.slug || item.id,
    agency: {
      name: agencyName,
      shortCode: agencyShortCode,
      country: agencyCountry,
      countryCode: agencyCountryCode,
      type: 'Commercial',
      logoBadge: '🚀',
    },
    rocket: {
      name: rocketName,
      family: rocketFamily,
      variant: rocketVariant,
      heightM,
      diameterM,
      massTonnes,
      totalThrustKn,
      leoCapacityKg,
      gtoCapacityKg,
      maidenFlightYear,
      successRatePercent,
      totalLaunches,
      stages,
    },
    pad: {
      id: String(pad?.id || 'pad-' + item.id),
      name: padName,
      locationName: padLocationName,
      country: padCountry,
      latitude: isNaN(padLat) ? 28.5 : padLat,
      longitude: isNaN(padLon) ? -80.6 : padLon,
      totalLaunches: pad?.total_launch_count,
    },
    mission: {
      name: missionName,
      description: missionDesc,
      type: 'Communications',
      orbit: {
        name: missionOrbitName,
        abbrev: missionOrbitAbbrev,
      },
      payloads: [
        {
          name: missionName,
          type: mission?.type || 'Spacecraft / Satellite Payload',
          customer: agencyName,
          destination: missionOrbitName,
        },
      ],
    },
    status: {
      id: item.status?.id || 1,
      name: item.status?.name || 'Go for Launch',
      code: statusInfo.code,
      description: item.status?.description || 'Nominal launch sequence.',
      severity: statusInfo.severity,
    },
    net: item.net,
    windowStart: item.window_start,
    windowEnd: item.window_end,
    probability: item.probability,
    holdReason: item.failreason,
    imageUrl,
    missionPatchUrl,
    webcastUrl,
    videoUrls: videoUrls.length > 0 ? videoUrls : undefined,
  };
}

export interface FetchLaunchesResult {
  launches: LaunchItem[];
  source: 'live' | 'cache';
  lastUpdated: string;
  error?: string | null;
}

export async function fetchSpaceLaunches(forceRefresh = false): Promise<FetchLaunchesResult> {
  // 1. Check client-side Cache if not forcing refresh
  if (!forceRefresh) {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      const cachedTime = localStorage.getItem(CACHE_TIME_KEY);
      if (cached && cachedTime) {
        const age = Date.now() - parseInt(cachedTime, 10);
        if (age < CACHE_TTL_MS) {
          const parsed: LaunchItem[] = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return {
              launches: parsed,
              source: 'cache',
              lastUpdated: new Date(parseInt(cachedTime, 10)).toLocaleTimeString(),
              error: null,
            };
          }
        }
      }
    } catch {
      // LocalStorage error fallback
    }
  }

  // 2. Fetch live data from Launch Library 2 version 2.3.0
  const endpoint = 'https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=25&mode=detailed';
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(endpoint, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Launch Library 2 returned HTTP status ${response.status} (${response.statusText})`);
    }

    const data = await response.json();
    if (!data.results || !Array.isArray(data.results) || data.results.length === 0) {
      throw new Error('Launch Library 2 API returned an empty launch manifest.');
    }

    const liveMapped: LaunchItem[] = data.results.map(mapLL2Launch);

    // Sort chronologically by NET time
    const sorted = liveMapped.sort(
      (a, b) => new Date(a.net).getTime() - new Date(b.net).getTime()
    );

    const nowFormatted = new Date().toLocaleTimeString();

    // Cache the verified live response in localStorage
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(sorted));
      localStorage.setItem(CACHE_TIME_KEY, String(Date.now()));
    } catch {
      // Ignore quota errors
    }

    return {
      launches: sorted,
      source: 'live',
      lastUpdated: nowFormatted,
      error: null,
    };
  } catch (err: any) {
    clearTimeout(timeoutId);
    console.error('Launch Library 2 API error:', err);

    // If fetch failed, attempt to return stale cache if available
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      const cachedTime = localStorage.getItem(CACHE_TIME_KEY);
      if (cached) {
        const parsed: LaunchItem[] = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const cacheDate = cachedTime ? new Date(parseInt(cachedTime, 10)).toLocaleTimeString() : 'Recent';
          return {
            launches: parsed,
            source: 'cache',
            lastUpdated: cacheDate,
            error: `API temporarily unavailable (${err?.message || 'Network error'}). Displaying cached telemetry from ${cacheDate}.`,
          };
        }
      }
    } catch {
      // Ignore
    }

    // No cache available and live fetch failed
    throw new Error(err?.message || 'Failed to connect to Launch Library 2 (LL2) live API.');
  }
}
