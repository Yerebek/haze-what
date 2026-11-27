import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { getNeaHealthAdvisory, SINGAPORE_REGIONS } from '../services/psiService';
import { getPsiBand, RegionId, RegionReadings } from '../types/psi';

interface HealthAdvisoryPanelProps {
  selectedRegion: RegionId;
  reading: RegionReadings;
}

export function HealthAdvisoryPanel({
  selectedRegion,
  reading,
}: HealthAdvisoryPanelProps) {
  const band = getPsiBand(reading.psi_24h);
  const advisory = getNeaHealthAdvisory(band.band, reading.pm25_1h);
  const regionName = SINGAPORE_REGIONS[selectedRegion].name;
  const isElevated = reading.psi_24h > 100 || reading.pm25_1h > 55;

  return (
    <section
      id="advisory"
      aria-labelledby="advisory-heading"
      className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          {isElevated ? (
            <ShieldAlert className={`h-5 w-5 ${band.textClass}`} aria-hidden="true" />
          ) : (
            <ShieldCheck className={`h-5 w-5 ${band.textClass}`} aria-hidden="true" />
          )}
          <div>
            <h2
              id="advisory-heading"
              className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Health &amp; Outdoor Activity Advisory · {regionName} Singapore
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Aligned with Singapore NEA 24-hr PSI &amp; 1-hr PM2.5 planning guidelines
            </p>
          </div>
        </div>

        <div className="font-mono text-xs font-semibold">
          <span className={band.textClass}>
            {band.glyph} {band.band} (PSI {reading.psi_24h})
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-slate-200 md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-slate-800">
        <div className="p-5">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            General Public
          </div>
          <h3 className="mt-1.5 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            {advisory.headline}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {advisory.generalPublic}
          </p>
        </div>

        <div className="p-5">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Vulnerable &amp; Sensitive Groups
          </div>
          <h3 className="mt-1.5 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Elderly, Children &amp; Chronic Conditions
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {advisory.vulnerableGroups}
          </p>
        </div>

        <div className="p-5">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Recommended Precautions
          </div>
          <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {advisory.actionItems.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
