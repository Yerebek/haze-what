import { ArrowUpDown, Download, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { REGION_ORDER, SINGAPORE_REGIONS } from '../services/psiService';
import { getPsiBand, RegionId, RegionReadings } from '../types/psi';

interface RegionalTableProps {
  regions: Record<RegionId, RegionReadings>;
  national: RegionReadings;
  selectedRegion: RegionId;
  onSelectRegion: (region: RegionId) => void;
  updatedAt: string;
}

type SortKey = 'name' | 'psi_24h' | 'pm25_1h' | 'pm25_24h' | 'pm10_24h' | 'o3_sub' | 'so2_sub';

export function RegionalTable({
  regions,
  national,
  selectedRegion,
  onSelectRegion,
  updatedAt,
}: RegionalTableProps) {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('psi_24h');
  const [sortDesc, setSortDesc] = useState<boolean>(true);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDesc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortDesc(key !== 'name');
    }
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = REGION_ORDER.map((id) => ({
      id,
      meta: SINGAPORE_REGIONS[id],
      reading: regions[id],
    })).filter((row) => {
      if (!q) return true;
      return (
        row.meta.name.toLowerCase().includes(q) ||
        row.meta.towns.some((t) => t.toLowerCase().includes(q))
      );
    });

    list.sort((a, b) => {
      if (sortKey === 'name') {
        const cmp = a.meta.name.localeCompare(b.meta.name);
        return sortDesc ? -cmp : cmp;
      }
      const diff = a.reading[sortKey] - b.reading[sortKey];
      return sortDesc ? -diff : diff;
    });

    return list;
  }, [regions, query, sortKey, sortDesc]);

  const handleExportCsv = () => {
    const header = [
      'Region',
      'Status',
      '24h_PSI',
      '1h_PM25_ugm3',
      '24h_PM25_ugm3',
      '24h_PM10_ugm3',
      'O3_SubIndex',
      'SO2_SubIndex',
      'CO_SubIndex',
      'NO2_1h_ugm3',
      'Dominant_Pollutant',
      'Timestamp_ISO',
    ].join(',');

    const dataLines = REGION_ORDER.map((id) => {
      const r = regions[id];
      const band = getPsiBand(r.psi_24h).band;
      return [
        SINGAPORE_REGIONS[id].name,
        band,
        r.psi_24h,
        r.pm25_1h,
        r.pm25_24h,
        r.pm10_24h,
        r.o3_sub,
        r.so2_sub,
        r.co_sub,
        r.no2_1h,
        r.dominantPollutant,
        updatedAt,
      ].join(',');
    });

    const natLine = [
      'National',
      getPsiBand(national.psi_24h).band,
      national.psi_24h,
      national.pm25_1h,
      national.pm25_24h,
      national.pm10_24h,
      national.o3_sub,
      national.so2_sub,
      national.co_sub,
      national.no2_1h,
      national.dominantPollutant,
      updatedAt,
    ].join(',');

    const csv = [header, ...dataLines, natLine].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `singapore-psi-${updatedAt.slice(0, 16).replace(/[:T]/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-labelledby="table-heading"
      className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div>
          <h2
            id="table-heading"
            className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            Regional Sub-Index Comparison
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Filter by Singapore town (e.g. Tampines, Jurong, Woodlands) or sort by pollutant
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Town / Region Filter Input */}
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search town or region..."
              aria-label="Filter by Singapore town or region"
              className="min-h-[38px] w-56 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-sky-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
              <th className="py-2.5 pl-5 pr-3 font-medium">
                <button
                  type="button"
                  onClick={() => handleSort('name')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer dark:hover:text-slate-200"
                >
                  <span>Region &amp; Towns</span>
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th className="px-3 py-2.5 font-medium">Band</th>
              <th className="px-3 py-2.5 text-right font-medium">
                <button
                  type="button"
                  onClick={() => handleSort('psi_24h')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer dark:hover:text-slate-200"
                >
                  <span>24h PSI</span>
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right font-medium">
                <button
                  type="button"
                  onClick={() => handleSort('pm25_1h')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer dark:hover:text-slate-200"
                >
                  <span>1h PM2.5</span>
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right font-medium">
                <button
                  type="button"
                  onClick={() => handleSort('pm25_24h')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer dark:hover:text-slate-200"
                >
                  <span>24h PM2.5</span>
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right font-medium">
                <button
                  type="button"
                  onClick={() => handleSort('pm10_24h')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer dark:hover:text-slate-200"
                >
                  <span>24h PM10</span>
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right font-medium">
                <button
                  type="button"
                  onClick={() => handleSort('o3_sub')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer dark:hover:text-slate-200"
                >
                  <span>O₃</span>
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th className="px-3 py-2.5 text-right font-medium">
                <button
                  type="button"
                  onClick={() => handleSort('so2_sub')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer dark:hover:text-slate-200"
                >
                  <span>SO₂</span>
                  <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </th>
              <th className="py-2.5 pl-3 pr-5 text-right font-medium">NO₂ 1h</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-5 py-8 text-center text-slate-500 dark:text-slate-400">
                  No Singapore planning areas match &ldquo;{query}&rdquo;.{' '}
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="font-medium text-sky-600 underline underline-offset-2 cursor-pointer dark:text-sky-400"
                  >
                    Reset filter
                  </button>
                </td>
              </tr>
            ) : (
              rows.map(({ id, meta, reading }) => {
                const band = getPsiBand(reading.psi_24h);
                const isSelected = id === selectedRegion;
                return (
                  <tr
                    key={id}
                    onClick={() => onSelectRegion(id)}
                    className={`h-11 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-sky-50/70 dark:bg-sky-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="py-2.5 pl-5 pr-3">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {meta.name}
                      </div>
                      <div className="max-w-[260px] truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {meta.towns.join(', ')}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className={`font-mono font-semibold ${band.textClass}`}>
                        {band.glyph} {band.band}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-sm font-bold text-slate-900 dark:text-slate-50">
                      {reading.psi_24h}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-slate-700 dark:text-slate-300">
                      {reading.pm25_1h}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-slate-700 dark:text-slate-300">
                      {reading.pm25_24h}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-slate-700 dark:text-slate-300">
                      {reading.pm10_24h}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-slate-700 dark:text-slate-300">
                      {reading.o3_sub}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-slate-700 dark:text-slate-300">
                      {reading.so2_sub}
                    </td>
                    <td className="py-2.5 pl-3 pr-5 text-right font-mono text-slate-700 dark:text-slate-300">
                      {reading.no2_1h}
                    </td>
                  </tr>
                );
              })
            )}

            {/* National Summary Baseline Row */}
            {!query && (
              <tr className="h-11 border-t border-slate-200 bg-slate-50/70 font-medium dark:border-slate-700 dark:bg-slate-950/50">
                <td className="py-2.5 pl-5 pr-3 text-slate-700 dark:text-slate-300">
                  National Mean
                </td>
                <td className="px-3 py-2.5 whitespace-nowrap">
                  <span className={`font-mono font-semibold ${getPsiBand(national.psi_24h).textClass}`}>
                    {getPsiBand(national.psi_24h).glyph} {getPsiBand(national.psi_24h).band}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-900 dark:text-slate-50">
                  {national.psi_24h}
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-slate-700 dark:text-slate-300">
                  {national.pm25_1h}
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-slate-700 dark:text-slate-300">
                  {national.pm25_24h}
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-slate-700 dark:text-slate-300">
                  {national.pm10_24h}
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-slate-700 dark:text-slate-300">
                  {national.o3_sub}
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-slate-700 dark:text-slate-300">
                  {national.so2_sub}
                </td>
                <td className="py-2.5 pl-3 pr-5 text-right font-mono text-slate-700 dark:text-slate-300">
                  {national.no2_1h}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
