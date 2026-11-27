import {
  HourlyPoint,
  MeteorologicalInfo,
  PsiBand,
  PsiSnapshot,
  RegionId,
  RegionMetadata,
  RegionReadings,
  ScenarioId,
} from '../types/psi';

export const SINGAPORE_REGIONS: Record<RegionId, RegionMetadata> = {
  north: {
    id: 'north',
    name: 'North',
    latitude: 1.41803,
    longitude: 103.82,
    towns: ['Woodlands', 'Yishun', 'Sembawang', 'Admiralty', 'Mandai', 'Kranji'],
    mapX: 440,
    mapY: 138,
    labelAnchor: 'top',
  },
  west: {
    id: 'west',
    name: 'West',
    latitude: 1.35735,
    longitude: 103.7,
    towns: ['Jurong East', 'Jurong West', 'Boon Lay', 'Clementi', 'Bukit Batok', 'Choa Chu Kang', 'Tuas'],
    mapX: 205,
    mapY: 270,
    labelAnchor: 'left',
  },
  central: {
    id: 'central',
    name: 'Central',
    latitude: 1.35735,
    longitude: 103.82,
    towns: ['Bishan', 'Toa Payoh', 'Ang Mo Kio', 'Orchard', 'Novena', 'Bukit Timah', 'Marina Bay'],
    mapX: 468,
    mapY: 266,
    labelAnchor: 'top',
  },
  east: {
    id: 'east',
    name: 'East',
    latitude: 1.35735,
    longitude: 103.94,
    towns: ['Tampines', 'Pasir Ris', 'Bedok', 'Changi', 'Punggol', 'Sengkang', 'Paya Lebar'],
    mapX: 706,
    mapY: 248,
    labelAnchor: 'right',
  },
  south: {
    id: 'south',
    name: 'South',
    latitude: 1.29587,
    longitude: 103.82,
    towns: ['HarbourFront', 'Sentosa', 'Bukit Merah', 'Queenstown', 'Tiong Bahru', 'Tanjong Pagar'],
    mapX: 444,
    mapY: 382,
    labelAnchor: 'bottom',
  },
};

export const REGION_ORDER: RegionId[] = ['north', 'central', 'east', 'west', 'south'];

export const SCENARIO_META: Record<
  ScenarioId,
  { label: string; summary: string }
> = {
  live: {
    label: 'Live · data.gov.sg',
    summary: 'Real-time hourly NEA readings retrieved via /api/psi from data.gov.sg.',
  },
  clear: {
    label: 'Sim · Monsoon Clear',
    summary: 'Simulated northeast monsoon dispersion across all five Singapore sectors.',
  },
  moderate: {
    label: 'Sim · Boundary Drift',
    summary: 'Simulated moderate afternoon drift raising fine particulate levels in West & South.',
  },
  haze_surge: {
    label: 'Sim · Transboundary Haze',
    summary: 'Simulated southwest monsoon haze surge crossing into the Unhealthy PSI band.',
  },
};

interface ServerlessPsiItem {
  timestamp: string;
  updatedTimestamp?: string;
  readings: {
    psi_twenty_four_hourly: Record<RegionId, number>;
    pm25_twenty_four_hourly: Record<RegionId, number>;
    pm10_twenty_four_hourly: Record<RegionId, number>;
    no2_one_hour_max: Record<RegionId, number>;
    pm25_sub_index: Record<RegionId, number>;
    pm10_sub_index: Record<RegionId, number>;
    o3_sub_index: Record<RegionId, number>;
    so2_sub_index: Record<RegionId, number>;
    co_sub_index: Record<RegionId, number>;
  };
}

interface ServerlessPsiPayload {
  ok: boolean;
  source: string;
  endpoint: string;
  updatedAt: string;
  timestamp: string;
  latest: ServerlessPsiItem;
  hourly: ServerlessPsiItem[];
  error?: string;
}

const BASE_SIM_SCENARIOS: Record<
  Exclude<ScenarioId, 'live'>,
  {
    meteorology: MeteorologicalInfo;
    regions: Record<RegionId, Omit<RegionReadings, 'dominantPollutant'>>;
    hourlyCurve: number[];
  }
> = {
  clear: {
    meteorology: {
      windDirectionDeg: 42,
      windCompass: 'NE',
      windSpeedKmh: 18,
      visibilityKm: 16.0,
      humidityPct: 74,
      temperatureC: 30.2,
      monsoonSeason: 'Northeast Monsoon',
    },
    regions: {
      north: { psi_24h: 38, pm25_24h: 12, pm25_sub: 38, pm10_24h: 24, o3_sub: 31, so2_sub: 5, co_sub: 5, no2_1h: 18 },
      west: { psi_24h: 44, pm25_24h: 15, pm25_sub: 44, pm10_24h: 28, o3_sub: 34, so2_sub: 8, co_sub: 6, no2_1h: 22 },
      central: { psi_24h: 41, pm25_24h: 14, pm25_sub: 41, pm10_24h: 26, o3_sub: 32, so2_sub: 6, co_sub: 7, no2_1h: 24 },
      east: { psi_24h: 35, pm25_24h: 11, pm25_sub: 35, pm10_24h: 22, o3_sub: 29, so2_sub: 4, co_sub: 4, no2_1h: 16 },
      south: { psi_24h: 40, pm25_24h: 13, pm25_sub: 40, pm10_24h: 25, o3_sub: 33, so2_sub: 7, co_sub: 6, no2_1h: 21 },
    },
    hourlyCurve: [-4, -5, -5, -4, -3, -2, 0, 2, 3, 4, 4, 3, 2, 1, 0, -1, -1, 0, 1, 2, 1, 0, -1, -2],
  },
  moderate: {
    meteorology: {
      windDirectionDeg: 215,
      windCompass: 'SW',
      windSpeedKmh: 12,
      visibilityKm: 9.4,
      humidityPct: 68,
      temperatureC: 31.8,
      monsoonSeason: 'Inter-Monsoon Drift',
    },
    regions: {
      north: { psi_24h: 64, pm25_24h: 26, pm25_sub: 64, pm10_24h: 44, o3_sub: 42, so2_sub: 9, co_sub: 8, no2_1h: 28 },
      west: { psi_24h: 78, pm25_24h: 35, pm25_sub: 78, pm10_24h: 56, o3_sub: 48, so2_sub: 14, co_sub: 10, no2_1h: 34 },
      central: { psi_24h: 71, pm25_24h: 30, pm25_sub: 71, pm10_24h: 49, o3_sub: 45, so2_sub: 11, co_sub: 11, no2_1h: 36 },
      east: { psi_24h: 59, pm25_24h: 23, pm25_sub: 59, pm10_24h: 39, o3_sub: 38, so2_sub: 7, co_sub: 7, no2_1h: 24 },
      south: { psi_24h: 74, pm25_24h: 33, pm25_sub: 74, pm10_24h: 52, o3_sub: 46, so2_sub: 12, co_sub: 9, no2_1h: 31 },
    },
    hourlyCurve: [-10, -11, -11, -9, -8, -6, -4, -1, 2, 5, 7, 8, 9, 10, 8, 6, 4, 3, 2, 1, 0, -2, -4, -6],
  },
  haze_surge: {
    meteorology: {
      windDirectionDeg: 228,
      windCompass: 'SW',
      windSpeedKmh: 9,
      visibilityKm: 3.2,
      humidityPct: 61,
      temperatureC: 33.1,
      monsoonSeason: 'Southwest Monsoon Haze',
    },
    regions: {
      north: { psi_24h: 132, pm25_24h: 76, pm25_sub: 132, pm10_24h: 104, o3_sub: 58, so2_sub: 16, co_sub: 18, no2_1h: 44 },
      west: { psi_24h: 168, pm25_24h: 108, pm25_sub: 168, pm10_24h: 138, o3_sub: 64, so2_sub: 22, co_sub: 23, no2_1h: 52 },
      central: { psi_24h: 151, pm25_24h: 92, pm25_sub: 151, pm10_24h: 120, o3_sub: 61, so2_sub: 19, co_sub: 21, no2_1h: 49 },
      east: { psi_24h: 119, pm25_24h: 65, pm25_sub: 119, pm10_24h: 94, o3_sub: 54, so2_sub: 14, co_sub: 15, no2_1h: 39 },
      south: { psi_24h: 159, pm25_24h: 99, pm25_sub: 159, pm10_24h: 129, o3_sub: 62, so2_sub: 20, co_sub: 20, no2_1h: 47 },
    },
    hourlyCurve: [-28, -30, -29, -26, -22, -18, -12, -5, 4, 12, 18, 24, 29, 31, 28, 24, 18, 14, 10, 6, 2, -4, -9, -14],
  },
};

function determineDominantPollutant(r: Omit<RegionReadings, 'dominantPollutant'>): RegionReadings['dominantPollutant'] {
  const candidates: Array<{ name: RegionReadings['dominantPollutant']; val: number }> = [
    { name: 'PM2.5', val: r.pm25_sub },
    { name: 'PM10', val: r.pm10_24h },
    { name: 'O₃', val: r.o3_sub },
    { name: 'SO₂', val: r.so2_sub },
    { name: 'CO', val: r.co_sub },
  ];
  candidates.sort((a, b) => b.val - a.val);
  return candidates[0].name;
}

function buildNationalMean(regions: Record<RegionId, RegionReadings>): RegionReadings {
  const avg = (key: keyof Omit<RegionReadings, 'dominantPollutant'>) =>
    Math.round(
      REGION_ORDER.reduce((sum, id) => sum + regions[id][key], 0) / REGION_ORDER.length
    );

  const base: Omit<RegionReadings, 'dominantPollutant'> = {
    psi_24h: avg('psi_24h'),
    pm25_24h: avg('pm25_24h'),
    pm25_sub: avg('pm25_sub'),
    pm10_24h: avg('pm10_24h'),
    o3_sub: avg('o3_sub'),
    so2_sub: avg('so2_sub'),
    co_sub: avg('co_sub'),
    no2_1h: avg('no2_1h'),
  };

  return {
    ...base,
    dominantPollutant: determineDominantPollutant(base),
  };
}

function jitter(val: number, amplitude: number, min = 1): number {
  const delta = Math.round((Math.random() - 0.5) * 2 * amplitude);
  return Math.max(min, val + delta);
}

async function fetchLiveFromServerless(forceRefresh: boolean): Promise<PsiSnapshot> {
  const url = forceRefresh ? '/api/psi?refresh=1' : '/api/psi';
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  const body = (await response.json()) as ServerlessPsiPayload;
  if (!response.ok || !body.ok || !body.latest) {
    throw new Error(body.error || `Serverless API returned HTTP ${response.status}`);
  }

  const r = body.latest.readings;
  const regions = {} as Record<RegionId, RegionReadings>;

  for (const id of REGION_ORDER) {
    const entry: Omit<RegionReadings, 'dominantPollutant'> = {
      psi_24h: r.psi_twenty_four_hourly[id] ?? 0,
      pm25_24h: r.pm25_twenty_four_hourly[id] ?? 0,
      pm25_sub: r.pm25_sub_index[id] ?? 0,
      pm10_24h: r.pm10_twenty_four_hourly[id] ?? 0,
      o3_sub: r.o3_sub_index[id] ?? 0,
      so2_sub: r.so2_sub_index[id] ?? 0,
      co_sub: r.co_sub_index[id] ?? 0,
      no2_1h: r.no2_one_hour_max[id] ?? 0,
    };
    regions[id] = {
      ...entry,
      dominantPollutant: determineDominantPollutant(entry),
    };
  }

  const hourlyTrend: HourlyPoint[] = (body.hourly ?? []).map((item) => {
    const sgtHour = new Intl.DateTimeFormat('en-SG', {
      timeZone: 'Asia/Singapore',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(item.timestamp));

    const regionEntry = {} as HourlyPoint['regions'];
    for (const id of REGION_ORDER) {
      regionEntry[id] = {
        psi_24h: item.readings.psi_twenty_four_hourly[id] ?? 0,
        pm25_24h: item.readings.pm25_twenty_four_hourly[id] ?? 0,
      };
    }

    regionEntry.national = {
      psi_24h: Math.round(
        REGION_ORDER.reduce((acc, id) => acc + regionEntry[id].psi_24h, 0) / REGION_ORDER.length
      ),
      pm25_24h: Math.round(
        REGION_ORDER.reduce((acc, id) => acc + regionEntry[id].pm25_24h, 0) / REGION_ORDER.length
      ),
    };

    return {
      hourLabel: sgtHour,
      isoTimestamp: item.timestamp,
      regions: regionEntry,
    };
  });

  return {
    updatedAt: body.updatedAt || body.latest.updatedTimestamp || body.latest.timestamp,
    timestamp: body.timestamp || body.latest.timestamp,
    scenario: 'live',
    sourceMode: 'live_api',
    apiEndpoint: body.endpoint || 'https://api-open.data.gov.sg/v2/real-time/api/psi',
    meteorology: null,
    national: buildNationalMean(regions),
    regions,
    hourlyTrend,
  };
}

export async function fetchPsiSnapshot(
  scenario: ScenarioId,
  withJitter = false
): Promise<PsiSnapshot> {
  if (scenario === 'live') {
    return fetchLiveFromServerless(withJitter);
  }

  if (withJitter) {
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  const base = BASE_SIM_SCENARIOS[scenario];
  const amp = withJitter ? (scenario === 'haze_surge' ? 6 : 2) : 0;

  const regions = {} as Record<RegionId, RegionReadings>;
  for (const id of REGION_ORDER) {
    const src = base.regions[id];
    const psiVal = jitter(src.psi_24h, amp, 10);
    const reading: Omit<RegionReadings, 'dominantPollutant'> = {
      psi_24h: psiVal,
      pm25_24h: jitter(src.pm25_24h, amp, 4),
      pm25_sub: psiVal,
      pm10_24h: jitter(src.pm10_24h, amp, 8),
      o3_sub: jitter(src.o3_sub, Math.max(1, Math.floor(amp / 2)), 8),
      so2_sub: jitter(src.so2_sub, 1, 2),
      co_sub: jitter(src.co_sub, 1, 2),
      no2_1h: jitter(src.no2_1h, 2, 6),
    };
    regions[id] = {
      ...reading,
      dominantPollutant: determineDominantPollutant(reading),
    };
  }

  const now = new Date();
  const hourlyTrend: HourlyPoint[] = base.hourlyCurve.map((offset, idx) => {
    const pointDate = new Date(now.getTime() - (23 - idx) * 3600 * 1000);
    const sgtHour = new Intl.DateTimeFormat('en-SG', {
      timeZone: 'Asia/Singapore',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(pointDate);

    const isCurrent = idx === 23;
    const regionEntry = {} as HourlyPoint['regions'];

    for (const id of REGION_ORDER) {
      const wave = isCurrent ? 0 : offset + ((idx % 3) - 1);
      regionEntry[id] = {
        psi_24h: Math.max(12, regions[id].psi_24h + wave),
        pm25_24h: Math.max(4, Math.round(regions[id].pm25_24h + wave * 0.65)),
      };
    }
    regionEntry.national = {
      psi_24h: Math.round(
        REGION_ORDER.reduce((acc, id) => acc + regionEntry[id].psi_24h, 0) / REGION_ORDER.length
      ),
      pm25_24h: Math.round(
        REGION_ORDER.reduce((acc, id) => acc + regionEntry[id].pm25_24h, 0) / REGION_ORDER.length
      ),
    };

    return {
      hourLabel: sgtHour,
      isoTimestamp: pointDate.toISOString(),
      regions: regionEntry,
    };
  });

  return {
    updatedAt: now.toISOString(),
    timestamp: now.toISOString(),
    scenario,
    sourceMode: 'preview_mock',
    apiEndpoint: 'https://api-open.data.gov.sg/v2/real-time/api/psi',
    meteorology: base.meteorology,
    national: buildNationalMean(regions),
    regions,
    hourlyTrend,
  };
}

export async function checkApiHealth(): Promise<{
  ok: boolean;
  status: string;
  service: string;
  upstream: string;
  timestamp: string;
}> {
  const res = await fetch('/api/health', {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Health check failed with HTTP ${res.status}`);
  }
  return res.json();
}

export interface HealthGuidance {
  headline: string;
  generalPublic: string;
  vulnerableGroups: string;
  actionItems: string[];
}

export function getNeaHealthAdvisory(band: PsiBand, pm25_24h: number): HealthGuidance {
  switch (band) {
    case 'Good':
      return {
        headline: 'Normal outdoor activities across all planning areas',
        generalPublic: 'Air quality is clean. Resume normal outdoor exercise, sports, and commuting without restriction.',
        vulnerableGroups: 'Elderly residents, pregnant women, children, and individuals with asthma or heart conditions may carry out normal activities.',
        actionItems: [
          'Keep windows open for natural cross-ventilation across living spaces.',
          pm25_24h > 55
            ? '24-hr PM2.5 is slightly elevated; pace vigorous outdoor runs if sensitive.'
            : '24-hr PM2.5 remains in the Normal range (0–55 µg/m³).',
        ],
      };
    case 'Moderate':
      return {
        headline: 'Normal activities for most; monitor short-term particulate trends',
        generalPublic: 'Healthy individuals can continue regular outdoor routines. Watch hourly PSI readings before prolonged high-exertion workouts.',
        vulnerableGroups: 'Persons with chronic lung or heart conditions should carry prescribed reliever inhalers and reduce strenuous outdoor exertion if symptoms appear.',
        actionItems: [
          'Prefer morning or late-evening outdoor exercise when thermal mixing stabilizes.',
          'Ensure indoor air purifier HEPA filters are clean and ready if haze conditions build.',
        ],
      };
    case 'Unhealthy':
      return {
        headline: 'Reduce prolonged or strenuous outdoor physical exertion',
        generalPublic: 'Cut back on sustained outdoor exercise such as distance running or field sports. Shift training indoors where feasible.',
        vulnerableGroups: 'Elderly, pregnant women, children, and people with respiratory or cardiovascular disease should minimise outdoor activity and stay indoors.',
        actionItems: [
          'Close external windows and run air conditioning on recirculate mode or operate a true HEPA air purifier.',
          'Keep certified N95 masks accessible for unavoidable prolonged outdoor commutes.',
          'Consult a doctor promptly if experiencing wheezing, chest tightness, or persistent coughing.',
        ],
      };
    case 'Very Unhealthy':
      return {
        headline: 'Avoid prolonged outdoor exertion; stay indoors with filtered air',
        generalPublic: 'Avoid outdoor sports and minimise time spent outdoors. Schools and outdoor workplaces should move activities indoors.',
        vulnerableGroups: 'Elderly, children, pregnant women, and patients with lung or heart conditions must remain indoors and avoid all outdoor exertion.',
        actionItems: [
          'Wear a properly fitted N95 respirator when travelling or working outdoors for extended durations.',
          'Seal window gaps and run portable HEPA air cleaners continuously in bedrooms and living areas.',
          'Increase fluid intake and monitor hourly updates before stepping outside.',
        ],
      };
    case 'Hazardous':
      return {
        headline: 'Minimise all outdoor exposure across Singapore',
        generalPublic: 'Avoid all outdoor physical activity. Remain indoors with windows closed and indoor air filtration active.',
        vulnerableGroups: 'High-risk groups should stay strictly indoors, avoid physical exertion, and seek medical care immediately upon respiratory distress.',
        actionItems: [
          'Use properly fitted N95 masks for any essential outdoor transit (note: surgical masks do not filter fine PM2.5 particles).',
          'Activate building HVAC MERV-13+ filtration or dedicated HEPA purifiers.',
        ],
      };
  }
}

export function formatSgtTime(iso: string): string {
  return (
    new Intl.DateTimeFormat('en-SG', {
      timeZone: 'Asia/Singapore',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(iso)) + ' SGT'
  );
}
