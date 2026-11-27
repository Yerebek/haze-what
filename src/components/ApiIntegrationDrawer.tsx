import { Check, Copy, X } from 'lucide-react';
import { useState } from 'react';
import { PsiSnapshot } from '../types/psi';

interface ApiIntegrationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  snapshot: PsiSnapshot;
}

const ADAPTER_SNIPPET = `// src/services/psiService.ts — Replace preview mock with live NEA / data.gov.sg fetch
export async function fetchLiveSingaporePsi() {
  const res = await fetch('https://api-open.data.gov.sg/v2/real-time/api/psi', {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(\`PSI API error: \${res.status}\`);
  const payload = await res.json();
  const latest = payload.data.items[0];
  return {
    updatedAt: latest.update_timestamp,
    psi24h: latest.readings.psi_twenty_four_hourly,
    pm25_1h: latest.readings.pm25_one_hourly, // or /v2/real-time/api/pm25
    pm10_24h: latest.readings.pm10_twenty_four_hourly,
    o3_sub: latest.readings.o3_sub_index,
  };
}`;

export function ApiIntegrationDrawer({
  isOpen,
  onClose,
  snapshot,
}: ApiIntegrationDrawerProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ADAPTER_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted context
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
              API Connection Adapter (Frontend Ready)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Frontend state uses the exact Singapore data.gov.sg PSI schema for drop-in connection later.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close API adapter dialog"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-xs">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
            <div className="font-medium text-slate-500 dark:text-slate-400">
              Target Endpoint (data.gov.sg / NEA Real-Time PSI)
            </div>
            <div className="mt-1 font-mono text-slate-900 dark:text-slate-100">
              GET {snapshot.apiEndpoint}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Drop-in TypeScript Adapter (src/services/psiService.ts)
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Snippet</span>
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-3.5 font-mono text-[11px] leading-relaxed text-slate-100 dark:border-slate-800">
              {ADAPTER_SNIPPET}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
