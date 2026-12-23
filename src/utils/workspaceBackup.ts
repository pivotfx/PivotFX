const BACKUP_PREFIX = 'pivotfx_';

export interface WorkspaceBackupPayload {
  app: 'PivotFX';
  version: 1;
  exportedAt: string;
  entries: Record<string, string>;
}

export function exportWorkspaceBackup(): WorkspaceBackupPayload {
  const entries: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(BACKUP_PREFIX)) {
        const val = localStorage.getItem(key);
        if (val !== null) entries[key] = val;
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    app: 'PivotFX',
    version: 1,
    exportedAt: new Date().toISOString(),
    entries,
  };
}

export function downloadWorkspaceBackupFile(): number {
  const payload = exportWorkspaceBackup();
  const count = Object.keys(payload.entries).length;
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pivotfx-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return count;
}

export function restoreWorkspaceBackupJson(rawText: string): { ok: boolean; restored: number; error?: string } {
  try {
    const parsed = JSON.parse(rawText) as Partial<WorkspaceBackupPayload>;
    if (!parsed || typeof parsed !== 'object' || !parsed.entries || typeof parsed.entries !== 'object') {
      return { ok: false, restored: 0, error: 'Invalid backup format.' };
    }
    let restored = 0;
    Object.entries(parsed.entries).forEach(([key, val]) => {
      if (key.startsWith(BACKUP_PREFIX) && typeof val === 'string') {
        localStorage.setItem(key, val);
        restored++;
      }
    });
    if (restored === 0) {
      return { ok: false, restored: 0, error: 'No PivotFX settings found in file.' };
    }
    return { ok: true, restored };
  } catch {
    return { ok: false, restored: 0, error: 'Could not read JSON backup file.' };
  }
}
