import { LaunchItem, LaunchStatusCode } from '../types';
import { getCuratedLaunches } from '../data/mockLaunches';

const CACHE_KEY = 'orbital_launches_cache_v1';
const CACHE_TIME_KEY = 'orbital_launches_cache_time';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes cache to respect LL2 rate limits

interface LL2LaunchResult {
  id: string;
  name: string;
  slug?: string;
  net: string;
  window_start?: string;
  window_end?: string;
  probability?: number | null;
  holdreason?: string;
  status?: {
    id: number;
    name: string;
    abbrev: string;
    description: string;
  };
  launch_service_provider?: {
    name: string;
    type?: string;
    country_code?: string;
  };
  rocket?: {
    configuration?: {
      name: string;
      family?: string;
      variant?: string;
      length?: number;
      diameter?: number;
      launch_mass?: number;
      to_thrust?: number;
      leo_capacity?: number;
      gto_capacity?: number;
      maiden_flight?: string;
      total_launch_count?: number;
      consecutive_successful_launches?: number;
      successful_launches?: number;
    };
  };
  mission?: {
    name: string;
    description: string;
    type: string;
    orbit?: {
      name: string;
      abbrev: string;
    };
  };
  pad?: {
    id: number;
    name: string;
    location?: {
      name: string;
      country_code?: string;
    };
    latitude?: string;
    longitude?: string;
    total_launch_count?: number;
  };
  image?: string;
}

function mapLL2Status(abbrev?: string): { code: LaunchStatusCode; severity: 'green' | 'amber' | 'red' | 'blue' | 'gray' } {
  switch (abbrev?.toUpperCase()) {
    case 'GO':
      return { code: 'GO', severity: 'green' };
    case 'HOLD':
      return { code: 'HOLD', severity: 'amber' };
    case 'SCRUB':
    case 'FAILED':
      return { code: 'SCRUB', severity: 'red' };
    case 'IN FLIGHT':
      return { code: 'ACTIVE', severity: 'blue' };
    case 'SUCCESS':
      return { code: 'SUCCESS', severity: 'green' };
    default:
      return { code: 'TBD', severity: 'gray' };
  }
}

function mapLL2Launch(item: LL2LaunchResult): LaunchItem {
  const statusInfo = mapLL2Status(item.status?.abbrev);
  const rocketConfig = item.rocket?.configuration;
  const missionOrbit = item.mission?.orbit?.abbrev || 'LEO';

  // Estimate stages or use standard booster profile if available
  const stages = [
    {
      stageNumber: 1,
      name: `${rocketConfig?.name || 'Booster'} Stage 1`,
      engines: {
        type: 'Main Propulsion Cluster',
        count: 9,
        thrustKn: rocketConfig?.to_thrust || 7500,
        ispSec: 310,
      },
      propellant: 'Cryogenic / Hydrocarbon Propellants',
      reusable: item.launch_service_provider?.name.includes('SpaceX') ?? false,
      recoveryTarget: item.launch_service_provider?.name.includes('SpaceX') ? 'Downrange Drone Ship' : undefined,
    },
    {
      stageNumber: 2,
      name: `${rocketConfig?.name || 'Upper'} Stage 2`,
      engines: {
        type: 'Vacuum Propulsion Engine',
        count: 1,
        thrustKn: 980,
        ispSec: 348,
      },
      propellant: 'Liquid Propellant',
      reusable: false,
    },
  ];

  return {
    id: item.id,
    name: item.name,
    slug: item.slug || item.id,
    agency: {
      name: item.launch_service_provider?.name || 'Unknown Operator',
      shortCode: item.launch_service_provider?.name?.split(' ')[0] || 'OP',
      country: item.pad?.location?.country_code || 'Global',
      countryCode: item.pad?.location?.country_code || 'UN',
      type: (item.launch_service_provider?.type as 'Commercial') || 'Commercial',
    },
    rocket: {
      name: rocketConfig?.name || 'Orbital Launch Vehicle',
      family: rocketConfig?.family || 'Launcher',
      variant: rocketConfig?.variant || 'Standard',
      heightM: rocketConfig?.length || 65,
      diameterM: rocketConfig?.diameter || 3.7,
      massTonnes: rocketConfig?.launch_mass || 500,
      totalThrustKn: rocketConfig?.to_thrust || 7600,
      leoCapacityKg: rocketConfig?.leo_capacity || 15000,
      gtoCapacityKg: rocketConfig?.gto_capacity || 6000,
      maidenFlightYear: rocketConfig?.maiden_flight ? parseInt(rocketConfig.maiden_flight.substring(0, 4)) : 2020,
      successRatePercent:
        rocketConfig?.total_launch_count && rocketConfig?.successful_launches
          ? Math.round((rocketConfig.successful_launches / rocketConfig.total_launch_count) * 100)
          : 98,
      totalLaunches: rocketConfig?.total_launch_count || 1,
      stages: stages,
    },
    pad: {
      id: String(item.pad?.id || 'pad-' + Math.random()),
      name: item.pad?.name || 'Launch Complex',
      locationName: item.pad?.location?.name || 'Global Spaceport',
      country: item.pad?.location?.country_code || 'UN',
      latitude: item.pad?.latitude ? parseFloat(item.pad.latitude) : 28.5,
      longitude: item.pad?.longitude ? parseFloat(item.pad.longitude) : -80.6,
      totalLaunches: item.pad?.total_launch_count,
    },
    mission: {
      name: item.mission?.name || item.name,
      description: item.mission?.description || 'Payload orbital deployment and space science mission.',
      type: (item.mission?.type as 'Communications') || 'Communications',
      orbit: {
        name: item.mission?.orbit?.name || 'Low Earth Orbit',
        abbrev: missionOrbit,
      },
      payloads: [
        {
          name: item.mission?.name || 'Primary Mission Payload',
          type: item.mission?.type || 'Satellite',
          customer: item.launch_service_provider?.name || 'Aerospace Customer',
          destination: item.mission?.orbit?.name || 'Orbit',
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
    holdReason: item.holdreason,
    imageUrl: item.image,
    flightProfile: [
      { timeSec: 0, event: 'Liftoff (T-0)', altitudeKm: 0, speedKmh: 0, description: 'Engines ignite at full liftoff thrust' },
      { timeSec: 68, event: 'Max-Q', altitudeKm: 13.5, speedKmh: 1850, description: 'Maximum dynamic pressure on vehicle airframe' },
      { timeSec: 155, event: 'MECO (Main Engine Cut-Off)', altitudeKm: 68.0, speedKmh: 7900, description: 'First stage shutdown and separation' },
      { timeSec: 162, event: 'Upper Stage Ignition', altitudeKm: 72.0, speedKmh: 8100, description: 'Second stage ignites to reach orbital velocity' },
      { timeSec: 210, event: 'Fairing Jettison', altitudeKm: 115.0, speedKmh: 9500, description: 'Protective fairing deployed' },
      { timeSec: 540, event: 'SECO (Second Engine Cut-Off)', altitudeKm: 210.0, speedKmh: 27500, description: 'Insertion into parking orbit' },
      { timeSec: 3600, event: 'Payload Deployment', altitudeKm: 500.0, speedKmh: 27400, description: 'Mission payloads successfully released' },
    ],
  };
}

export async function fetchSpaceLaunches(forceRefresh = false): Promise<{
  launches: LaunchItem[];
  source: 'live' | 'curated' | 'cache';
  lastUpdated: string;
}> {
  // 1. Check localStorage Cache
  if (!forceRefresh) {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      const cachedTime = localStorage.getItem(CACHE_TIME_KEY);
      if (cached && cachedTime) {
        const age = Date.now() - parseInt(cachedTime, 10);
        if (age < CACHE_TTL_MS) {
          const parsed: LaunchItem[] = JSON.parse(cached);
          if (parsed && parsed.length > 0) {
            return {
              launches: parsed,
              source: 'cache',
              lastUpdated: new Date(parseInt(cachedTime, 10)).toLocaleTimeString(),
            };
          }
        }
      }
    } catch {
      // ignore
    }
  }

  // 2. Try fetching from TheSpaceDevs API
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch('https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=15&mode=detailed', {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data.results && Array.isArray(data.results) && data.results.length > 0) {
        const liveMapped = data.results.map(mapLL2Launch);

        // Blend with our curated rich launches to guarantee full specifications
        const curated = getCuratedLaunches();
        // Place featured curated missions (like Starship, Artemis) alongside live missions
        const mergedMap = new Map<string, LaunchItem>();
        curated.forEach((l) => mergedMap.set(l.id, l));
        liveMapped.forEach((l: LaunchItem) => {
          if (!mergedMap.has(l.id)) {
            mergedMap.set(l.id, l);
          }
        });

        const mergedList = Array.from(mergedMap.values()).sort(
          (a, b) => new Date(a.net).getTime() - new Date(b.net).getTime()
        );

        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(mergedList));
          localStorage.setItem(CACHE_TIME_KEY, String(Date.now()));
        } catch {
          // ignore
        }

        return {
          launches: mergedList,
          source: 'live',
          lastUpdated: new Date().toLocaleTimeString(),
        };
      }
    }
  } catch (err) {
    console.warn('Live LL2 API fetch unavailable or rate-limited, switching to high-fidelity curated data feed', err);
  }

  // 3. Fallback to rich curated launches
  const curated = getCuratedLaunches();
  return {
    launches: curated.sort((a, b) => new Date(a.net).getTime() - new Date(b.net).getTime()),
    source: 'curated',
    lastUpdated: new Date().toLocaleTimeString(),
  };
}
