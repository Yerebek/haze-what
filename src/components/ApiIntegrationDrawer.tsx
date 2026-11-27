import { Activity, X } from 'lucide-react';
import { useState } from 'react';
import { checkApiHealth } from '../services/psiService';
import { PsiSnapshot } from '../types/psi';

interface ApiIntegrationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  snapshot: PsiSnapshot;
}

export function ApiIntegrationDrawer({
  isOpen,
  onClose,
  snapshot,
}: ApiIntegrationDrawerProps) {
  const [healthStatus, setHealthStatus] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  if (!isOpen) return null;

  const handleCheckHealth = async () => {
    setChecking(true);
    setHealthStatus(null);
    try {
      const res = await checkApiHealth();
      setHealthStatus(`OK (${res.status}) · ${res.timestamp}`);
    } catch (err) {
      setHealthStatus(err instanceof Error ? err.message : 'Health check failed');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-dialog-title"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2
              id="api-dialog-title"
              className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Serverless API Endpoints (/api)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Live connection routes stored at project root in /api/health.ts and /api/psi.ts.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close API status dialog"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
              <div className="font-medium text-slate-500 dark:text-slate-400">
                PSI Data Route
              </div>
              <div className="mt-1 font-mono font-semibold text-slate-900 dark:text-slate-100">
                GET /api/psi
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Pulls latest + 24h hourly readings from data.gov.sg
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
              <div className="font-medium text-slate-500 dark:text-slate-400">
                Health Check Route
              </div>
              <div className="mt-1 font-mono font-semibold text-slate-900 dark:text-slate-100">
                GET /api/health
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Verifies serverless handler readiness
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
            <div className="font-medium text-slate-500 dark:text-slate-400">
              Upstream Endpoint
            </div>
            <div className="mt-1 break-all font-mono text-slate-900 dark:text-slate-100">
              {snapshot.apiEndpoint}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleCheckHealth}
              disabled={checking}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
            >
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{checking ? 'Checking...' : 'Ping /api/health'}</span>
            </button>

            {healthStatus && (
              <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
                {healthStatus}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
