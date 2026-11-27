import { AlertTriangle, Code2, Moon, Sun } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiIntegrationDrawer } from './components/ApiIntegrationDrawer';
import { HealthAdvisoryPanel } from './components/HealthAdvisoryPanel';
import { RegionInspector } from './components/RegionInspector';
import { RegionalTable } from './components/RegionalTable';
import { MapMetric, SingaporeMap } from './components/SingaporeMap';
import { TopBar } from './components/TopBar';
import { TrendChart } from './components/TrendChart';
import {
  fetchPsiSnapshot,
  formatSgtTime,
  REGION_ORDER,
  SCENARIO_META,
  SINGAPORE_REGIONS,
} from './services/psiService';
import {
  getPm25Band,
  getPsiBand,
  PsiSnapshot,
  RegionId,
  ScenarioId,
} from './types/psi';

export default function App() {
  const [scenario, setScenario] = useState<ScenarioId>('live');
  const [snapshot, setSnapshot] = useState<PsiSnapshot | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<RegionId>('central');
  const [mapMetric, setMapMetric] = useState<MapMetric>('psi_24h');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isApiModalOpen, setIsApiModalOpen] = useState<boolean>(false);
  const [isDark, setIsDark] = useState<boolean>(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const loadSnapshot = useCallback(
    async (targetScenario: ScenarioId, forceRefresh: boolean) => {
      setIsRefreshing(true);
      setErrorMessage(null);
      try {
        const data = await fetchPsiSnapshot(targetScenario, forceRefresh);
        setSnapshot(data);
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Failed to load Singapore PSI readings.'
        );
      } finally {
        setIsRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadSnapshot(scenario, false);
  }, [scenario, loadSnapshot]);

  const handleScenarioChange = (next: ScenarioId) => {
    setScenario(next);
  };

  const handleRefresh = () => {
    void loadSnapshot(scenario, true);
  };

  const nationalSummary = useMemo(() => {
    if (!snapshot) return null;
    const psiValues = REGION_ORDER.map((id) => snapshot.regions[id].psi_24h);
    const pm10Values = REGION_ORDER.map((id) => snapshot.regions[id].pm10_24h);
    const minPsi = Math.min(...psiValues);
    const maxPsi = Math.max(...psiValues);
    const minPm10 = Math.min(...pm10Values);
    const maxPm10 = Math.max(...pm10Values);

    let peakRegion: RegionId = 'central';
    let peakPsi = -1;
    for (const id of REGION_ORDER) {
      if (snapshot.regions[id].psi_24h > peakPsi) {
        peakPsi = snapshot.regions[id].psi_24h;
        peakRegion = id;
      }
    }

    return {
      minPsi,
      maxPsi,
      minPm10,
      maxPm10,
      peakRegion,
      peakPsi,
      maxBand: getPsiBand(maxPsi),
    };
  }, [snapshot]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <TopBar onRefresh={handleRefresh} isRefreshing={isRefreshing} />

      <main className="mx-auto max-w-[1380px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Overview Title & Workspace Controls Toolbar */}
        <section
          id="overview"
          aria-labelledby="page-title"
          className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between dark:border-slate-800"
        >
          <div>
            <h1
              id="page-title"
              className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50"
              style={{ textWrap: 'balance' }}
            >
              Singapore Haze &amp; PSI Air Quality Monitor
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>5 NEA Monitoring Regions</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">
                {snapshot ? `Updated ${formatSgtTime(snapshot.updatedAt)}` : 'Fetching SGT readings...'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {snapshot?.sourceMode === 'live_api'
                  ? 'Live data.gov.sg Feed'
                  : 'Simulated Scenario Preview'}
              </span>
            </div>
          </div>

          {/* Workspace Toolbar: Live / Scenario Simulator + API Status + Theme Switch */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Data source and scenario simulator"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-900 dark:border dark:border-slate-800"
            >
              {(['live', 'clear', 'moderate', 'haze_surge'] as ScenarioId[]).map((id) => {
                const active = scenario === id;
                const shortLabel =
                  id === 'live'
                    ? 'Live (data.gov.sg)'
                    : id === 'clear'
                    ? 'Sim: Good'
                    : id === 'moderate'
                    ? 'Sim: Moderate'
                    : 'Sim: Unhealthy';
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleScenarioChange(id)}
                    className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsApiModalOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>API Routes</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {isDark ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </section>

        {/* Upstream Error Banner (with Retry & Simulated Fallback) */}
        {errorMessage && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-xs text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
          >
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRefresh}
                className="rounded-md bg-rose-700 px-3 py-1.5 font-medium text-white hover:bg-rose-800 cursor-pointer"
              >
                Retry Live Feed
              </button>
              <button
                type="button"
                onClick={() => handleScenarioChange('moderate')}
                className="rounded-md border border-rose-300 bg-white px-3 py-1.5 font-medium text-rose-800 hover:bg-rose-50 cursor-pointer dark:border-rose-800 dark:bg-slate-900 dark:text-rose-200"
              >
                Load Simulated Preview
              </button>
            </div>
          </div>
        )}

        {/* Loading Skeleton State or Populated Workspace */}
        {!snapshot || !nationalSummary ? (
          <div className="space-y-6" aria-busy="true" aria-label="Loading Singapore PSI data">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="h-[520px] animate-pulse rounded-xl border border-slate-200 bg-white lg:col-span-8 dark:border-slate-800 dark:bg-slate-900" />
              <div className="h-[520px] animate-pulse rounded-xl border border-slate-200 bg-white lg:col-span-4 dark:border-slate-800 dark:bg-slate-900" />
            </div>
          </div>
        ) : (
          <>
            {/* 4-Column Full-Width KPI Strip */}
            <section
              aria-label="National air quality summary"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {/* KPI 1: National 24h PSI Range */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Singapore 24-hr PSI Range
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                    {nationalSummary.minPsi === nationalSummary.maxPsi
                      ? nationalSummary.maxPsi
                      : `${nationalSummary.minPsi}–${nationalSummary.maxPsi}`}
                  </span>
                  <span className={`font-mono text-xs font-semibold ${nationalSummary.maxBand.textClass}`}>
                    {nationalSummary.maxBand.glyph} {nationalSummary.maxBand.band}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {SCENARIO_META[snapshot.scenario].summary}
                </p>
              </div>

              {/* KPI 2: Selected Region 24-hr PM2.5 */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {SINGAPORE_REGIONS[selectedRegion].name} 24-hr PM2.5
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                      {snapshot.regions[selectedRegion].pm25_24h}
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      µg/m³
                    </span>
                  </div>
                  <span
                    className={`font-mono text-xs font-semibold ${
                      getPm25Band(snapshot.regions[selectedRegion].pm25_24h).textClass
                    }`}
                  >
                    {getPm25Band(snapshot.regions[selectedRegion].pm25_24h).band}
                  </span>
                </div>
                <p className="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                  PM2.5 Sub-Index: {snapshot.regions[selectedRegion].pm25_sub}
                </p>
              </div>

              {/* KPI 3: Simulated Wind OR Live National Mean & PM10 Range */}
              {snapshot.meteorology ? (
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Wind Vector &amp; Visibility
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <span className="font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                      {snapshot.meteorology.windCompass} {snapshot.meteorology.windSpeedKmh}
                      <span className="ml-1 text-xs font-normal text-slate-500 dark:text-slate-400">
                        km/h
                      </span>
                    </span>
                    <span className="font-mono text-xs font-medium text-slate-700 dark:text-slate-300">
                      Vis {snapshot.meteorology.visibilityKm.toFixed(1)} km
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                    {snapshot.meteorology.temperatureC.toFixed(1)}°C · RH {snapshot.meteorology.humidityPct}%
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    National Mean PSI &amp; PM10
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <span className="font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                      {snapshot.national.psi_24h}
                      <span className="ml-1.5 text-xs font-normal text-slate-500 dark:text-slate-400">
                        avg PSI
                      </span>
                    </span>
                    <span className="font-mono text-xs font-medium text-slate-700 dark:text-slate-300">
                      PM10 {nationalSummary.minPm10}–{nationalSummary.maxPm10}
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                    24-hr PM10 mean: {snapshot.national.pm10_24h} µg/m³
                  </p>
                </div>
              )}

              {/* KPI 4: Peak Sector & Pollutant Driver */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Highest Reading Sector
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                    {SINGAPORE_REGIONS[nationalSummary.peakRegion].name}
                  </span>
                  <span className="font-mono text-xl font-bold text-slate-900 dark:text-slate-50">
                    PSI {nationalSummary.peakPsi}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Primary pollutant driver:{' '}
                  <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
                    {snapshot.regions[nationalSummary.peakRegion].dominantPollutant}
                  </span>
                </p>
              </div>
            </section>

            {/* Primary Focal Split: Interactive Singapore Map + Selected Region Inspector */}
            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <SingaporeMap
                  regions={snapshot.regions}
                  selectedRegion={selectedRegion}
                  onSelectRegion={setSelectedRegion}
                  mapMetric={mapMetric}
                  onChangeMetric={setMapMetric}
                  meteorology={snapshot.meteorology}
                  sourceMode={snapshot.sourceMode}
                />
              </div>

              <div className="lg:col-span-4">
                <RegionInspector
                  regions={snapshot.regions}
                  selectedRegion={selectedRegion}
                  onSelectRegion={setSelectedRegion}
                />
              </div>
            </div>

            {/* 24-Hour Regional Trend Chart */}
            <TrendChart
              hourlyTrend={snapshot.hourlyTrend}
              selectedRegion={selectedRegion}
              onSelectRegion={setSelectedRegion}
            />

            {/* Full Regional Sub-Index Comparison Table */}
            <RegionalTable
              regions={snapshot.regions}
              national={snapshot.national}
              selectedRegion={selectedRegion}
              onSelectRegion={setSelectedRegion}
              updatedAt={snapshot.updatedAt}
            />

            {/* Dynamic NEA-Aligned Health & Activity Advisory */}
            <HealthAdvisoryPanel
              selectedRegion={selectedRegion}
              reading={snapshot.regions[selectedRegion]}
            />
          </>
        )}

        {/* Quiet Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 pb-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <div>
            SG HazeWatch · Live data via data.gov.sg (/api/psi)
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsApiModalOpen(true)}
              className="hover:text-slate-900 hover:underline underline-offset-4 cursor-pointer dark:hover:text-slate-200"
            >
              Inspect /api/health &amp; /api/psi
            </button>
          </div>
        </footer>
      </main>

      {snapshot && (
        <ApiIntegrationDrawer
          isOpen={isApiModalOpen}
          onClose={() => setIsApiModalOpen(false)}
          snapshot={snapshot}
        />
      )}
    </div>
  );
}
