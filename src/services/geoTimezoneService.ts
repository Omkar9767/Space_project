import { TimeDisplayMode, UserGeoLocation } from '../types';

const TIME_MODE_STORAGE_KEY = 'orbital_tracker_time_mode';
const GEO_CACHE_STORAGE_KEY = 'orbital_tracker_user_geo';

// Helper to convert 2-letter country code to flag emoji
export function getFlagEmoji(countryCode: string): string {
  if (!countryCode || countryCode.length !== 2) return '🌍';
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0));
  try {
    return String.fromCodePoint(...codePoints);
  } catch {
    return '🌍';
  }
}

// Fallback detection using browser Intl API
export function getBrowserFallbackLocation(): UserGeoLocation {
  let timezone = 'UTC';
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    timezone = 'UTC';
  }

  // Derive human-friendly country or region hint from timezone
  const parts = timezone.split('/');
  const regionName = parts.length > 1 ? parts[1].replace(/_/g, ' ') : parts[0];

  // Derive current UTC offset
  const now = new Date();
  const offsetMinutes = -now.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const hours = String(Math.floor(Math.abs(offsetMinutes) / 60)).padStart(2, '0');
  const mins = String(Math.abs(offsetMinutes) % 60).padStart(2, '0');
  const utcOffset = `${sign}${hours}:${mins}`;

  // Timezone abbreviation via Intl
  let timezoneAbbr = `UTC${utcOffset}`;
  try {
    const timeString = now.toLocaleTimeString('en-US', { timeZone: timezone, timeZoneName: 'short' });
    const abbrMatch = timeString.split(' ').pop();
    if (abbrMatch && abbrMatch.length <= 6) {
      timezoneAbbr = abbrMatch;
    }
  } catch {
    // fallback to offset
  }

  return {
    country: regionName || 'Local Terminal',
    countryCode: '',
    city: regionName,
    region: parts[0] || 'Local',
    timezone,
    timezoneAbbr,
    flagEmoji: '📍',
    utcOffset,
    source: 'browser',
    detectedAt: new Date().toISOString(),
  };
}

class GeoTimezoneManager {
  private activeLocation: UserGeoLocation;
  private timeMode: TimeDisplayMode = 'user';
  private locationListeners: Array<(loc: UserGeoLocation) => void> = [];
  private modeListeners: Array<(mode: TimeDisplayMode) => void> = [];
  private isDetecting: boolean = false;

  constructor() {
    // 1. Initial time mode from localStorage (defaults to 'user' for local convenience, or user can toggle)
    try {
      const savedMode = localStorage.getItem(TIME_MODE_STORAGE_KEY) as TimeDisplayMode;
      if (savedMode === 'utc' || savedMode === 'user') {
        this.timeMode = savedMode;
      } else {
        this.timeMode = 'user';
      }
    } catch {
      this.timeMode = 'user';
    }

    // 2. Initial location from cache or fallback
    try {
      const cachedGeo = localStorage.getItem(GEO_CACHE_STORAGE_KEY);
      if (cachedGeo) {
        this.activeLocation = JSON.parse(cachedGeo);
      } else {
        this.activeLocation = getBrowserFallbackLocation();
      }
    } catch {
      this.activeLocation = getBrowserFallbackLocation();
    }

    // 3. Initiate IP detection in background
    this.detectLocationFromIp();
  }

  public getTimeMode(): TimeDisplayMode {
    return this.timeMode;
  }

  public setTimeMode(mode: TimeDisplayMode): void {
    this.timeMode = mode;
    try {
      localStorage.setItem(TIME_MODE_STORAGE_KEY, mode);
    } catch (e) {
      console.warn('Failed to save time mode to localStorage', e);
    }
    this.notifyModeListeners();
  }

  public toggleTimeMode(): TimeDisplayMode {
    const nextMode = this.timeMode === 'utc' ? 'user' : 'utc';
    this.setTimeMode(nextMode);
    return nextMode;
  }

  public getLocation(): UserGeoLocation {
    return this.activeLocation;
  }

  public async detectLocationFromIp(forceRefresh = false): Promise<UserGeoLocation> {
    if (this.isDetecting) return this.activeLocation;
    this.isDetecting = true;

    try {
      // Primary API: ipwho.is (fast, reliable, CORS-friendly, returns country + flag + timezone)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4500);

      const res = await fetch('https://ipwho.is/', {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        if (data && data.success !== false && data.country) {
          const detected: UserGeoLocation = {
            ip: data.ip,
            country: data.country,
            countryCode: data.country_code || '',
            city: data.city || '',
            region: data.region || '',
            timezone: data.timezone?.id || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
            timezoneAbbr: data.timezone?.abbr || data.timezone?.utc || 'LOCAL',
            flagEmoji: data.flag?.emoji || getFlagEmoji(data.country_code || ''),
            utcOffset: data.timezone?.utc || '',
            source: 'ip',
            detectedAt: new Date().toISOString(),
          };

          this.activeLocation = detected;
          try {
            localStorage.setItem(GEO_CACHE_STORAGE_KEY, JSON.stringify(detected));
          } catch (err) {
            console.warn('Failed to cache geo to localStorage', err);
          }

          this.notifyLocationListeners();
          this.isDetecting = false;
          return detected;
        }
      }
    } catch (err) {
      console.info('IP geolocation service fallback to secondary source or browser timezone', err);
    }

    // Secondary fallback: freeipapi.com
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);
      const res = await fetch('https://freeipapi.com/api/json', {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        if (data && data.countryName) {
          const detected: UserGeoLocation = {
            ip: data.ipAddress,
            country: data.countryName,
            countryCode: data.countryCode || '',
            city: data.cityName || '',
            region: data.regionName || '',
            timezone: data.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
            timezoneAbbr: data.timeZoneName || 'LOCAL',
            flagEmoji: getFlagEmoji(data.countryCode || ''),
            source: 'ip',
            detectedAt: new Date().toISOString(),
          };

          this.activeLocation = detected;
          try {
            localStorage.setItem(GEO_CACHE_STORAGE_KEY, JSON.stringify(detected));
          } catch {
            // ignore
          }
          this.notifyLocationListeners();
          this.isDetecting = false;
          return detected;
        }
      }
    } catch {
      // ignore
    }

    // Tertiary fallback: Browser Intl
    const fallback = getBrowserFallbackLocation();
    this.activeLocation = fallback;
    this.notifyLocationListeners();
    this.isDetecting = false;
    return fallback;
  }

  public subscribeLocation(listener: (loc: UserGeoLocation) => void): () => void {
    this.locationListeners.push(listener);
    listener(this.activeLocation);
    return () => {
      this.locationListeners = this.locationListeners.filter((l) => l !== listener);
    };
  }

  public subscribeTimeMode(listener: (mode: TimeDisplayMode) => void): () => void {
    this.modeListeners.push(listener);
    listener(this.timeMode);
    return () => {
      this.modeListeners = this.modeListeners.filter((l) => l !== listener);
    };
  }

  private notifyLocationListeners(): void {
    this.locationListeners.forEach((l) => {
      try {
        l(this.activeLocation);
      } catch (e) {
        console.error(e);
      }
    });
  }

  private notifyModeListeners(): void {
    this.modeListeners.forEach((l) => {
      try {
        l(this.timeMode);
      } catch (e) {
        console.error(e);
      }
    });
  }
}

export const geoTimezoneManager = new GeoTimezoneManager();

// Formatting Helpers
export interface FormattedLaunchTime {
  primaryDate: string;
  primaryTime: string;
  primaryZoneLabel: string;
  secondaryDate: string;
  secondaryTime: string;
  secondaryZoneLabel: string;
  fullPrimaryText: string;
  fullSecondaryText: string;
}

export function formatLaunchTimes(
  netIso: string,
  mode: TimeDisplayMode,
  userLocation: UserGeoLocation
): FormattedLaunchTime {
  const date = new Date(netIso);
  const isValid = !isNaN(date.getTime());

  if (!isValid) {
    return {
      primaryDate: 'Date TBD',
      primaryTime: 'Time TBD',
      primaryZoneLabel: mode === 'utc' ? 'UTC' : 'Local',
      secondaryDate: 'Date TBD',
      secondaryTime: 'Time TBD',
      secondaryZoneLabel: mode === 'utc' ? 'Local' : 'UTC',
      fullPrimaryText: 'Launch Schedule TBD',
      fullSecondaryText: 'TBD',
    };
  }

  // 1. UTC formatting
  const utcDate = date.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const utcTime =
    date.toLocaleTimeString('en-US', {
      timeZone: 'UTC',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }) + ' UTC';

  // 2. User timezone formatting
  const targetTz = userLocation.timezone || 'UTC';
  let userDate = '';
  let userTime = '';
  try {
    userDate = date.toLocaleDateString('en-US', {
      timeZone: targetTz,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    userTime = date.toLocaleTimeString('en-US', {
      timeZone: targetTz,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  } catch {
    // If timezone string is unsupported by Intl in rare browsers
    userDate = date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    userTime = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }

  const userZoneLabel = userLocation.timezoneAbbr
    ? `${userLocation.timezoneAbbr}`
    : userLocation.country
    ? `${userLocation.country}`
    : 'Local';

  if (mode === 'utc') {
    return {
      primaryDate: utcDate,
      primaryTime: utcTime,
      primaryZoneLabel: 'UTC (Zulu)',
      secondaryDate: userDate,
      secondaryTime: `${userTime} (${userZoneLabel})`,
      secondaryZoneLabel: `${userLocation.flagEmoji || '📍'} ${userLocation.country}`,
      fullPrimaryText: `${utcDate}, ${utcTime}`,
      fullSecondaryText: `${userDate}, ${userTime} ${userZoneLabel}`,
    };
  } else {
    return {
      primaryDate: userDate,
      primaryTime: `${userTime} ${userZoneLabel}`,
      primaryZoneLabel: `${userLocation.flagEmoji || '📍'} ${userLocation.country}`,
      secondaryDate: utcDate,
      secondaryTime: utcTime,
      secondaryZoneLabel: 'UTC (Zulu)',
      fullPrimaryText: `${userDate}, ${userTime} ${userZoneLabel}`,
      fullSecondaryText: `${utcDate}, ${utcTime}`,
    };
  }
}
