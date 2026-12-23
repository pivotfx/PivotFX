export interface TimezoneOption {
  id: string;
  label: string;
  shortLabel: string;
  timeZone: string;
}

const STORAGE_KEY = 'pivotfx_user_timezone';

function getBrowserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Nairobi';
  } catch {
    return 'Africa/Nairobi';
  }
}

function getBrowserShortLabel(tz: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      timeZoneName: 'short',
    }).formatToParts(new Date());
    return parts.find((p) => p.type === 'timeZoneName')?.value || 'Local';
  } catch {
    return 'Local';
  }
}

export const TIMEZONE_OPTIONS: TimezoneOption[] = [
  { id: 'EAT', label: 'Nairobi (EAT)', shortLabel: 'EAT', timeZone: 'Africa/Nairobi' },
  { id: 'UTC', label: 'UTC (Global)', shortLabel: 'UTC', timeZone: 'UTC' },
  { id: 'UK', label: 'London (UK)', shortLabel: 'UK', timeZone: 'Europe/London' },
  { id: 'CET', label: 'Frankfurt (CET)', shortLabel: 'CET', timeZone: 'Europe/Berlin' },
  { id: 'ET', label: 'New York (ET)', shortLabel: 'ET', timeZone: 'America/New_York' },
  { id: 'DXB', label: 'Dubai (GST)', shortLabel: 'GST', timeZone: 'Asia/Dubai' },
  { id: 'SGP', label: 'Singapore (SGT)', shortLabel: 'SGT', timeZone: 'Asia/Singapore' },
  { id: 'JST', label: 'Tokyo (JST)', shortLabel: 'JST', timeZone: 'Asia/Tokyo' },
  { id: 'AET', label: 'Sydney (AET)', shortLabel: 'AET', timeZone: 'Australia/Sydney' },
  { id: 'AUTO', label: 'Device Auto', shortLabel: 'LOCAL', timeZone: 'AUTO' },
];

const listeners = new Set<() => void>();

export function getSelectedTimezoneId(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && TIMEZONE_OPTIONS.some((opt) => opt.id === saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 'EAT';
}

export function setSelectedTimezoneId(id: string): void {
  const valid = TIMEZONE_OPTIONS.some((opt) => opt.id === id) ? id : 'EAT';
  try {
    localStorage.setItem(STORAGE_KEY, valid);
  } catch {
    // ignore storage errors
  }
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // isolate listener errors
    }
  });
}

export function subscribeTimezoneChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getActiveTimezone(): { id: string; timeZone: string; shortLabel: string; label: string } {
  const id = getSelectedTimezoneId();
  const opt = TIMEZONE_OPTIONS.find((o) => o.id === id) || TIMEZONE_OPTIONS[0];
  if (opt.id === 'AUTO') {
    const tz = getBrowserTimeZone();
    return {
      id: 'AUTO',
      timeZone: tz,
      shortLabel: getBrowserShortLabel(tz),
      label: `Auto (${getBrowserShortLabel(tz)})`,
    };
  }
  return opt;
}

export function formatTimeInUserTz(ts: number, includeSeconds = false): string {
  const tz = getActiveTimezone();
  const timeStr = new Date(ts).toLocaleTimeString('en-GB', {
    timeZone: tz.timeZone,
    hour: '2-digit',
    minute: '2-digit',
    ...(includeSeconds ? { second: '2-digit' } : {}),
    hour12: false,
  });
  return `${timeStr} ${tz.shortLabel}`;
}

export function formatDateInUserTz(ts: number): string {
  const tz = getActiveTimezone();
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: tz.timeZone,
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(new Date(ts));
}

export function getUserTzDateKey(ts: number): string {
  const tz = getActiveTimezone();
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: tz.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(ts));
}
