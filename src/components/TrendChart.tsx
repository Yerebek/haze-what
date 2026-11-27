import { useMemo, useState } from 'react';
import { REGION_ORDER, SINGAPORE_REGIONS } from '../services/psiService';
import { HourlyPoint, RegionId } from '../types/psi';

interface TrendChartProps {
  hourlyTrend: HourlyPoint[];
  selectedRegion: RegionId;
  onSelectRegion: (region: RegionId) => void;
}

type ChartMetric = 'psi_24h' | 'pm25_1h';

const SERIES_COLORS: Record<RegionId | 'national', { stroke: string; label: string }> = {
  north: { stroke: '#0284C7', label: 'North' },
  central: { stroke: '#0F172A', label: 'Central' },
  east: { stroke: '#16A34A', label: 'East' },
  west: { stroke: '#D97706', label: 'West' },
  south: { stroke: '#7C3AED', label: 'South' },
  national: { stroke: '#64748B', label: 'National Avg' },
};

export function TrendChart({
  hourlyTrend,
  selectedRegion,
  onSelectRegion,
}: TrendChartProps) {
  const [metric, setMetric] = useState<ChartMetric>('psi_24h');
  const [showAllRegions, setShowAllRegions] = useState<boolean>(true);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 820;
  const height = 270;
  const pad = { top: 18, right: 24, bottom: 32, left: 44 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const { yMax, yTicks, activeThresholds } = useMemo(() => {
    let maxVal = 0;
    for (const pt of hourlyTrend) {
      for (const id of [...REGION_ORDER, 'national' as const]) {
        const val = pt.regions[id][metric];
        if (val > maxVal) maxVal = val;
      }
    }
    const ceiling = Math.max(metric === 'psi_24h' ? 110 : 65, Math.ceil((maxVal + 15) / 25) * 25);
    const step = ceiling <= 125 ? 25 : 50;
    const ticks: number[] = [];
    for (let v = 0; v <= ceiling; v += step) {
      ticks.push(v);
    }

    const thresholds =
      metric === 'psi_24h'
        ? [
            { value: 50, label: 'Good (50)', color: '#16A34A' },
            { value: 100, label: 'Moderate (100)', color: '#0284C7' },
            { value: 200, label: 'Unhealthy (200)', color: '#D97706' },
          ].filter((t) => t.value <= ceiling)
        : [
            { value: 55, label: 'Elevated (55 µg/m³)', color: '#D97706' },
            { value: 150, label: 'High (150 µg/m³)', color: '#EA580C' },
          ].filter((t) => t.value <= ceiling);

    return { yMax: ceiling, yTicks: ticks, activeThresholds: thresholds };
  }, [hourlyTrend, metric]);

  const xPos = (idx: number) =>
    pad.left + (idx / Math.max(1, hourlyTrend.length - 1)) * plotW;

  const yPos = (val: number) =>
    pad.top + plotH - (Math.min(val, yMax) / yMax) * plotH;

  const buildPath = (seriesKey: RegionId | 'national') => {
    return hourlyTrend
      .map((pt, idx) => {
        const x = xPos(idx).toFixed(1);
        const y = yPos(pt.regions[seriesKey][metric]).toFixed(1);
        return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  };

  const activeHoverIdx = hoverIdx ?? hourlyTrend.length - 1;
  const activePoint = hourlyTrend[activeHoverIdx];

  const visibleSeries: Array<RegionId | 'national'> = showAllRegions
    ? [...REGION_ORDER, 'national']
    : [selectedRegion, 'national'];

  return (
    <section
      id="trends"
      aria-labelledby="trends-heading"
      className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div>
          <h2
            id="trends-heading"
            className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            24-Hour Regional Trend
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Hourly progression across Singapore sectors · Hover chart to inspect exact SGT timestamps
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Focus Toggle */}
          <button
            type="button"
            onClick={() => setShowAllRegions((prev) => !prev)}
            className="min-h-[34px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {showAllRegions
              ? `Focus ${SINGAPORE_REGIONS[selectedRegion].name} Only`
              : 'Show All 5 Regions'}
          </button>

          {/* Metric Segmented Control */}
          <div
            role="group"
            aria-label="Trend metric"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80"
          >
            <button
              type="button"
              onClick={() => setMetric('psi_24h')}
              className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                metric === 'psi_24h'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              24h PSI
            </button>
            <button
              type="button"
              onClick={() => setMetric('pm25_1h')}
              className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                metric === 'pm25_1h'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              1h PM2.5 (µg/m³)
            </button>
          </div>
        </div>
      </div>

      {/* Live Crosshair Readout Strip */}
      {activePoint && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-2.5 text-xs dark:border-slate-800/70 dark:bg-slate-950/40">
          <div className="font-mono font-semibold text-slate-700 dark:text-slate-300">
            {activePoint.hourLabel} SGT
            {hoverIdx === null ? ' (Latest)' : ''}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono">
            {REGION_ORDER.map((id) => {
              const isSelected = id === selectedRegion;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectRegion(id)}
                  className={`inline-flex items-center gap-1.5 cursor-pointer transition-opacity ${
                    isSelected ? 'font-bold text-slate-900 dark:text-white' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: id === 'central' ? '#6366F1' : SERIES_COLORS[id].stroke }}
                    aria-hidden="true"
                  />
                  <span>{SINGAPORE_REGIONS[id].name}:</span>
                  <span>{activePoint.regions[id][metric]}</span>
                </button>
              );
            })}
            <span className="text-slate-500 dark:text-slate-400">
              Nat Avg: <strong className="text-slate-800 dark:text-slate-200">{activePoint.regions.national[metric]}</strong>
            </span>
          </div>
        </div>
      )}

      {/* SVG Line Chart */}
      <div className="px-4 py-4 sm:px-5">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full cursor-crosshair select-none"
          role="img"
          aria-label="24-hour regional PSI and PM2.5 line chart"
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Y-Axis Gridlines */}
          {yTicks.map((tick) => {
            const y = yPos(tick);
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* NEA Threshold Reference Lines */}
          {activeThresholds.map((th) => {
            const y = yPos(th.value);
            return (
              <g key={th.value}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke={th.color}
                  strokeOpacity="0.45"
                  strokeDasharray="4 4"
                  strokeWidth="1.25"
                />
                <text
                  x={width - pad.right}
                  y={y - 5}
                  textAnchor="end"
                  fill={th.color}
                  className="font-mono text-[10px] font-medium"
                >
                  {th.label}
                </text>
              </g>
            );
          })}

          {/* X-Axis Hour Labels */}
          {hourlyTrend.map((pt, idx) => {
            if (idx % 3 !== 0 && idx !== hourlyTrend.length - 1) return null;
            return (
              <text
                key={pt.isoTimestamp}
                x={xPos(idx)}
                y={height - 8}
                textAnchor="middle"
                className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
              >
                {pt.hourLabel}
              </text>
            );
          })}

          {/* Data Paths */}
          {visibleSeries.map((key) => {
            const isNational = key === 'national';
            const isSelected = key === selectedRegion;
            const strokeColor =
              key === 'central' ? '#6366F1' : SERIES_COLORS[key].stroke;

            return (
              <path
                key={key}
                d={buildPath(key)}
                fill="none"
                stroke={strokeColor}
                strokeWidth={isSelected ? 2.75 : isNational ? 1.5 : 1.75}
                strokeDasharray={isNational ? '4 3' : undefined}
                strokeOpacity={isSelected || !showAllRegions ? 1 : 0.65}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}

          {/* Hover Vertical Crosshair Line & Dots */}
          {activePoint && (
            <g className="pointer-events-none">
              <line
                x1={xPos(activeHoverIdx)}
                y1={pad.top}
                x2={xPos(activeHoverIdx)}
                y2={pad.top + plotH}
                className="stroke-slate-400 dark:stroke-slate-600"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              {visibleSeries.map((key) => {
                const strokeColor =
                  key === 'central' ? '#6366F1' : SERIES_COLORS[key].stroke;
                const val = activePoint.regions[key][metric];
                return (
                  <circle
                    key={`dot-${key}`}
                    cx={xPos(activeHoverIdx)}
                    cy={yPos(val)}
                    r={key === selectedRegion ? 4.5 : 3}
                    fill={strokeColor}
                    className="stroke-white dark:stroke-slate-900"
                    strokeWidth="1.5"
                  />
                );
              })}
            </g>
          )}

          {/* Invisible Column Hit Areas for Responsive Hover Scrubbing */}
          {hourlyTrend.map((pt, idx) => {
            const colW = plotW / Math.max(1, hourlyTrend.length - 1);
            return (
              <rect
                key={`hit-${pt.isoTimestamp}`}
                x={xPos(idx) - colW / 2}
                y={pad.top}
                width={colW}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(idx)}
              />
            );
          })}
        </svg>
      </div>
    </section>
  );
}
