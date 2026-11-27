import { Compass, Eye, Wind } from 'lucide-react';
import { REGION_ORDER, SINGAPORE_REGIONS } from '../services/psiService';
import {
  getPm25Band,
  getPsiBand,
  MeteorologicalInfo,
  RegionId,
  RegionReadings,
} from '../types/psi';

export type MapMetric = 'psi_24h' | 'pm25_1h' | 'pm10_24h' | 'o3_sub';

interface SingaporeMapProps {
  regions: Record<RegionId, RegionReadings>;
  selectedRegion: RegionId;
  onSelectRegion: (region: RegionId) => void;
  mapMetric: MapMetric;
  onChangeMetric: (metric: MapMetric) => void;
  meteorology: MeteorologicalInfo;
}

const METRIC_LABELS: Record<MapMetric, { short: string; unit: string; title: string }> = {
  psi_24h: { short: '24h PSI', unit: 'PSI', title: '24-Hour Pollutant Standards Index' },
  pm25_1h: { short: '1h PM2.5', unit: 'µg/m³', title: '1-Hour Fine Particulate Matter' },
  pm10_24h: { short: '24h PM10', unit: 'µg/m³', title: '24-Hour Coarse Particulate Matter' },
  o3_sub: { short: 'Ozone (O₃)', unit: 'Sub-idx', title: '8-Hour Ozone Sub-Index' },
};

// Region anchor zones inside the 920 x 520 SVG coordinate space
const ZONE_ELLIPSES: Record<RegionId, { cx: number; cy: number; rx: number; ry: number }> = {
  north: { cx: 440, cy: 145, rx: 145, ry: 72 },
  west: { cx: 215, cy: 268, rx: 148, ry: 95 },
  central: { cx: 472, cy: 262, rx: 120, ry: 76 },
  east: { cx: 705, cy: 252, rx: 135, ry: 88 },
  south: { cx: 446, cy: 368, rx: 125, ry: 68 },
};

function getMetricValueAndColor(reading: RegionReadings, metric: MapMetric): {
  value: number;
  bandLabel: string;
  hex: string;
  glyph: string;
} {
  if (metric === 'psi_24h') {
    const style = getPsiBand(reading.psi_24h);
    return {
      value: reading.psi_24h,
      bandLabel: style.band,
      hex: style.hex,
      glyph: style.glyph,
    };
  }
  if (metric === 'pm25_1h') {
    const pm = getPm25Band(reading.pm25_1h);
    return {
      value: reading.pm25_1h,
      bandLabel: pm.band,
      hex: pm.hex,
      glyph: reading.pm25_1h > 55 ? '▲' : '●',
    };
  }
  if (metric === 'pm10_24h') {
    const style = getPsiBand(reading.pm10_24h);
    return {
      value: reading.pm10_24h,
      bandLabel: style.band,
      hex: style.hex,
      glyph: style.glyph,
    };
  }
  const style = getPsiBand(reading.o3_sub);
  return {
    value: reading.o3_sub,
    bandLabel: style.band,
    hex: style.hex,
    glyph: style.glyph,
  };
}

export function SingaporeMap({
  regions,
  selectedRegion,
  onSelectRegion,
  mapMetric,
  onChangeMetric,
  meteorology,
}: SingaporeMapProps) {
  const metricInfo = METRIC_LABELS[mapMetric];

  return (
    <section
      id="regional-map"
      aria-labelledby="map-heading"
      className="flex flex-col rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Map Header & Layer Segmented Control */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div>
          <h2
            id="map-heading"
            className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            Singapore Regional Air Quality Map
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {metricInfo.title} · Click any region to inspect sub-indices and local towns
          </p>
        </div>

        <div
          role="group"
          aria-label="Map pollutant layer"
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80"
        >
          {(Object.keys(METRIC_LABELS) as MapMetric[]).map((key) => {
            const active = mapMetric === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onChangeMetric(key)}
                className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-50'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {METRIC_LABELS[key].short}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive SVG Map Viewport */}
      <div className="relative overflow-hidden bg-slate-50/70 px-3 py-4 sm:px-6 dark:bg-slate-950/60">
        {/* Top-left coordinate & meteorology overlay text */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-3 font-mono">
            <span>1.3521° N, 103.8198° E</span>
            <span aria-hidden="true">·</span>
            <span>{meteorology.monsoonSeason}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-mono">
            <span className="inline-flex items-center gap-1.5">
              <Wind className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              {meteorology.windCompass} {meteorology.windSpeedKmh} km/h
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Eye className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              Vis {meteorology.visibilityKm.toFixed(1)} km
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[860px]">
          <svg
            viewBox="0 0 920 500"
            role="img"
            aria-label="Interactive map of Singapore showing North, South, East, West, and Central PSI monitoring regions"
            className="h-auto w-full select-none"
          >
            <defs>
              {/* Subtle lat/lon telemetry grid */}
              <pattern id="sg-grid" width="60" height="60" patternUnits="userSpaceOnUse">
                <path
                  d="M 60 0 L 0 0 0 60"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.06"
                  strokeWidth="1"
                />
              </pattern>

              {/* Soft radial haze gradients per region */}
              {REGION_ORDER.map((id) => {
                const { hex } = getMetricValueAndColor(regions[id], mapMetric);
                return (
                  <radialGradient key={`grad-${id}`} id={`zone-grad-${id}`} cx="50%" cy="50%" r="55%">
                    <stop offset="0%" stopColor={hex} stopOpacity="0.28" />
                    <stop offset="65%" stopColor={hex} stopOpacity="0.11" />
                    <stop offset="100%" stopColor={hex} stopOpacity="0" />
                  </radialGradient>
                );
              })}
            </defs>

            {/* Background Coordinate Grid */}
            <rect width="920" height="500" fill="url(#sg-grid)" className="text-slate-900 dark:text-slate-100" />

            {/* Maritime Borders / Straits Reference Labels */}
            <text
              x="290"
              y="62"
              className="fill-slate-400 text-[11px] font-mono tracking-widest dark:fill-slate-600"
            >
              STRAITS OF JOHOR
            </text>
            <text
              x="540"
              y="472"
              className="fill-slate-400 text-[11px] font-mono tracking-widest dark:fill-slate-600"
            >
              SINGAPORE STRAIT
            </text>

            {/* Singapore Main Island + Peripheral Islands Silhouette */}
            <g className="transition-colors duration-200">
              {/* Main Island */}
              <path
                d="M 88 292 L 104 248 L 128 214 L 164 198 L 194 182 L 234 156 L 288 128 L 344 106 L 392 86 L 444 74 L 496 86 L 548 112 L 598 136 L 636 164 L 682 178 L 732 184 L 788 182 L 836 196 L 854 222 L 824 252 L 776 286 L 722 308 L 656 320 L 586 334 L 534 358 L 486 376 L 444 374 L 396 362 L 342 354 L 286 348 L 222 342 L 164 334 L 116 322 Z"
                className="fill-slate-200/85 stroke-slate-400/80 dark:fill-slate-800/85 dark:stroke-slate-600/80"
                strokeWidth="1.75"
                strokeLinejoin="round"
              />

              {/* Reservoir / Central Catchment subtle geographic detail */}
              <path
                d="M 412 198 C 436 184, 468 188, 480 208 C 492 226, 472 246, 444 244 C 418 242, 398 216, 412 198 Z"
                className="fill-sky-200/50 stroke-sky-400/40 dark:fill-sky-900/35 dark:stroke-sky-700/40"
                strokeWidth="1"
              />

              {/* Jurong Island (Southwest) */}
              <path
                d="M 190 368 L 246 356 L 284 374 L 270 404 L 218 410 L 176 392 Z"
                className="fill-slate-200/85 stroke-slate-400/80 dark:fill-slate-800/85 dark:stroke-slate-600/80"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />

              {/* Pulau Bukom */}
              <path
                d="M 304 392 L 328 386 L 336 404 L 314 412 Z"
                className="fill-slate-200/85 stroke-slate-400/80 dark:fill-slate-800/85 dark:stroke-slate-600/80"
                strokeWidth="1.25"
              />

              {/* Sentosa Island */}
              <path
                d="M 410 398 L 456 394 L 472 408 L 444 418 L 408 412 Z"
                className="fill-slate-200/85 stroke-slate-400/80 dark:fill-slate-800/85 dark:stroke-slate-600/80"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />

              {/* Pulau Ubin */}
              <path
                d="M 656 122 L 714 114 L 740 132 L 716 148 L 664 144 Z"
                className="fill-slate-200/85 stroke-slate-400/80 dark:fill-slate-800/85 dark:stroke-slate-600/80"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />

              {/* Pulau Tekong */}
              <path
                d="M 760 112 L 822 104 L 848 134 L 818 164 L 764 152 Z"
                className="fill-slate-200/85 stroke-slate-400/80 dark:fill-slate-800/85 dark:stroke-slate-600/80"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>

            {/* Regional Atmospheric Dispersion Overlays */}
            <g className="pointer-events-none">
              {REGION_ORDER.map((id) => {
                const z = ZONE_ELLIPSES[id];
                return (
                  <ellipse
                    key={`zone-${id}`}
                    cx={z.cx}
                    cy={z.cy}
                    rx={z.rx}
                    ry={z.ry}
                    fill={`url(#zone-grad-${id})`}
                  />
                );
              })}
            </g>

            {/* Subtle Regional Sector Connector Lines */}
            <g className="pointer-events-none stroke-slate-400/35 dark:stroke-slate-600/40" strokeDasharray="3 4" strokeWidth="1">
              <line x1={SINGAPORE_REGIONS.north.mapX} y1={SINGAPORE_REGIONS.north.mapY} x2={SINGAPORE_REGIONS.central.mapX} y2={SINGAPORE_REGIONS.central.mapY} />
              <line x1={SINGAPORE_REGIONS.west.mapX} y1={SINGAPORE_REGIONS.west.mapY} x2={SINGAPORE_REGIONS.central.mapX} y2={SINGAPORE_REGIONS.central.mapY} />
              <line x1={SINGAPORE_REGIONS.east.mapX} y1={SINGAPORE_REGIONS.east.mapY} x2={SINGAPORE_REGIONS.central.mapX} y2={SINGAPORE_REGIONS.central.mapY} />
              <line x1={SINGAPORE_REGIONS.south.mapX} y1={SINGAPORE_REGIONS.south.mapY} x2={SINGAPORE_REGIONS.central.mapX} y2={SINGAPORE_REGIONS.central.mapY} />
            </g>

            {/* Compass & Wind Drift Indicator (Bottom-left) */}
            <g transform="translate(76, 434)" className="pointer-events-none">
              <circle
                cx="0"
                cy="0"
                r="28"
                className="fill-white/90 stroke-slate-300 dark:fill-slate-900/90 dark:stroke-slate-700"
                strokeWidth="1.25"
              />
              <text x="0" y="-17" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono font-semibold">N</text>
              <g transform={`rotate(${meteorology.windDirectionDeg})`}>
                <line x1="0" y1="12" x2="0" y2="-11" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
                <polygon points="0,-14 -4,-6 4,-6" fill="#0284C7" />
              </g>
              <text x="40" y="-2" className="fill-slate-700 text-[11px] font-mono font-semibold dark:fill-slate-300">
                Wind {meteorology.windCompass}
              </text>
              <text x="40" y="13" className="fill-slate-500 text-[10px] font-mono dark:fill-slate-400">
                {meteorology.windSpeedKmh} km/h drift
              </text>
            </g>

            {/* Interactive Station Beacons */}
            {REGION_ORDER.map((id) => {
              const meta = SINGAPORE_REGIONS[id];
              const reading = regions[id];
              const { value, bandLabel, hex } = getMetricValueAndColor(reading, mapMetric);
              const isSelected = selectedRegion === id;

              return (
                <g
                  key={id}
                  transform={`translate(${meta.mapX}, ${meta.mapY})`}
                  onClick={() => onSelectRegion(id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectRegion(id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${meta.name} Singapore: ${metricInfo.short} is ${value} (${bandLabel})`}
                  aria-pressed={isSelected}
                  className="cursor-pointer outline-none group"
                >
                  {/* Selection Outer Halo */}
                  {isSelected && (
                    <circle
                      cx="0"
                      cy="0"
                      r="44"
                      fill="none"
                      stroke={hex}
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                  )}

                  {/* Station Card Anchor */}
                  <rect
                    x="-48"
                    y="-32"
                    width="96"
                    height="64"
                    rx="10"
                    className={`transition-all duration-150 ${
                      isSelected
                        ? 'fill-white stroke-slate-900 dark:fill-slate-900 dark:stroke-slate-100'
                        : 'fill-white/95 stroke-slate-300 group-hover:stroke-slate-500 dark:fill-slate-900/95 dark:stroke-slate-700 dark:group-hover:stroke-slate-500'
                    }`}
                    strokeWidth={isSelected ? '2' : '1.25'}
                  />

                  {/* Top Color Band Indicator Bar inside station node */}
                  <rect x="-48" y="-32" width="96" height="5" rx="2" fill={hex} />

                  {/* Region Label */}
                  <text
                    x="0"
                    y="-12"
                    textAnchor="middle"
                    className="fill-slate-600 text-[11px] font-semibold tracking-wide dark:fill-slate-300"
                  >
                    {meta.name}
                  </text>

                  {/* Numeric Value */}
                  <text
                    x="0"
                    y="12"
                    textAnchor="middle"
                    className="fill-slate-900 font-mono text-[22px] font-bold dark:fill-slate-50"
                  >
                    {value}
                  </text>

                  {/* Band Status Text (explicit text, never color-only) */}
                  <text
                    x="0"
                    y="25"
                    textAnchor="middle"
                    fill={hex}
                    className="text-[10px] font-semibold"
                  >
                    {bandLabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Official NEA PSI Scale Legend */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-3 text-xs dark:border-slate-800">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>NEA PSI Descriptors:</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" aria-hidden="true" />
              0–50 Good
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-xs bg-sky-600" aria-hidden="true" />
              51–100 Moderate
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-xs bg-amber-600" aria-hidden="true" />
              101–200 Unhealthy
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-xs bg-orange-600" aria-hidden="true" />
              201–300 Very Unhealthy
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-xs bg-rose-600" aria-hidden="true" />
              301+ Hazardous
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
