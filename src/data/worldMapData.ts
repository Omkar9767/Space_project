// High-fidelity equirectangular (Plate Carrée WGS-84) geospatial vector data
// Projection: Natural Earth cartographic dataset projected to 1000px × 500px standard Plate Carrée
// 1° lon = 2.7778px (-180° W to +180° E)
// 1° lat = 2.7778px (+90° N to -90° S)

import naturalEarthData from './naturalEarthPaths.json';

export interface MapCoordinates {
  x: number;
  y: number;
  xPct: number;
  yPct: number;
}

/**
 * Converts geodetic latitude and longitude to equirectangular map pixels (1000x500) and percentages
 */
export function geoToMapCoords(lat: number, lon: number): MapCoordinates {
  // Clamp lat to -85 to +85 for safety
  const clampedLat = Math.max(-85, Math.min(85, lat));
  // Normalize lon to -180 to 180
  let normalizedLon = lon;
  while (normalizedLon > 180) normalizedLon -= 360;
  while (normalizedLon < -180) normalizedLon += 360;

  const x = ((normalizedLon + 180) / 360) * 1000;
  const y = ((90 - clampedLat) / 180) * 500;

  return {
    x,
    y,
    xPct: (x / 1000) * 100,
    yPct: (y / 500) * 100,
  };
}

/**
 * Converts map percentage coordinates back to geodetic latitude and longitude
 */
export function mapCoordsToGeo(xPct: number, yPct: number): { lat: number; lon: number } {
  const lon = (xPct / 100) * 360 - 180;
  const lat = 90 - (yPct / 100) * 180;
  return { lat, lon };
}

/**
 * Formats latitude and longitude with N/S and E/W notation
 */
export function formatTelemetryGeo(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${latDir}, ${Math.abs(lon).toFixed(3)}° ${lonDir}`;
}

/**
 * Generates an SVG path for an orbital launch azimuth corridor wedge emanating from a spaceport
 */
export function generateAzimuthWedge(
  lat: number,
  lon: number,
  azimuthMinDeg: number,
  azimuthMaxDeg: number,
  radiusPx = 60
): string {
  const origin = geoToMapCoords(lat, lon);
  // Azimuth: 0 = North (up, -y), 90 = East (right, +x), 180 = South (down, +y), 270 = West (left, -x)
  const degToRad = (deg: number) => ((deg - 90) * Math.PI) / 180;

  const startAngleRad = degToRad(azimuthMinDeg);
  const endAngleRad = degToRad(azimuthMaxDeg);

  const x1 = origin.x + radiusPx * Math.cos(startAngleRad);
  const y1 = origin.y + radiusPx * Math.sin(startAngleRad);

  const x2 = origin.x + radiusPx * Math.cos(endAngleRad);
  const y2 = origin.y + radiusPx * Math.sin(endAngleRad);

  // Large arc flag if angular span > 180 degrees
  let angleSpan = azimuthMaxDeg - azimuthMinDeg;
  if (angleSpan < 0) angleSpan += 360;
  const largeArcFlag = angleSpan > 180 ? 1 : 0;

  return `M ${origin.x.toFixed(1)} ${origin.y.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${radiusPx} ${radiusPx} 0 ${largeArcFlag} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
}

export const WORLD_NATURAL_EARTH = {
  land: naturalEarthData.land,
  borders: naturalEarthData.borders,
};
