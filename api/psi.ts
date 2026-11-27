import type { IncomingMessage, ServerResponse } from 'node:http';

interface ApiRequest extends IncomingMessage {
  query?: Record<string, unknown>;
}

type RegionKey = 'north' | 'south' | 'east' | 'west' | 'central';

interface DataGovRegionMeta {
  name: RegionKey;
  labelLocation: {
    latitude: number;
    longitude: number;
  };
}

interface DataGovPsiItem {
  date: string;
  updatedTimestamp: string;
  timestamp: string;
  readings: {
    psi_twenty_four_hourly: Record<RegionKey, number>;
    pm25_twenty_four_hourly: Record<RegionKey, number>;
    pm10_twenty_four_hourly: Record<RegionKey, number>;
    so2_twenty_four_hourly: Record<RegionKey, number>;
    co_eight_hour_max: Record<RegionKey, number>;
    o3_eight_hour_max: Record<RegionKey, number>;
    no2_one_hour_max: Record<RegionKey, number>;
    pm25_sub_index: Record<RegionKey, number>;
    pm10_sub_index: Record<RegionKey, number>;
    o3_sub_index: Record<RegionKey, number>;
    so2_sub_index: Record<RegionKey, number>;
    co_sub_index: Record<RegionKey, number>;
  };
}

interface DataGovPsiResponse {
  code: number;
  errorMsg?: string;
  data?: {
    regionMetadata?: DataGovRegionMeta[];
    items?: DataGovPsiItem[];
  };
}

const DATA_GOV_SG_PSI_URL = 'https://api-open.data.gov.sg/v2/real-time/api/psi';
const DATE_PARAM_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const CACHE_TTL_MS = 60_000;

interface CachedEntry {
  expiresAt: number;
  payload: unknown;
}

const memoryCache = new Map<string, CachedEntry>();

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.statusCode = statusCode;
  res.end(JSON.stringify(payload));
}

function getSgtDateString(offsetDays = 0): string {
  const now = new Date(Date.now() + offsetDays * 86_400_000);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Singapore',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

async function fetchUpstreamPsi(dateFilter?: string): Promise<DataGovPsiResponse> {
  const targetUrl = new URL(DATA_GOV_SG_PSI_URL);
  if (dateFilter) {
    targetUrl.searchParams.set('date', dateFilter);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(targetUrl.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'User-Agent': 'SG-HazeWatch/1.0',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Upstream HTTP ${response.status}`);
    }

    const json = (await response.json()) as DataGovPsiResponse;
    if (json.code !== 0 || !json.data || !Array.isArray(json.data.items)) {
      throw new Error(json.errorMsg || 'Invalid upstream PSI payload');
    }

    return json;
  } finally {
    clearTimeout(timeout);
  }
}

function extractFirstString(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
  return undefined;
}

function parseQueryParams(req: ApiRequest): { date?: string; forceRefresh: boolean } {
  if (req.query) {
    const rawDate = extractFirstString(req.query.date);
    const rawRefresh = extractFirstString(req.query.refresh);
    return {
      date: rawDate && rawDate.length > 0 ? rawDate : undefined,
      forceRefresh: rawRefresh === '1' || rawRefresh === 'true',
    };
  }

  const reqUrl = new URL(req.url ?? '/api/psi', 'http://localhost');
  const dateParam = reqUrl.searchParams.get('date') ?? undefined;
  const refreshParam = reqUrl.searchParams.get('refresh');
  return {
    date: dateParam && dateParam.length > 0 ? dateParam : undefined,
    forceRefresh: refreshParam === '1' || refreshParam === 'true',
  };
}

export default async function handler(
  req: ApiRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  const { date, forceRefresh } = parseQueryParams(req);

  if (date && !DATE_PARAM_REGEX.test(date)) {
    sendJson(res, 400, {
      ok: false,
      error: 'Invalid date parameter. Expected YYYY-MM-DD format.',
    });
    return;
  }

  const cacheKey = date ?? 'latest_24h';
  const now = Date.now();
  const cached = memoryCache.get(cacheKey);
  if (!forceRefresh && cached && cached.expiresAt > now) {
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    sendJson(res, 200, cached.payload);
    return;
  }

  try {
    let regionMetadata: DataGovRegionMeta[] = [];
    let mergedItems: DataGovPsiItem[] = [];

    if (date) {
      const singleDay = await fetchUpstreamPsi(date);
      regionMetadata = singleDay.data?.regionMetadata ?? [];
      mergedItems = singleDay.data?.items ?? [];
    } else {
      const todaySgt = getSgtDateString(0);
      const yesterdaySgt = getSgtDateString(-1);

      const [latestRes, todayRes, yesterdayRes] = await Promise.all([
        fetchUpstreamPsi(),
        fetchUpstreamPsi(todaySgt).catch(() => null),
        fetchUpstreamPsi(yesterdaySgt).catch(() => null),
      ]);

      regionMetadata = latestRes.data?.regionMetadata ?? [];
      const seenTimestamps = new Set<string>();
      const combined = [
        ...(latestRes.data?.items ?? []),
        ...(todayRes?.data?.items ?? []),
        ...(yesterdayRes?.data?.items ?? []),
      ];

      for (const item of combined) {
        if (item?.timestamp && !seenTimestamps.has(item.timestamp)) {
          seenTimestamps.add(item.timestamp);
          mergedItems.push(item);
        }
      }
    }

    mergedItems.sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
    const hourly = mergedItems.slice(-24);
    const latestItem = hourly[hourly.length - 1] ?? null;

    if (!latestItem) {
      sendJson(res, 502, {
        ok: false,
        error: 'No PSI readings returned by data.gov.sg.',
      });
      return;
    }

    const payload = {
      ok: true,
      source: 'data.gov.sg',
      endpoint: DATA_GOV_SG_PSI_URL,
      fetchedAt: new Date().toISOString(),
      updatedAt: latestItem.updatedTimestamp || latestItem.timestamp,
      timestamp: latestItem.timestamp,
      regionMetadata,
      latest: latestItem,
      hourly,
    };

    memoryCache.set(cacheKey, {
      expiresAt: now + CACHE_TTL_MS,
      payload,
    });

    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    sendJson(res, 200, payload);
  } catch (error) {
    console.error('Failed to fetch data.gov.sg PSI:', error instanceof Error ? error.message : error);
    sendJson(res, 502, {
      ok: false,
      error: 'Unable to retrieve live PSI data from data.gov.sg.',
    });
  }
}
