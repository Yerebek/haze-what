export type RegionId = 'north' | 'south' | 'east' | 'west' | 'central';

export type MetricKey =
  | 'psi_24h'
  | 'pm25_24h'
  | 'pm25_sub'
  | 'pm10_24h'
  | 'o3_sub'
  | 'so2_sub'
  | 'co_sub'
  | 'no2_1h';

export type PsiBand = 'Good' | 'Moderate' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';

export type Pm25Band = 'Normal' | 'Elevated' | 'High' | 'Very High';

export type ScenarioId = 'live' | 'clear' | 'moderate' | 'haze_surge';

export interface RegionMetadata {
  id: RegionId;
  name: string;
  latitude: number;
  longitude: number;
  towns: string[];
  mapX: number;
  mapY: number;
  labelAnchor: 'top' | 'bottom' | 'left' | 'right';
}

export interface RegionReadings {
  psi_24h: number;
  pm25_24h: number;
  pm25_sub: number;
  pm10_24h: number;
  o3_sub: number;
  so2_sub: number;
  co_sub: number;
  no2_1h: number;
  dominantPollutant: 'PM2.5' | 'PM10' | 'O₃' | 'SO₂' | 'CO' | 'NO₂';
}

export interface HourlyPoint {
  hourLabel: string; // e.g. "14:00"
  isoTimestamp: string;
  regions: Record<RegionId | 'national', { psi_24h: number; pm25_24h: number }>;
}

export interface MeteorologicalInfo {
  windDirectionDeg: number;
  windCompass: string;
  windSpeedKmh: number;
  visibilityKm: number;
  humidityPct: number;
  temperatureC: number;
  monsoonSeason: string;
}

export interface PsiSnapshot {
  updatedAt: string;
  timestamp: string;
  scenario: ScenarioId;
  sourceMode: 'live_api' | 'preview_mock';
  apiEndpoint: string;
  meteorology: MeteorologicalInfo | null;
  national: RegionReadings;
  regions: Record<RegionId, RegionReadings>;
  hourlyTrend: HourlyPoint[];
}

export interface BandStyle {
  band: PsiBand;
  rangeLabel: string;
  textClass: string;
  bgSoftClass: string;
  borderClass: string;
  hex: string;
  glyph: string;
}

export function getPsiBand(psi: number): BandStyle {
  if (psi <= 50) {
    return {
      band: 'Good',
      rangeLabel: '0–50',
      textClass: 'text-emerald-700 dark:text-emerald-400',
      bgSoftClass: 'bg-emerald-50 dark:bg-emerald-950/50',
      borderClass: 'border-emerald-200 dark:border-emerald-800/70',
      hex: '#16A34A',
      glyph: '●',
    };
  }
  if (psi <= 100) {
    return {
      band: 'Moderate',
      rangeLabel: '51–100',
      textClass: 'text-sky-700 dark:text-sky-400',
      bgSoftClass: 'bg-sky-50 dark:bg-sky-950/50',
      borderClass: 'border-sky-200 dark:border-sky-800/70',
      hex: '#0284C7',
      glyph: '◆',
    };
  }
  if (psi <= 200) {
    return {
      band: 'Unhealthy',
      rangeLabel: '101–200',
      textClass: 'text-amber-700 dark:text-amber-400',
      bgSoftClass: 'bg-amber-50 dark:bg-amber-950/50',
      borderClass: 'border-amber-200 dark:border-amber-800/70',
      hex: '#D97706',
      glyph: '▲',
    };
  }
  if (psi <= 300) {
    return {
      band: 'Very Unhealthy',
      rangeLabel: '201–300',
      textClass: 'text-orange-700 dark:text-orange-400',
      bgSoftClass: 'bg-orange-50 dark:bg-orange-950/50',
      borderClass: 'border-orange-200 dark:border-orange-800/70',
      hex: '#EA580C',
      glyph: '▲',
    };
  }
  return {
    band: 'Hazardous',
    rangeLabel: '> 300',
    textClass: 'text-rose-700 dark:text-rose-400',
    bgSoftClass: 'bg-rose-50 dark:bg-rose-950/50',
    borderClass: 'border-rose-200 dark:border-rose-800/70',
    hex: '#DC2626',
    glyph: '✖',
  };
}

export function getPm25Band(pm25: number): {
  band: Pm25Band;
  rangeLabel: string;
  textClass: string;
  hex: string;
} {
  if (pm25 <= 55) {
    return {
      band: 'Normal',
      rangeLabel: '0–55 µg/m³',
      textClass: 'text-emerald-700 dark:text-emerald-400',
      hex: '#16A34A',
    };
  }
  if (pm25 <= 150) {
    return {
      band: 'Elevated',
      rangeLabel: '56–150 µg/m³',
      textClass: 'text-amber-700 dark:text-amber-400',
      hex: '#D97706',
    };
  }
  if (pm25 <= 250) {
    return {
      band: 'High',
      rangeLabel: '151–250 µg/m³',
      textClass: 'text-orange-700 dark:text-orange-400',
      hex: '#EA580C',
    };
  }
  return {
    band: 'Very High',
    rangeLabel: '> 250 µg/m³',
    textClass: 'text-rose-700 dark:text-rose-400',
    hex: '#DC2626',
  };
}
