import React, { useMemo, useRef, useState } from 'react';
import { CheckCircle2, Download, HardDrive, RefreshCw, Upload, X, AlertTriangle } from 'lucide-react';

interface BackupDataModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BACKUP_PREFIX = 'pivotfx_';

function collectPivotFxData(): Record<string, string> {
  const data: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(BACKUP_PREFIX)) {
        const val = localStorage.getItem(key);
        if (val !== null) {
          data[key] = val;
        }
      }
    }
  } catch {
    // ignore storage read errors
  }
  return data;
}

export const BackupDataModal: React.FC<BackupDataModalProps> = ({ isOpen, onClose }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; message: string } | null>(null);
  const [restoredCount, setRestoredCount] = useState<number>(0);

  const summary = useMemo(() => {
    if (!isOpen) return { count: 0, kb: '0.0' };
    const data = collectPivotFxData();
    const bytes = JSON.stringify(data).length;
    return {
      count: Object.keys(data).length,
      kb: (bytes / 1024).toFixed(1),
    };
  }, [isOpen, restoredCount]);

  if (!isOpen) return null;

  const handleExport = () => {
    try {
      const data = collectPivotFxData();
      const payload = {
        app: 'PivotFX',
        version: 1,
        exportedAt: new Date().toISOString(),
        keyCount: Object.keys(data).length,
        data,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `pivotfx-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatus({
        type: 'ok',
        message: `Exported ${payload.keyCount} saved records to pivotfx-backup-${stamp}.json.`,
      });
    } catch {
      setStatus({
        type: 'err',
        message: 'Could not export backup. Please check browser storage permissions.',
      });
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const rawMap: Record<string, unknown> | null =
        parsed && typeof parsed === 'object' && parsed.data && typeof parsed.data === 'object'
          ? parsed.data
          : parsed && typeof parsed === 'object'
          ? parsed
          : null;

      if (!rawMap) {
        setStatus({ type: 'err', message: 'Invalid backup file format.' });
        return;
      }

      let count = 0;
      for (const [k, v] of Object.entries(rawMap)) {
        if (k.startsWith(BACKUP_PREFIX) && typeof v === 'string') {
          localStorage.setItem(k, v);
          count += 1;
        }
      }

      if (count === 0) {
        setStatus({ type: 'err', message: 'No PivotFX records were found inside that file.' });
        return;
      }

      setRestoredCount(count);
      setStatus({
        type: 'ok',
        message: `Restored ${count} records. Reload the page to refresh every dashboard.`,
      });
    } catch {
      setStatus({ type: 'err', message: 'Could not parse JSON backup file.' });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[115] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Backup and Restore PivotFX Data"
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#0C1220] border border-[#D4AF37]/45 shadow-2xl p-5 sm:p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-[#D4AF37]">
              <HardDrive className="w-4 h-4" />
              <span>Progress &amp; Journal Backup</span>
            </div>
            <h3 className="text-lg font-semibold text-white">Export or Restore Data</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
            aria-label="Close backup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          Save a copy of your completed lessons, trade journals, price alerts, prop account settings, and timezone preferences as a single JSON file — or restore it on another browser or device.
        </p>

        <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#070A11] border border-slate-800/80 font-mono text-xs tabular-nums">
          <div>
            <span className="text-slate-500 block text-[10px] uppercase">Saved Keys</span>
            <strong className="text-white text-sm">{summary.count} items</strong>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase">Backup Size</span>
            <strong className="text-[#D4AF37] text-sm">{summary.kb} KB</strong>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[44px] px-4 py-2.5 rounded-xl btn-gold text-black font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-[#D4AF37]/45 text-slate-100 font-semibold text-xs inline-flex items-center justify-center gap-2 transition"
          >
            <Upload className="w-4 h-4 text-[#D4AF37]" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
          />
        </div>

        {status && (
          <div
            className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
              status.type === 'ok'
                ? 'bg-emerald-950/50 border-[#00C261]/40 text-emerald-200'
                : 'bg-rose-950/50 border-rose-500/40 text-rose-200'
            }`}
          >
            {status.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 text-[#00C261] shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            )}
            <span className="leading-snug">{status.message}</span>
          </div>
        )}

        {restoredCount > 0 && (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full py-2.5 rounded-xl bg-[#00C261]/15 hover:bg-[#00C261]/25 border border-[#00C261]/40 text-[#00C261] font-mono text-xs font-semibold inline-flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reload to Apply Restored Data</span>
          </button>
        )}
      </div>
    </div>
  );
};
