import { MapPin } from 'lucide-react';
import { REGION_ORDER, SINGAPORE_REGIONS } from '../services/psiService';
import { getPm25Band, getPsiBand, RegionId, RegionReadings } from '../types/psi';

interface RegionInspectorProps {
  regions: Record<RegionId, RegionReadings>;
  selectedRegion: RegionId;
  onSelectRegion: (region: RegionId) => void;
}

export function RegionInspector({
  regions,
  selectedRegion,
  onSelectRegion,
}: RegionInspectorProps) {
  const meta = SINGAPORE_REGIONS[selectedRegion];
  const reading = regions[selectedRegion];
  const psiBand = getPsiBand(reading.psi_24h);
  const pmBand = getPm25Band(reading.pm25_1h);

  const subIndices = [
    { label: '24-hr PM2.5', value: reading.pm25_24h, unit: 'µg/m³' },
    { label: '24-hr PM10', value: reading.pm10_24h, unit: 'µg/m³' },
    { label: '8-hr Ozone (O₃)', value: reading.o3_sub, unit: 'sub-idx' },
    { label: '24-hr SO₂', value: reading.so2_sub, unit: 'sub-idx' },
    { label: '8-hr CO', value: reading.co_sub, unit: 'sub-idx' },
    { label: '1-hr NO₂ Max', value: reading.no2_1h, unit: 'µg/m³' },
  ];

  return (
    <aside
      aria-label="Selected region pollutant details"
      className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div>
        {/* Quick Region Switcher Tabs */}
        <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div
            role="tablist"
            aria-label="Singapore regions"
            className="grid grid-cols-5 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80"
          >
            {REGION_ORDER.map((id) => {
              const active = id === selectedRegion;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectRegion(id)}
                  className={`min-h-[34px] rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-50'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {SINGAPORE_REGIONS[id].name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Region Header & Primary Reading */}
        <div className="border-b border-slate-200 px-5 py-5 dark:border-slate-800">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                {meta.name} Singapore
              </h2>
              <p className="mt-1 flex items-center gap-1.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {meta.latitude.toFixed(4)}° N, {meta.longitude.toFixed(4)}° E
                </span>
              </p>
            </div>
            <span className={`font-mono text-xs font-semibold ${psiBand.textClass}`}>
              {psiBand.glyph} {psiBand.band}
            </span>
          </div>

          {/* Primary PSI & 1h PM2.5 Split Readout */}
          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 dark:border-slate-800/80">
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                24-hr PSI
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {reading.psi_24h}
                </span>
                <span className={`text-xs font-semibold ${psiBand.textClass}`}>
                  {psiBand.rangeLabel}
                </span>
              </div>
            </div>

            <div className="border-l border-slate-100 pl-4 dark:border-slate-800/80">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                1-hr PM2.5
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {reading.pm25_1h}
                </span>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  µg/m³
                </span>
              </div>
              <div className={`mt-0.5 text-[11px] font-medium ${pmBand.textClass}`}>
                {pmBand.band} ({pmBand.rangeLabel})
              </div>
            </div>
          </div>
        </div>

        {/* Pollutant Sub-Index Breakdown */}
        <div className="px-5 py-4">
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Pollutant Sub-Indices
            </span>
            <span className="font-mono text-slate-500 dark:text-slate-400">
              Driver: {reading.dominantPollutant}
            </span>
          </div>

          <dl className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {subIndices.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between py-2.5 text-xs"
              >
                <dt className="text-slate-600 dark:text-slate-400">{item.label}</dt>
                <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {item.value}{' '}
                  <span className="font-normal text-slate-400 dark:text-slate-500">
                    {item.unit}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Planning Areas / Towns Footer */}
      <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-3.5 rounded-b-xl dark:border-slate-800 dark:bg-slate-950/50">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Planning Areas Covered
        </div>
        <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          {meta.towns.join(' · ')}
        </p>
      </div>
    </aside>
  );
}
